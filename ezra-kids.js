(()=>{'use strict';
const ord=['ግዕዝ','ካዕብ','ሣልስ','ራብዕ','ኃምስ','ሳድስ','ሳብዕ'];
function hint(f,q,age,stage=0){const i=f.forms.indexOf(q.correct);if(i<0)return 'ፊደላቱን እንደገና ተመልከት።';if(age==='little'&&stage===0)return 'ቅርጹን በጥንቃቄ ተመልከት።';if(stage===0)return 'የ '+f.base+' ቤተሰብን በቅደም ተከተል አስታውስ።';if(stage===1)return 'የምንፈልገው ፊደል '+(i+1)+'ኛው ነው።';return 'ፊደሉ '+q.correct+' ነው። አሁን ደግመህ ሞክር።';}
function recommend(score,total){return total>0&&score/total>=.8?'በጣም ጥሩ! ቀጣዩን ቤተሰብ ለመማር ሞክር።':'ፊደላቱን ደግመህ አዳምጥ፤ ከዚያም ተለማመድ።';}
if(typeof module!=='undefined'&&module.exports){module.exports={hint,recommend};return;}
const n=(tag,t,p,cls)=>{const e=document.createElement(tag);if(t!=null)e.textContent=t;if(cls)e.className=cls;p.append(e);return e;};
window.ezraKidsTutor={hint,recommend,mount(parent,{family,question,age,listen,onHint,onReview}){const box=n('aside',null,parent,'ezra-kids');box.lang='am';const top=n('div',null,box,'ezra-kids-head');n('span','✦',top,'ezra-kids-mark');const title=n('div',null,top);n('strong','EzraGPT · የትምህርት ረዳት',title);n('small','በጋራ እንማር!',title);const out=n('p',question?'ችግር ገጠመህ? ፍንጭ እሰጥሃለሁ።':'ፊደላቱን እንወቅ፤ እናዳምጥ፤ እንደግም።',box);out.setAttribute('aria-live','polite');const tools=n('div',null,box,'ezra-kids-tools');let step=0;function btn(t,fn){const b=n('button',t,tools);b.type='button';b.onclick=fn;return b;}
if(question){btn('ፍንጭ ስጠኝ',()=>{onHint?.();out.textContent=hint(family,question,age,Math.min(step++,2));});btn('ፊደላቱን አስታውሰኝ',()=>{onHint?.();out.textContent=family.forms.join('  ');});}
else{btn('የፊደሉን ድምፅ አሰማኝ',()=>listen(family.base,out));btn('ቤተሰቡን አሳየኝ',()=>{out.textContent=family.forms.join('  ');});btn('የፊደል ዘሮች',()=>{out.textContent=family.forms.map((g,i)=>g+'፦ '+ord[i]).join('፣ ');});}
if(onReview)btn('ደግመን እንማር',onReview);
n('small','በዚህ መሣሪያ ላይ የሚሠራ የተዘጋጀ የትምህርት ረዳት ነው። የግል መረጃ አያስፈልግም።',box,'la-note');return {feedback(text){out.textContent=text;}};}};
})();
