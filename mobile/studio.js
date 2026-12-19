// Sunnycord contributors, GPL-3.0-or-later
import { PRESETS, toShareCode, DISCORD_ACCENT, DISCORD_BACKGROUND } from "../src/plugins/themeStudio/design";
import { collections } from "../src/components/settings/tabs/plugins/marketplace";
const $=id=>document.getElementById(id);
const plugins=__CATALOG__;
const tools=new Set(__TOOLS__);
let active, design, filter="All", limit=12;
function button(label,click){
    const b=document.createElement("button");
    b.textContent=label;b.onclick=click;return b;
}
function ink(hex) {
    const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return .2126*r+.7152*g+.0722*b>.18?"#15121a":"#ffffff";
}
function paint(){
    const a=$("accent").value,b=$("base").value;
    const style=$("preview").style;
    style.setProperty("--base",b);style.setProperty("--accent",a);
    style.setProperty("--ink",ink(a));style.color=ink(b);
    style.setProperty("--radius",Number($("corners").value)*12+"px");
    $("reply").textContent=active?active.name+" · Ready to try.":"Your custom look is ready.";
    $("code").hidden=true;$("notice").textContent="Paste in Theme Studio → Share.";
    for(const node of $("swatches").children)node.setAttribute("aria-pressed",String(node.title===active?.name));
}
for(const preset of PRESETS){
    const a=preset.design.accent||DISCORD_ACCENT,b=preset.design.background||DISCORD_BACKGROUND;
    const node=button("",()=>{
        active=preset;design={...preset.design};
        $("accent").value=a;$("base").value=b;$("corners").value=design.radius;paint();
    });
    node.title=preset.name;node.setAttribute("aria-label",preset.name);
    node.style.setProperty("--a",a);node.style.setProperty("--b",b);
    $("swatches").append(node);
}
$("swatches").children[1].click();
for(const id of ["accent","base","corners"])$(id).oninput=()=>{
    active=null;
    design={...design,accent:$("accent").value,background:$("base").value,radius:Number($("corners").value)};
    paint();
};
$("copy").onclick=async()=>{
    const code=toShareCode(design);
    try{await navigator.clipboard.writeText(code);$("notice").textContent="Copied. Paste in Theme Studio → Share.";}
    catch{$("code").hidden=false;$("code").value=code;$("code").select();$("notice").textContent="Select and copy this code.";}
};
function render(){
    const q=$("search").value.trim().toLowerCase();
    const rows=plugins.filter(([n,d])=>(filter==="All"||collections[filter].includes(n))&&(n+" "+d).toLowerCase().includes(q));
    $("amount").textContent=rows.length+" results · "+plugins.length+" catalog entries";
    $("cards").replaceChildren();
    for(const [name,desc,path] of rows.slice(0,limit)){
        const article=document.createElement("article");
        const h=document.createElement("h3"),p=document.createElement("p"),a=document.createElement("a");
        h.textContent=name;p.textContent=desc;
        const isTool=tools.has(path);
        a.href=isTool?"./tools.html#"+encodeURIComponent(name):"https://github.com/wazards123/Sunnycord/tree/main/src/plugins/"+encodeURIComponent(path);
        a.textContent=isTool?"Try in Sunny Tools →":"View source ↗";
        article.append(h,p,a);$("cards").append(article);
    }
    $("more").hidden=limit>=rows.length;
    for(const node of $("filters").children)node.setAttribute("aria-pressed",String(node.textContent===filter));
}
for(const group of ["All",...Object.keys(collections)])$("filters").append(button(group,()=>{filter=group;limit=12;render();}));
$("search").oninput=()=>{limit=12;render();};
$("more").onclick=()=>{limit+=12;render();};
render();
if("serviceWorker" in navigator && location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").catch(()=>{});
