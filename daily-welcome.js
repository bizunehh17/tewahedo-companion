(()=>{'use strict';
const n=(tag,text,parent)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(parent)parent.append(el);return el;};
const key='tewahedo.welcome.day',off='tewahedo.welcome.disabled';
let shown='',closed=false;
const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const day=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const greetings=[['Good morning!','እንደምን አደሩ!'],['Good afternoon!','እንደምን ዋሉ!'],['Good evening!','እንደምን አመሹ!'],['May God grant you a peaceful night.','እግዚአብሔር የሰላም ሌሊት ይስጥዎ!']];
const launcher=n('button','Daily Bread · የዕለት ቃል',document.body);launcher.id='dailyBreadLauncher';launcher.type='button';launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls','dailyWelcome');
const panel=n('aside',null,document.body);panel.id='dailyWelcome';panel.hidden=true;panel.setAttribute('aria-labelledby','dailyWelcomeTitle');
const top=n('div',null,panel);top.className='daily-welcome-top';const title=n('strong','ተዋሕዶ ረዳት · Tewahedo Assistant',top);title.id='dailyWelcomeTitle';const close=n('button','×',top);close.type='button';close.setAttribute('aria-label','Close daily welcome');
const greeting=n('h2',null,panel), greetingAm=n('p',null,panel);greetingAm.lang='am';n('p','May God bless your day with peace and grace. · እግዚአብሔር ቀንዎን ይባርክ።',panel);
const bread=n('section',null,panel);bread.className='daily-bread-verse';n('h3','Daily Bread · የዕለት መንፈሳዊ ምግብ',bread);const date=n('small',null,bread), en=n('p',null,bread), am=n('p',null,bread), ref=n('small',null,bread);am.lang='am';const verseBtn=n('button','Read this Bible verse · አንብብ',bread);verseBtn.type='button';verseBtn.hidden=true;
const form=n('form',null,panel);const label=n('label','How can I help you today? · ምን ልርዳዎ?',form);const input=n('input',null,label);input.placeholder='Ask about your faith…';input.maxLength=500;input.required=true;const submit=n('button','Ask · ጠይቅ',form);submit.type='submit';submit.className='arch-link';
const preference=n('label',null,panel);preference.className='daily-welcome-preference';const check=n('input',null,preference);check.type='checkbox';check.checked=read(off)==='1';n('span','Do not open automatically',preference);check.onchange=()=>save(off,check.checked?'1':'0');
function hide(){panel.hidden=true;launcher.setAttribute('aria-expanded','false');closed=true;save(key,day());}
close.onclick=hide;
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){hide();launcher.focus();}});
let dataPromise;
function getData(){if(!dataPromise)dataPromise=fetch('./content/bible/daily-bread.json').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).catch(e=>{dataPromise=null;throw e});return dataPromise;}
async function populate(){const h=new Date().getHours(),g=greetings[h>=5&&h<12?0:h>=12&&h<17?1:h>=17&&h<22?2:3];greeting.textContent=g[0];greetingAm.textContent=g[1];date.textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});const stamp=day();en.textContent='Loading Scripture…';am.textContent='';ref.textContent='';verseBtn.hidden=true;try{const d=await getData();if(stamp!==day())return populate();const verses=d.verses;if(!Array.isArray(verses)||!verses.length)throw Error('Empty verse catalog');const i=Math.round((Date.parse(stamp+'T00:00:00Z')-Date.UTC(2026,11,7))/86400000);const v=verses[((i%verses.length)+verses.length)%verses.length];en.textContent=v.en;am.textContent=v.am;const citation=v.book+' '+v.chapter+':'+v.verse;ref.textContent=citation+' · '+v.bookAm+' '+v.chapter+'፥'+v.verse+' · KJV / am2000';verseBtn.hidden=false;verseBtn.onclick=()=>{hide();window.askTewahedo?.(citation);};}catch(e){en.textContent='Daily verse is unavailable. Open the Bible to read Scripture.';}}
function open(manual=false){const stamp=day();if(!manual&&(closed||read(off)==='1'||read(key)===stamp||shown===stamp||!document.getElementById('panel-today')?.classList.contains('active')))return;shown=stamp;save(key,stamp);panel.hidden=false;launcher.setAttribute('aria-expanded','true');populate();}
launcher.onclick=()=>{if(panel.hidden)open(true);else hide()};
form.onsubmit=e=>{e.preventDefault();const q=input.value.trim();if(!q)return;input.value='';hide();window.askTewahedo?.(q);};
document.addEventListener('click',e=>{if(e.target.closest('[data-destination], [data-panel]')&&!panel.hidden)hide();});
setTimeout(()=>open(false),900);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(shown!==day())closed=false;if(!panel.hidden)populate();else open(false);}});
})();