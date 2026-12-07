/* Local reference-study pack. No network upload. */
window.referenceQuizGroups=[];
window.installReferenceQuizImport=function(menu,refresh){
const box=document.createElement('div');box.className='card';
const heading=document.createElement('h3');heading.textContent='Other Reference Books · የማጣቀሻ መጻሕፍት';box.append(heading);
const help=document.createElement('p');help.textContent='Import an authorized reference quiz JSON for private study. Original answers are revealed after you attempt each question. Files remain on this device for this session.';box.append(help);
const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.setAttribute('aria-label','Import reference quiz pack');box.append(input);
const status=document.createElement('p');box.append(status);
input.onchange=async()=>{try{const f=input.files[0];if(!f)return;if(f.size>25000000)throw Error('File exceeds 25 MB');const d=JSON.parse(await f.text());if(d.schemaVersion!==1||!Array.isArray(d.quizzes))throw Error('Unsupported pack');const groups=[];const ids=new Set();const questions=new Set();for(const g of d.quizzes){if(!g.id?.startsWith('ref-')||ids.has(g.id)||!Array.isArray(g.questions)||typeof g.title_am!=='string')continue;ids.add(g.id);const qs=g.questions.filter(q=>q.type==='reference-study'&&typeof q.q_am==='string'&&typeof q.sourceAnswer==='string'&&q.q_am.trim()&&q.sourceAnswer.trim()&&Number.isInteger(q.sourcePage)&&typeof q.sourceAuthor==='string'&&!questions.has(q.id)&&questions.add(q.id));if(qs.length)groups.push({...g,questions:qs});}if(!groups.length)throw Error('No valid reference questions');window.referenceQuizGroups=groups;refresh();}catch(e){status.textContent='Import failed: '+e.message;}};
if(window.referenceQuizGroups.length){const n=window.referenceQuizGroups.reduce((s,g)=>s+g.questions.length,0);status.textContent=n+' local reference questions loaded';const clear=document.createElement('button');clear.textContent='Remove local pack';clear.onclick=()=>{window.referenceQuizGroups=[];refresh();};box.append(clear);}
menu.prepend(box);
};