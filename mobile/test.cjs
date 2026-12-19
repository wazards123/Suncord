// Sunnycord contributors, GPL-3.0-or-later
const http = require("node:http");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const types = {html:"text/html",js:"text/javascript",css:"text/css",webmanifest:"application/manifest+json",png:"image/png"};
const server=http.createServer((req,res)=>{
    const f=req.url.slice("/Sunnycord/".length)||"index.html";
    if(!fs.readdirSync("mobile/dist").includes(f))return res.writeHead(404).end();
    res.setHeader("Content-Type",types[f.split(".").pop()]||"text/plain");
    res.end(fs.readFileSync("mobile/dist/"+f));
});
server.listen(0,"127.0.0.1",async()=>{
    let browser;
    try{
        browser=await require("puppeteer-core").launch({executablePath:process.env.SUNNYCORD_AUDIO_BROWSER,headless:true});
        const p=await browser.newPage();
        const errors=[];
        p.on("pageerror",e=>errors.push(e.message));
        const url="http://127.0.0.1:"+server.address().port+"/Sunnycord/";
        await p.setViewport({width:320,height:680,isMobile:true,hasTouch:true});
        await p.goto(url);
        await p.waitForSelector("#list button",{timeout:5000});
        assert.equal(await p.$$eval("#list button",b=>b.length),98);
        await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{timeout:5000});
        await p.tap("#list button");
        await p.waitForSelector("#work",{visible:true});
        await p.tap("#favorite");
        await p.tap("#example");
        assert.ok(await p.$eval("#output",e=>e.value));
        await p.tap("#undo");
        assert.equal(await p.$eval("#input",e=>e.value),"");
        await p.tap("#back");
        await p.waitForSelector("#library",{visible:true});
        await p.type("#query","FairTeams");
        assert.equal(await p.$$eval("#list button",b=>b.length),1);
        await p.setOfflineMode(true);
        await p.reload();
        await p.waitForSelector("#list button",{timeout:5000});
        await p.tap("#groups button:nth-child(2)");
        assert.equal(await p.$$eval("#list button",b=>b.length),1);
        await p.tap("#groups button:first-child");
        for(const width of [320,390,430]){
            await p.setViewport({width,height:800,isMobile:true,hasTouch:true});
            const bad=await p.evaluate(async()=>{
                const problems=[];
                const go=async b=>{const wait=new Promise(r=>window.addEventListener("hashchange",r,{once:true}));b.click();await wait;};
                if(document.documentElement.scrollWidth>innerWidth)problems.push("library");
                for(let i=0;i<98;i++){
                    await go(document.querySelectorAll("#list button")[i]);
                    document.querySelector("#example").click();
                    if(!document.querySelector("#output").value||document.documentElement.scrollWidth>innerWidth)problems.push(location.hash);
                    await go(document.querySelector("#back"));
                }
                return problems;
            });
            assert.deepEqual(bad,[]);
            console.log(width,"px: 98 examples and layouts passed offline");
        }
        await p.tap("#list button");
        await p.waitForSelector("#work",{visible:true});
        await p.tap("#example");
        const output=await p.$eval("#output",e=>e.value);
        const next=await p.$eval("#next",e=>e.value);
        await p.tap("#chain");
        await p.waitForFunction(n=>location.hash==="#"+n,{},next);
        assert.equal(await p.$eval("#input",e=>e.value),output);
        await p.goto(url+"studio.html");
        await p.waitForSelector("#cards article",{timeout:5000});
        assert.equal(await p.$$eval("#swatches button",b=>b.length),10);
        assert.equal(await p.$$eval("#cards article",b=>b.length),12);
        await p.tap("#more");
        assert.equal(await p.$$eval("#cards article",b=>b.length),24);
        await p.type("#search","FairTeams");
        assert.equal(await p.$eval("#cards a",a=>a.hash),"#FairTeams");
        await p.tap("#swatches button:nth-child(3)");
        assert.equal(await p.$eval("#accent",e=>e.value),"#ffb38a");
        await p.evaluate(()=>{Object.defineProperty(navigator,"clipboard",{value:null,configurable:true});});
        await p.tap("#copy");
        await p.waitForSelector("#code",{visible:true});
        const code=await p.$eval("#code",e=>e.value);
        assert.equal(JSON.parse(Buffer.from(code.slice(5),"base64").toString()).accent,"#ffb38a");
        await p.reload();
        for(const width of [320,390,1280]){
            await p.setViewport({width,height:820,isMobile:width<600,hasTouch:true});
            assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
            await p.evaluate(()=>scrollTo(0,0));
            if(process.env.STUDIO_SHOT)await p.screenshot({path:process.env.STUDIO_SHOT+width+".png"});
        }
        console.log("Offline chaining, catalog, theme codes and responsive layout OK");
        assert.deepEqual(errors,[]);
        console.log("Search, favorites, undo, offline reload and touch OK");
    }catch(e){console.error(e);process.exitCode=1;}
    finally{if(browser)await browser.close();server.close();}
});
