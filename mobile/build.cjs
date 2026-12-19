// Sunnycord contributors, GPL-3.0-or-later. Run from the repository root.
const fs = require("node:fs");
const esbuild = require("esbuild");
const crypto = require("node:crypto");
const names = fs.readdirSync("src/plugins").sort().filter(n => {
    const f = "src/plugins/" + n + "/index.ts";
    return fs.existsSync(f) && fs.readFileSync(f,"utf8").includes("toolLifecycle(");
});
async function build() {
    const out = "mobile/dist/";
    fs.mkdirSync(out,{ recursive:true });
    const imports = names.map((n,i) => 'import * as p'+i+' from "./src/plugins/'+n+'/index.ts";').join("\n");
    const modules = names.map((_,i) => "p"+i).join(",");
    await esbuild.build({
        stdin:{contents: imports+'\nconst catalog=['+modules+'].map(p=>({...p.default,example:p.example,transform:p.transform}));\n'+fs.readFileSync("mobile/app.js","utf8"),resolveDir:process.cwd()},
        bundle:true, outfile:out+"app.js", target:["safari16.4","chrome111"], minify:true,
        plugins:[{name:"standalone",setup(b){
            b.onResolve({filter:/^@utils\/(constants|types|sunnyTools)$/},a=>({path:a.path,namespace:"stub"}));
            b.onLoad({filter:/.*/,namespace:"stub"},()=>({contents:"export const Devs={},toolLifecycle=()=>({});export default x=>x;"}));
        }}]
    });
    const files = ["index.html","style.css","app.js","icon.png","app.webmanifest","LICENSE.txt"];
    for(const f of files) if(f!=="app.js") fs.copyFileSync(f==="icon.png"?"assets/app_logo.png":f==="LICENSE.txt"?"LICENSE":"mobile/"+f,out+f);
    const hash=crypto.createHash("sha256");
    for(const f of files) hash.update(fs.readFileSync(out+f));
    fs.writeFileSync(out+"sw.js","const version='sunny-tools-"+hash.digest("hex").slice(0,16)+"', files="+JSON.stringify(files)+";\n"+fs.readFileSync("mobile/sw.js","utf8"));
    fs.writeFileSync(out+".nojekyll","");
    console.log("Bundled",names.length,"tools");
}
build().catch(e=>{ console.error(e);process.exitCode=1; });
