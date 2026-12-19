// Sunnycord contributors, GPL-3.0-or-later. catalog is injected by build.cjs.
const el = id => document.getElementById(id);
const title = t => t.name.replace(/([a-z0-9])([A-Z])/g,"$1 $2");
const group = t => t.searchTerms[1];
const groups = ["All","Favorites",...new Set(catalog.map(group).sort())];
const favorites = new Set();
const storageKey = "sunny-tools-stars";
try { for(const name of JSON.parse(localStorage.getItem(storageKey)||"[]")) favorites.add(name); } catch {}
let category="All", current, stack=[], topY=0;
el("count").textContent=catalog.length+" tools · No sign-in";
function button(label,fn) {
    const b=document.createElement("button");
    b.textContent=label;
    b.onclick=fn;
    return b;
}
for(const g of groups) el("groups").append(button(g,()=>{category=g;render();}));
const priority=["FairTeams","AgendaClock","CaptionClock","ContrastCoach","ReactionBallot","BeatMap"];
const rank=t=>priority.includes(t.name)?priority.indexOf(t.name):100;
catalog.sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name));
function render(){
    for(const b of el("groups").children)b.setAttribute("aria-pressed",String(b.textContent===category));
    const q=el("query").value.trim().toLowerCase();
    const results=catalog.filter(t=>(category==="All"||category===group(t)||category==="Favorites"&&favorites.has(t.name))&&
        [title(t),t.name,t.description,group(t)].join(" ").toLowerCase().includes(q));
    el("heading").textContent=q?"Search results":category==="All"?"All tools":category;
    el("matches").textContent=String(results.length);
    el("list").replaceChildren();
    for(const t of results){
        const b=button("",()=>{topY=scrollY; location.hash=t.name;});
        const badge=document.createElement("small");
        badge.textContent=(favorites.has(t.name)?"★ ":"")+group(t);
        const name=document.createElement("strong");
        name.textContent=title(t);
        const text=document.createElement("span");
        text.textContent=t.description;
        b.append(badge,name,text);
        el("list").append(b);
    }
    if(!results.length)el("list").textContent=category==="Favorites"&&!q?"Open a tool and tap Save to add a favorite.":"No tools found. Try another word or category.";
}
function star(){
    const saved=favorites.has(current.name);
    el("favorite").textContent=saved?"★ Saved":"☆ Save";
    el("favorite").setAttribute("aria-pressed",String(saved));
}
function update(){
    const value=el("input").value;
    let result="",msg="";
    if(value.trim()){
        try{
            result=current.transform(value);
            if(!result.trim())msg="No matches. Try the example.";
            if(result.length>64000)msg="Result too long. Use a smaller input.";
        }catch{msg="Check your input against the example.";}
    }
    el("length").textContent=value.length+" / 8000";
    el("output").value=msg?"":result;
    el("status").textContent=msg;
    el("copy").disabled=el("share").disabled=el("reuse").disabled=!!msg||!result;
    if(result.length>8000)el("reuse").disabled=true;
    el("undo").disabled=!stack.length;
    el("chain").disabled=el("reuse").disabled;
}
function replace(v){
    stack=[...stack.slice(-9),el("input").value];
    el("input").value=v;
    update();
}
let transfer=null;
el("chain").onclick=()=>{
    transfer={name:el("next").value,value:el("output").value};
    location.hash=transfer.name;
};
function route(){
    current=catalog.find(t=>t.name===location.hash.slice(1));
    el("library").hidden=!!current;
    el("work").hidden=!current;
    if(!current){render();scrollTo(0,topY);return;}
    star();
    el("name").textContent=title(current);
    el("group").textContent=group(current);
    el("description").textContent=current.description;
    stack=[];
    el("next").replaceChildren(...catalog.filter(t=>t!==current).map(t=>new Option(title(t),t.name)));
    el("input").value=transfer?.name===current.name?transfer.value:"";
    transfer=null;
    el("input").placeholder=current.example;
    update();
    scrollTo(0,0);
}
el("favorite").onclick=()=>{
    if(favorites.has(current.name))favorites.delete(current.name);else favorites.add(current.name);
    try{localStorage.setItem(storageKey,JSON.stringify([...favorites]));}catch{el("status").textContent="Saved for this session only.";}
    star();
};
el("query").oninput=render;
el("back").onclick=()=>{location.hash="";};
el("input").oninput=update;
el("example").onclick=()=>replace(current.example);
el("clear").onclick=()=>replace("");
el("undo").onclick=()=>{el("input").value=stack.pop()||"";update();};
el("reuse").onclick=()=>replace(el("output").value);
el("copy").onclick=async()=>{
    try{await navigator.clipboard.writeText(el("output").value);el("status").textContent="Copied.";}
    catch{el("output").focus();el("output").select();el("status").textContent="Select Copy from the text menu.";}
};
el("share").hidden=!navigator.share;
el("share").onclick=async()=>{
    try{await navigator.share({text:el("output").value});}
    catch(e){if(e.name!=="AbortError")el("status").textContent="Sharing unavailable. Try Copy result.";}
};
el("install").onclick=()=>el("instructions").showModal();
window.onhashchange=route;
route();
if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").then(()=>navigator.serviceWorker.ready)
    .then(()=>{el("offline").textContent="Ready for offline use."}).catch(()=>{el("offline").textContent="Offline access unavailable. Stay online."});
