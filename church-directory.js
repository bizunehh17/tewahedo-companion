(()=>{"use strict";
const root=document.getElementById("churchDirectory");if(!root)return;
const el=(tag,txt,parent)=>{let e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(parent)parent.append(e);return e};
const link=(label,url,parent)=>{try{let u=new URL(url);if(!["http:","https:"].includes(u.protocol))return;let a=el("a",label,parent);a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.className="arch-link";return a}catch{}};
const btn=(label,parent,fn)=>{let b=el("button",label,parent);b.type="button";b.className="arch-link";b.addEventListener("click",fn);return b};
let pack,leadership,loading=false,query="",state="",city="",filter="all",gov="",page=0;
const size=30;
const style=el("style",null,document.head);
style.textContent=`
#churchDirectory{padding:clamp(12px,2vw,28px);scroll-margin-top:20px}
#churchDirectory .cd-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:20px 0}
#churchDirectory .cd-filters label:first-child{grid-column:1/-1}
#churchDirectory .cd-filters label{font-size:.85rem;font-weight:600}
#churchDirectory .cd-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:16px}
#churchDirectory .cd-card{display:flex;flex-direction:column;gap:10px;margin:0;padding:20px;border:1px solid var(--border);border-radius:16px;background:var(--surface2);min-width:0}
#churchDirectory .cd-card h3{font-size:1.05rem;line-height:1.45;margin:0;overflow-wrap:anywhere}
#churchDirectory .cd-card p{margin:0;line-height:1.5}
#churchDirectory .cd-meta{font-size:.82rem;line-height:1.5;opacity:.85;margin-top:auto;padding-top:10px}
#churchDirectory .cd-actions{display:flex;flex-wrap:wrap;gap:10px;padding-top:10px;border-top:1px solid var(--border)}
#churchDirectory .cd-actions .arch-link{flex:1 1 120px;text-align:center;display:flex;align-items:center;justify-content:center;min-height:44px;text-decoration:none;margin:0;white-space:normal}
#churchDirectory .cd-actions button{background:transparent;color:var(--text);border:1px solid var(--border)}
#churchDirectory .cd-actions :focus-visible{outline:3px solid currentColor;outline-offset:3px}
#churchDirectory .cd-count{margin:16px 0;font-weight:600}
#churchDirectory dl{display:grid;gap:8px;padding:16px;border:1px solid var(--border);border-radius:12px}
#churchDirectory .cd-hero{padding:clamp(20px,4vw,36px);border-radius:20px;background:var(--surface2);border:1px solid var(--border)}
#churchDirectory .cd-hero h2{font-size:clamp(1.65rem,4vw,2.5rem);margin:8px 0}
#churchDirectory .cd-hero p{line-height:1.6;margin:0 0 12px}
#churchDirectory .cd-advanced{grid-column:1/-1;padding:12px;border:1px solid var(--border);border-radius:12px}
#churchDirectory .cd-advanced summary{cursor:pointer;font-weight:600}
#churchDirectory .cd-reset{justify-self:start;background:transparent;color:var(--text);border:1px solid var(--border)}
#churchDirectory .cd-symbol{font-size:1.65rem;line-height:1}
#churchDirectory .cd-address{font-size:.9rem;overflow-wrap:anywhere}
#churchDirectory .cd-pages{display:flex;justify-content:center;align-items:center;gap:12px;margin:24px 0;flex-wrap:wrap}
#churchDirectory .cd-note{font-size:.85rem;opacity:.85;margin-top:20px}
#churchDirectory input,#churchDirectory select{box-sizing:border-box;min-height:46px;font-size:16px}
#churchDirectory dt{font-weight:600}#churchDirectory dd{margin:0 0 12px;overflow-wrap:anywhere}
`;
let returnY=0;
async function init(){if(pack||loading)return;loading=true;root.replaceChildren();el("p","Loading directory…",root);try{let [d,g]=await Promise.all(["us-directory","us-leadership"].map(async f=>{let r=await fetch("./content/churches/"+f+".json");if(!r.ok)throw Error("HTTP "+r.status);return r.json()}));if(!Array.isArray(d.churches)||!g.records)throw Error("Invalid directory");pack=d;leadership=g;render()}catch(e){root.replaceChildren();el("p","Directory unavailable: "+e.message,root);btn("Retry",root,init)}finally{loading=false}}
function labelInput(parent,label,tag){let l=el("label",label,parent);let input=el(tag,null,l);input.style.display="block";input.style.width="100%";input.style.margin=".3rem 0 .7rem";input.style.padding=".7rem";input.style.background="var(--surface2)";input.style.color="var(--text)";input.style.border="1px solid var(--border)";input.style.borderRadius="8px";return input}
function option(s,v,t){let o=el("option",t,s);o.value=v}
function render(){root.replaceChildren();const hero=el("header",null,root);hero.className="cd-hero";el("small","የአብያተ ክርስቲያናት ማውጫ",hero);el("h2","Find a church",hero);el("p","Find an Ethiopian Orthodox church, get directions and connect with your community.",hero);el("small",pack.churches.length+" directory records across the United States",hero);
const controls=el("div",null,root);controls.className="cd-filters";const search=labelInput(controls,"Search","input");search.type="search";search.value=query;search.placeholder="Try Maryland, St. Mary or a city…";
const st=labelInput(controls,"Choose a state","select");option(st,"","All states");for(const s of [...new Set(pack.churches.map(c=>c.state))].sort())option(st,s,s);st.value=state;
const ct=labelInput(controls,"Choose a city","select");
function refreshCities(){ct.replaceChildren();option(ct,"","All cities");const cities=[...new Set(pack.churches.filter(c=>!state||c.state===state).map(c=>c.city).filter(Boolean))].sort((a,b)=>a.localeCompare(b));for(const name of cities)option(ct,name,name);if(!cities.includes(city))city="";ct.value=city}
refreshCities();
const advanced=el("details",null,controls);advanced.className="cd-advanced";advanced.open=filter!=="all"||!!gov;el("summary","More filters",advanced);const ev=labelInput(advanced,"Location","select");option(ev,"worship","Worship / city listings");option(ev,"address","Worship street address only");option(ev,"all","All directory records");ev.value=filter;
const gf=labelInput(advanced,"Leadership","select");for(const [v,t] of [["","All leadership records"],["corporate","Named corporate leaders"],["parish","Named Sebeka Gubae"],["council","Council evidence"],["missing","No named leaders"]])option(gf,v,t);gf.value=gov;
const reset=btn("Clear filters",controls,()=>{query="";state="";city="";filter="all";gov="";page=0;render()});reset.classList.add("cd-reset");const results=el("div",null,root);
function draw(){results.replaceChildren();const q=query.trim().toLowerCase();const rows=pack.churches.filter(c=>{const r=leadership.records[c.id]||{},ls=r.leaders||[];return (!state||c.state===state)&&(!city||c.city===city)&&(filter==="all"||(filter==="address"?!!c.address:!(/IRS mailing|State charter/i.test(c.evidence))))&&(!gov||(gov==="missing"?!ls.length:gov==="council"?!!r.council:ls.some(l=>l.body===gov)))&&(!q||[c.name,c.city,c.state,c.diocese,c.address,...ls.map(l=>l.name+" "+l.role)].join(" ").toLowerCase().includes(q))}).sort((a,b)=>a.name.localeCompare(b.name));const max=Math.max(0,Math.ceil(rows.length/size)-1);page=Math.min(page,max);const count=el("p",rows.length+" churches found",results);count.className="cd-count";count.setAttribute("aria-live","polite");const grid=el("div",null,results);grid.className="cd-grid";if(!rows.length)el("p","No churches match. Try changing your filters.",grid);for(const c of rows.slice(page*size,(page+1)*size)){let card=el("article",null,grid);card.className="cd-card";el("span","⛪",card).className="cd-symbol";el("h3",c.name,card);el("p",[c.city,c.state].filter(Boolean).join(", "),card);el("p",c.address&&!/IRS mailing|State charter/i.test(c.evidence||"")?c.address:"Worship address not confirmed",card).className="cd-address";const r=leadership.records[c.id]||{};el("small",(r.leaders||[]).length?"Leadership information available":"Leadership details not yet confirmed",card).className="cd-meta";const actions=el("div",null,card);actions.className="cd-actions";mapAction(c,actions);btn("View church →",actions,()=>{returnY=window.scrollY;detail(c)});}if(max){let bar=el("div",null,results);bar.className="cd-pages";btn("Previous",bar,()=>{page=Math.max(0,page-1);draw();results.scrollIntoView({block:"start"})}).disabled=page===0;el("span"," Page "+(page+1)+" of "+(max+1)+" ",bar);btn("Next",bar,()=>{page=Math.min(max,page+1);draw();results.scrollIntoView({block:"start"})}).disabled=page===max}}
search.addEventListener("input",()=>{query=search.value;page=0;draw()});for(const [e,f] of [[st,()=>{state=st.value;city="";refreshCities()}],[ct,()=>city=ct.value],[ev,()=>filter=ev.value],[gf,()=>gov=gf.value]])e.addEventListener("change",()=>{f();page=0;draw()});draw();el("p","Please confirm worship locations and leadership details with the church before visiting.",root).className="cd-note"}
function mapAction(c,parent){
  const maps="https://www.google.com/maps/";
  let action;
  if(c.address&&!/IRS mailing|State charter/i.test(c.evidence||"")){
    action=link("📍 Get directions",maps+"dir/?api=1&destination="+encodeURIComponent(c.address),parent);
  }else if(c.city){
    const place=[c.name,c.city,c.state,"USA"].join(", ");
    action=link("📍 Search map",maps+"search/?api=1&query="+encodeURIComponent(place),parent);
  }else{
    el("small","Worship location unconfirmed",parent);
  }
  if(action)action.setAttribute("aria-label",action.textContent+" · "+c.name);
}
const offices=[
  ["President / chair",role=>/\b(president|pres|chair(?:person|man)?)\b/i.test(role)&&!/\b(vice|deputy|assistant)\b/i.test(role)],
  ["Vice president / deputy chair",role=>/\b(vice|deputy)\s+(presid\w*|chair\w*)/i.test(role)],
  ["Secretary",role=>/\bsecretary\b/i.test(role)&&!/(vice|assistant)\s+secretary/i.test(role)],
  ["Treasurer",role=>/\b(treasurer|treasury)\b/i.test(role)&&!/(vice|assistant)\s+treasurer/i.test(role)]
];
function officerSummary(leaders,parent){
  el("h3","Reported church officers",parent);
  const list=el("dl",null,parent);
  for(const [title,matches] of offices){
    el("dt",title,list);
    const entries=leaders.filter(l=>matches(l.role));
    if(!entries.length)el("dd","Name unconfirmed",list);
    for(const person of entries){
      const row=el("dd",null,list);
      el("strong",person.name,row);
      el("span"," · "+[person.role,person.body==="parish"?"Parish council":person.body==="corporate"?"Corporate board":"Other leadership",person.period].filter(Boolean).join(" · ")+" ",row);
      if(person.source)link("Source",person.source,row);
    }
  }
}
function detail(c){root.replaceChildren();btn("← Back to results",root,()=>{render();requestAnimationFrame(()=>window.scrollTo(0,returnY))});el("h2",c.name,root);el("p",[c.city,c.state,c.diocese].filter(Boolean).join(" · "),root);el("p",c.address||"Worship address not established.",root);mapAction(c,root);if(c.address&&!/IRS mailing|State charter/i.test(c.evidence||""))link("Apple Maps","https://maps.apple.com/?daddr="+encodeURIComponent(c.address),root);if(c.website)link("Listed church website",c.website,root);
const r=leadership.records[c.id]||{};el("h3","Church governance · የሰበካ አስተዳደር",root);el("p","Corporate officers are not automatically parish council members. Dates and roles are reported evidence, not confirmation of current officeholders.",root);
officerSummary(r.leaders||[],root);
for(const [key,title] of [["corporate","Corporate Board of Directors"],["parish","Sebeka Gubae · የሰበካ ጉባኤ"],["other","Other leadership / oversight"]]){let ls=(r.leaders||[]).filter(l=>(l.body||"other")===key);let d=el("details",null,root);d.className="card";d.open=true;el("summary",title+" ("+ls.length+")",d);if(!ls.length)el("p","No sourced names yet.",d);for(const l of ls){let row=el("div",null,d);row.style.borderTop="1px solid var(--border)";row.style.padding=".6rem 0";el("strong",l.name,row);el("p",l.role,row);el("small",[l.period,l.evidence,l.verification].filter(Boolean).join(" · "),row);el("br",null,row);link("Source",l.source,row)}}
if(r.council){el("h3","Parish council evidence",root);el("p",[r.council.status,r.council.period,r.council.verification].filter(Boolean).join(" · "),root);link("Council source",r.council.source,root)}else el("p","Parish council status: not verified.",root);
let d=el("details",null,root);el("summary","Directory sources",d);for(let s of c.sources||[]) {link(s,s,d);el("br",null,d)}
const issue=new URL("https://github.com/bizunehh17/tewahedo-companion/issues/new");issue.searchParams.set("title","Church governance verification: "+c.id);issue.searchParams.set("body","Church: "+c.name+"\nBody (corporate board / Sebeka Gubae / other):\nName and role:\nTerm or date:\nPublic evidence URL:\nCorrection:\nPlease do not include private contact or residential information.");link("Submit verification or correction (public GitHub issue)",issue.href,root);el("p","Nothing is sent until you submit the public issue.",root);root.scrollIntoView({block:"start"})}
document.getElementById("openChurchDirectory").addEventListener("click",()=>{root.hidden=false;init();root.scrollIntoView({block:"start"})});
})();