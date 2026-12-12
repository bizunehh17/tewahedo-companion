(()=>{'use strict';
const labels={en:'English',am:'አማርኛ',gez:'ግዕዝ',om:'Afaan Oromoo',ti:'ትግርኛ',so:'Soomaali',de:'Deutsch'};
const sections=[['fidel','ሀ','ፊደል','Alphabet & letter recognition'],['words','ቃ','ቃላት','Vocabulary flashcards'],['audio','♪','ድምፅ','Amharic recordings'],['fsi','◉','ንግግር','Conversation audio course'],['numbers','፩','ቁጥሮች','Ethiopic numbers'],['reading','ን','ንባብ','Read and understand'],['grammar','ሰ','ሰዋስው','Grammar & sentences'],['games','ጨ','ጨዋታ','Spelling & word games'],['placement','ም','ምዘና','Quick skill check'],['progress','✓','ውጤት','My learning progress']];
const key='tewahedo.languageAcademy.v1';
const normalize=s=>String(s??'').normalize('NFC').trim().toLowerCase().replace(/[፡።.!?,]+$/u,'').trim();
const ones=['','፩','፪','፫','፬','፭','፮','፯','፰','፱'],tens=['','፲','፳','፴','፵','፶','፷','፸','፹','፺'];
function numeral(n){if(!Number.isInteger(n)||n<1||n>9999)return null;const small=v=>tens[Math.floor(v/10)]+ones[v%10];const h=Math.floor(n/100),r=n%100;return (h?(h===1?'':small(h))+'፻':'')+small(r);}
function shuffled(a,random=Math.random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
function options(correct,pool){return shuffled([correct,...shuffled([...new Set(pool)].filter(x=>x!==correct)).slice(0,3)]);}
const stories=[
{title:'ሚኪና መጽሐፉ · Miki and his book',text:'ሚኪ ጠዋት ተነሳ። መጽሐፉን ይዞ ወደ ትምህርት ቤት ሄደ። ከጓደኛው ጋር አነበበ።',en:'Miki woke up in the morning. He took his book and went to school. He read with his friend.',qs:[['ሚኪ ወዴት ሄደ?','ትምህርት ቤት','ገበያ','ቤተ ክርስቲያን'],['ምን ይዞ ሄደ?','መጽሐፍ','ውኃ','እንጀራ']]},
{title:'ሳራና እናቷ · Sara and her mother',text:'ሳራ ከእናቷ ጋር ምግብ አዘጋጀች። ጠረጴዛውን አጸዳች። እናቷ አመሰገነቻት።',en:'Sara prepared food with her mother. She cleaned the table. Her mother thanked her.',qs:[['ሳራ ከማን ጋር ምግብ አዘጋጀች?','ከእናቷ','ከአባቷ','ከወንድሟ'],['ምን አጸዳች?','ጠረጴዛ','መጽሐፍ','በር']]},
{title:'የፍቅር ሥራ · An act of kindness',text:'ዳዊት በመንገድ ላይ አንድ ሰው አየ። ሰውየው ውኃ ፈልጎ ነበር። ዳዊት ውኃ ሰጠው።',en:'Dawit saw a person on the road. The person wanted water. Dawit gave him water.',qs:[['ሰውየው ምን ፈለገ?','ውኃ','ዳቦ','መጽሐፍ'],['ማን ውኃ ሰጠው?','ዳዊት','ሚኪ','ሳራ']]}
];
const grammar=[
{title:'ስም · Nouns',body:'A noun names a person, place, thing or idea. ሰው፣ ቤት፣ መጽሐፍ are nouns.',q:['Which is a noun?','ቤት','ሄደ','ጻፈ','በጣም']},
{title:'ግሥ · Verbs',body:'A verb describes an action or state. አነበበ means he read; ጻፈ means he wrote.',q:['Which means “he wrote”?','ጻፈ','ቤት','መጽሐፍ','ውኃ']},
{title:'ቅጽል · Adjectives',body:'Adjectives describe nouns. አዲስ መጽሐፍ means a new book.',q:['Which describes the book in አዲስ መጽሐፍ?','አዲስ','መጽሐፍ','ሄደ','አነበበ']},
{title:'ተውላጠ ስም · Pronouns',body:'እኔ means I, እሱ means he, እሷ means she and እኛ means we.',q:['Which means “we”?','እኛ','እኔ','እሱ','እሷ']},
{title:'ዓረፍተ ነገር · Sentences',body:'A common Amharic word order is subject–object–verb. Example: ሳራ መጽሐፍ አነበበች። Sara read a book.',q:['Choose the complete sentence.','ሳራ መጽሐፍ አነበበች።','መጽሐፍ ሳራ','አዲስ መጽሐፍ','ሳራ እና']},
{title:'ሥርዓተ ነጥብ · Punctuation',body:'The Ethiopic full stop ። can mark the end of a sentence. ፣ is a comma-like punctuation mark.',q:['Which is the Ethiopic full stop?','።','፣','፡','፩']}
];
function vocabQuestions(entries,lang){const rows=entries.filter(r=>r.terms.en&&r.terms[lang]);const pool=rows.map(r=>r.terms[lang]);return shuffled(rows).slice(0,10).map(r=>({prompt:'Find the '+labels[lang]+' equivalent: '+r.terms.en,correct:r.terms[lang],choices:options(r.terms[lang],pool)}));}
const question=row=>({prompt:row[0],correct:row[1],choices:shuffled(row.slice(1))});
const mathQuestion=n=>({prompt:'Which Ethiopic numeral means '+n+'?',correct:numeral(n),choices:options(numeral(n),[numeral(n+1),numeral(n+2),numeral(Math.max(1,n-1)),numeral(n+10)])});
const pure={numeral,normalize,options,vocabQuestions,grammar,stories};
if(typeof module!=='undefined'&&module.exports){module.exports=pure;return;}
const rootId='amharicAcademyView';let generation=0,memory={};let dataset,fidel;
function state(){try{const raw=JSON.parse(localStorage.getItem(key)||'{}');return raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:memory;}catch{return memory;}}
function record(id,score,total){const s=state(),old=s[id]||{};s[id]={attempts:(Number(old.attempts)||0)+1,best:Math.max(Number(old.best)||0,total?Math.round(score*100/total):0),last:new Date().toISOString().slice(0,10)};memory=s;try{localStorage.setItem(key,JSON.stringify(s));}catch{}}
function node(tag,text,parent,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;if(parent)parent.append(e);return e;}
function button(p,text,fn,cls='la-button'){const b=node('button',text,p,cls);b.type='button';b.addEventListener('click',fn);return b;}
function langSelect(p,initial='am'){const l=node('label','Practice language · ',p),s=node('select',null,l);for(const [k,v] of Object.entries(labels)){if(k==='en')continue;const o=node('option',v,s);o.value=k;}s.value=initial;return s;}
const load=path=>fetch(path).then(r=>{if(!r.ok)throw Error('Unavailable');return r.json()});
function words(){return dataset||(dataset=load('./content/languages/starter-dictionary.json').catch(e=>{dataset=null;throw e}));}
function letters(){return fidel||(fidel=load('./content/courses/fidel.json').catch(e=>{fidel=null;throw e}));}
function notice(p){node('p','Original learning activities and draft vocabulary; language teachers should review. No paid service or account is required.',p,'la-note');}
function link(p,title,dest){button(p,title,()=>window.openAppSection?.(dest));}
const academyNav=[
 ['home','Home','መነሻ'],['fidel','Alphabet','ፊደል'],['words','Words','ቃላት'],['numbers','Numbers','ቁጥሮች'],['reading','Reading','ንባብ'],['grammar','Grammar','ሰዋስው'],['dictionary','Dictionary','መዝገበ ቃላት'],['games','Games','ጨዋታ'],['audio','Audio','ድምፅ'],['fsi','Conversation','ንግግር'],['placement','Assessment','ምዘና'],['progress','Progress','ውጤት']
];
function academyHeader(shell,mode){
const head=node('div',null,shell,'la-academy-header');const top=node('div',null,head,'la-academy-top');
const brand=button(top,'',()=>open('home'),'la-academy-brand');node('span','ፊ',brand,'la-academy-mark');const name=node('span',null,brand);node('strong','Amharic Academy',name);node('small','የአማርኛ ቋንቋ ማዕከል · HIBRE ACADEMY',name);
button(top,'EzraGPT · ረዳት',()=>window.openAppSection?.('assistant-learning'),'la-exit');button(top,'← Hibre Academy',()=>window.openAppSection?.('learn'),'la-exit');
const nav=node('nav',null,head,'la-academy-nav');nav.setAttribute('aria-label','Amharic Academy navigation');
for(const [id,en,am] of academyNav){const item=button(nav,'',()=>open(id),'la-nav-item');node('strong',en,item);const sub=node('span',am,item);sub.lang='am';if(id===mode)item.setAttribute('aria-current','page');}
}
function home(p){
const hero=node('section',null,p,'la-home-hero'),intro=node('div',null,hero,'la-home-intro');
node('span','HIBRE ACADEMY · LANGUAGE & HERITAGE',intro,'la-eyebrow');
node('h1','አማርኛን በደስታ እንማር!',intro).lang='am';node('h2','Discover Amharic, one letter at a time.',intro);
node('p','ፊደላትን፣ ቃላትን፣ ቁጥሮችንና ሰዋስውን በንባብ፣ በማዳመጥና በጨዋታ እንለማመድ።',intro).lang='am';
node('p','Build confidence in reading, writing and listening through introductory free previews and future subscription lessons. For children, families and learners of all ages.',intro);
const actions=node('div',null,intro,'la-home-actions');button(actions,'Start learning · ጀምር →',()=>open('fidel'),'la-primary');button(actions,'Browse lessons · ትምህርቶች',()=>p.querySelector('.la-home-lessons')?.scrollIntoView({behavior:'smooth',block:'start'}),'la-secondary');
const art=node('div',null,hero,'la-home-art');art.setAttribute('aria-hidden','true');
const motif=node('div',null,art,'la-art-motif');node('span','ሀ',motif,'la-art-large');node('span','ለ',motif,'la-art-mid');node('span','መ',motif,'la-art-small');
const speech=node('div',null,art,'la-art-speech');node('strong','ሰላም!',speech);node('span','Hello!',speech);
node('p','ፊደል  •  ቃላት  •  ንባብ',art,'la-art-label');
const strip=node('div',null,p,'la-home-strip');for(const [big,small] of [['34','Fidel families'],['136','Fidel activities'],['Preview','Free introduction']]){const stat=node('div',null,strip);node('strong',big,stat);node('span',small,stat);}
const assessment=node('section',null,p,'la-home-assessment'),copy=node('div',null,assessment);node('span','START AT YOUR LEVEL · ምዘና',copy,'la-kicker');node('h2','Find your starting point',copy);node('p','አጭር የደረጃ ምዘና · Ten practice questions with immediate results and a suggested learning path.',copy);
button(assessment,'Take the quick check →',()=>open('placement'),'la-primary');
const lessons=node('section',null,p,'la-home-lessons');node('span','LEARN AT YOUR OWN PACE',lessons,'la-kicker');node('h2','Choose your next lesson · ትምህርት ምረጥ',lessons);
const grid=node('div',null,lessons,'la-grid');
const order=['fidel','words','numbers','reading','grammar','dictionary','games','audio','fsi','progress'];
for(const [i,id] of order.entries()){const data=sections.find(x=>x[0]===id)||['dictionary','ቃ','መዝገበ ቃላት','Amharic–English dictionary'];const [,glyph,title,desc]=data;const tile=button(grid,'',()=>open(id),'la-tile la-home-tile');tile.dataset.tone=String(i%4);node('span',glyph,tile,'la-glyph');node('strong',title,tile).lang='am';node('span',desc,tile,'la-tile-desc');node('span','Explore →',tile,'la-tile-arrow');}
const more=node('section',null,p,'la-home-more');node('h2','Explore the wider HibreOne library',more);node('p','Continue with other languages, full courses and heritage resources.',more);
const tools=node('div',null,more,'la-tools');link(tools,'Multilingual dictionary','languages');link(tools,'Translation · ትርጉም','translate');link(tools,'Geʽez · ግዕዝ','geez-lexicon');link(tools,'Qine · ቅኔ','qine');link(tools,'Full courses & handwriting','language-courses');link(tools,'EzraGPT','assistant-learning');notice(p);
}
async function renderAcademyDictionary(p,token){
const d=await words();if(token!==generation)return;
node('h2','መዝገበ ቃላት · Amharic–English dictionary',p);node('p',d.notice,p,'la-note');
const label=node('label','Search a word in Amharic or English',p),input=node('input',null,label);input.type='search';input.placeholder='ውኃ / water';input.setAttribute('aria-label','Search Amharic or English');input.style.width='100%';
const status=node('p','',p);status.setAttribute('aria-live','polite');const results=node('div',null,p);
function draw(){results.replaceChildren();const q=normalize(input.value);const hits=[...d.entries,...d.phrases].filter(r=>r.terms.am&&r.terms.en&&(!q||normalize(r.terms.am).includes(q)||normalize(r.terms.en).includes(q)));status.textContent=hits.length+' matching entries';for(const r of hits){const c=node('div',null,results,'la-dictionary-row');node('strong',r.terms.am,c).lang='am';node('span',r.terms.en,c).lang='en';}if(!hits.length)node('p','No matching entry in the starter dictionary.',results);}
input.addEventListener('input',draw);draw();
}
function quiz(p,id,qs,onBack){p.replaceChildren();if(!qs.length){node('p','No questions available for this selection.',p);button(p,'Back',onBack);return;}let i=0,score=0;function draw(){p.replaceChildren();const bar=node('progress',null,p);bar.max=qs.length;bar.value=i;bar.setAttribute('aria-label','Quiz progress');if(i===qs.length){record(id,score,qs.length);node('h3','ውጤት · '+score+' / '+qs.length,p);node('p',id==='placement'?(score>=8?'Suggested next step: elementary practice.':score>=5?'Suggested next step: beginner review.':'Suggested next step: start with Fidel and basic words.')+' This short check is not a validated placement examination.':'Practice complete! ጎበዝ!',p);button(p,'Try again',()=>quiz(p,id,shuffled(qs),onBack));button(p,'Back',onBack);return;}const q=qs[i];node('p','Question '+(i+1)+' of '+qs.length,p,'la-note');node('h3',q.prompt,p);const grid=node('div',null,p,'la-options'),feedback=node('p','',p);feedback.setAttribute('aria-live','polite');let answered=false;for(const v of q.choices){button(grid,v,()=>{if(answered)return;answered=true;const correct=v===q.correct;if(correct)score++;for(const b of grid.children){b.disabled=true;if(b.textContent===q.correct)b.classList.add('la-correct');}feedback.textContent=correct?'✓ ትክክል! Correct.':'Answer: '+q.correct;button(p,'Next →',()=>{i++;draw();});});}}draw();}
async function renderFidel(p,token){
const d=await letters();const fallback=await load('./content/audio/fidel/synthetic/index.json').catch(()=>({records:[]}));if(token!==generation)return;
const synthetic=new Map((fallback.records||[]).filter(r=>r.glyph&&/^audio\/fidel\/synthetic\/u[0-9a-f]{4}\.wav$/.test(r.file)).map(r=>[r.glyph,r]));
node('h2','ፊደል · Learn the alphabet',p);
node('p','Choose a group, tap any letter, or play the whole group. Then practice missing letters, order and recognition. The first group is a free preview. Additional groups require future membership.',p,'la-note');
const groups=[];for(let i=0;i<d.families.length;i+=4)groups.push(d.families.slice(i,i+4));
const nav=node('div',null,p,'la-group-nav'),body=node('div',null,p);let index=0,run=0,activeAudio=null,activeTile=null,voiceTimer=null,utterance=null,activeSource=null,context=null,gain=null,volume=1;const sharedAudio=new Audio();sharedAudio.preload='auto';const decoded=new Map();let diagnosticAudio=null;
const synth=window.speechSynthesis;
const panel=p.closest('.panel');
const visible=()=>p.isConnected&&(!panel||panel.classList.contains('active'))&&token===generation;
function stop(){run++;if(diagnosticAudio&&!diagnosticAudio.paused)diagnosticAudio.pause();if(activeSource){try{activeSource.onended=null;activeSource.stop();activeSource.disconnect();}catch{}activeSource=null;}if(voiceTimer){clearTimeout(voiceTimer);voiceTimer=null;}if(synth)synth.cancel();utterance=null;if(activeAudio){activeAudio.onended=null;activeAudio.onerror=null;activeAudio.onplaying=null;activeAudio.pause();activeAudio=null;}if(activeTile){activeTile.classList.remove('la-playing');activeTile=null;}}
const observer=new MutationObserver(()=>{if(!visible()){stop();if(context){context.close().catch(()=>{});context=null;}observer.disconnect();}});
observer.observe(document.getElementById(rootId),{childList:true});if(panel)observer.observe(panel,{attributes:true,attributeFilter:['class']});
const orders=['ግዕዝ','ካዕብ','ሣልስ','ራብዕ','ኃምስ','ሳድስ','ሳብዕ'],vowels=['ä','u','i','a','e','ə','o'];
function voice(){return synth?.getVoices().find(v=>/^am(?:[-_]|$)/i.test(v.lang)&&v.localService===true);}
function approvedLocal(g){const c=(d.letterRecordings||[]).find(c=>c.glyph===g&&['open-license','written-permission'].includes(c.status)&&c.author&&c.source&&c.license&&c.licenseUrl&&/^audio\/fidel\/[a-zA-Z0-9_.-]+\.(wav|mp3|m4a|ogg)$/.test(c.offlineFile||''));return c||null;}
function show(g){
stop();index=g;body.replaceChildren();if(!window.hibreMembership?.groupAllowed(g)){window.hibreMembership?.panel(body);return;}for(const [i,b] of [...nav.children].entries())b.setAttribute('aria-pressed',String(i===g));
const families=groups[g];node('h3','Learn · '+families.map(f=>f.base).join(' '),body);
const status=node('p','Tap any letter or Play all to hear the recording.',body,'la-note');status.setAttribute('aria-live','polite');
const actions=node('div',null,body,'la-tools la-playback-tools');let seq=0,played=0,unavailable=0;
const chart=node('div',null,body,'la-fidel-chart'),tiles=[];
function unlock(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return Promise.resolve(false);if(!context||context.state==='closed'){context=new C();gain=context.createGain();gain.gain.value=volume;gain.connect(context.destination);}return Promise.race([context.resume().then(()=>context?.state==='running').catch(()=>false),new Promise(resolve=>setTimeout(()=>resolve(false),2500))]);}catch{return Promise.resolve(false);}}
function resetButtons(){playAll.disabled=false;stopBtn.disabled=true;}
function halt(message){stop();resetButtons();status.textContent=message;}
for(const [fi,f] of families.entries()){const row=node('div',null,chart,'la-fidel-row');row.dataset.tone=String(fi%4);for(const [i,glyph] of f.forms.entries()){const item={glyph,f,i};const tile=button(row,glyph,()=>{const ready=unlock();stop();played=0;unavailable=0;playAll.disabled=true;stopBtn.disabled=false;play(item,run,null,ready);},'la-fidel-tile');tile.setAttribute('aria-label',glyph+' · '+orders[i]+' · order '+(i+1));item.tile=tile;tiles.push(item);}}
const playAll=button(actions,'▶ Play all · ሁሉንም አዳምጥ',()=>{const ready=unlock();stop();seq=0;played=0;unavailable=0;playAll.disabled=true;stopBtn.disabled=false;advance(run,ready);});
const stopBtn=button(actions,'■ Stop · አቁም',()=>halt('Playback stopped.'));
stopBtn.disabled=true;
const label=node('label','Volume · የድምፅ መጠን ',actions);const volumeInput=node('input',null,label);volumeInput.type='range';volumeInput.min='0';volumeInput.max='100';volumeInput.step='5';volumeInput.value=String(Math.round(volume*100));volumeInput.setAttribute('aria-label','Fidel audio volume');const volText=node('span',volumeInput.value+'%',label);
volumeInput.oninput=()=>{volume=Number(volumeInput.value)/100;volText.textContent=volumeInput.value+'%';if(gain)gain.gain.value=volume;sharedAudio.volume=volume;};
const rateLabel=node('label','Speed ',actions);const rate=node('select',null,rateLabel);for(const [v,t] of [['0.8','Slow'],['1','Normal'],['1.15','Fast']]){const o=node('option',t,rate);o.value=v;}rate.value='1';
const testDetails=node('details',null,body,'la-audio-diagnostic');node('summary','No sound? Test audio · ድምፅ ይፈትሹ',testDetails);
node('p','Try the browser’s own player below. Check your tab mute setting and system output volume if the playback timer advances without sound.',testDetails,'la-note');
const testAudio=node('audio',null,testDetails);diagnosticAudio=testAudio;testAudio.controls=true;testAudio.preload='none';testAudio.setAttribute('aria-label','Test recording of the first letter');
const first=tiles.find(x=>approvedLocal(x.glyph)||synthetic.has(x.glyph));if(first){testAudio.src=new URL('./content/'+(approvedLocal(first.glyph)?.offlineFile||synthetic.get(first.glyph).file),document.baseURI).href;node('p','Test letter: '+first.glyph,testDetails,'la-note');}else node('p','No test recording in this group.',testDetails);
testAudio.addEventListener('play',()=>{diagnosticAudio=null;halt('Testing the recording in the browser player.');diagnosticAudio=testAudio;});testAudio.addEventListener('error',()=>{status.textContent='The test recording could not load. Reconnect and reload the application.';});
const offline=node('div',null,body,'la-tools');const offlineStatus=node('p','Download this group for offline pronunciation practice.',body,'la-note');offlineStatus.setAttribute('aria-live','polite');
const offlineCache='hibreone-fidel-audio-v1';
const files=[...new Set(tiles.flatMap(x=>[approvedLocal(x.glyph)?.offlineFile,synthetic.get(x.glyph)?.file].filter(Boolean)))];
const fileUrl=file=>new URL('./content/'+file,document.baseURI).href;
async function savedCount(){if(!window.caches)return 0;const c=await caches.open(offlineCache);return (await Promise.all(files.map(file=>c.match(fileUrl(file))))).filter(Boolean).length;}
const download=button(offline,'↓ Save group audio offline',async()=>{download.disabled=true;let saved=0;try{if(!window.caches)throw Error('Offline storage unavailable');const c=await caches.open(offlineCache);for(const file of files){const url=fileUrl(file);if(!await c.match(url)){const response=await fetch(url,{cache:'no-cache'});if(!response.ok||response.status!==200)throw Error('Download failed: '+response.status);await c.put(url,response);}saved++;offlineStatus.textContent=saved+' / '+files.length+' audio files saved.';}offlineStatus.textContent='Group saved: '+saved+' / '+files.length+' files. Offline playback uses the decoded audio engine.';}catch(e){offlineStatus.textContent='Saved '+saved+' / '+files.length+' files. Reconnect or check browser storage, then retry.';}finally{download.disabled=false;}});
savedCount().then(n=>{if(n)offlineStatus.textContent=n+' / '+files.length+' group audio files saved on this device.';}).catch(()=>{});
const coverage=node('p',tiles.filter(x=>approvedLocal(x.glyph)||synthetic.has(x.glyph)||voice()).length+' / '+tiles.length+' letters have a listed recording or Amharic voice. Listing does not confirm audible playback.',body,'la-note');
async function buffer(file){if(!decoded.has(file)){const promise=(async()=>{const url=fileUrl(file);if(window.caches){try{const c=await caches.open(offlineCache),saved=await c.match(url);if(saved)return saved;}catch{}}return fetch(url,{cache:'default'});})().then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer();}).then(async bytes=>{if(!context||context.state==='closed')throw Error('Audio context unavailable');const audio=await context.decodeAudioData(bytes);let peak=0;for(let c=0;c<audio.numberOfChannels;c++){const samples=audio.getChannelData(c);for(let i=0;i<samples.length;i++)peak=Math.max(peak,Math.abs(samples[i]));}if(!audio.duration||peak<.003)throw Error('Silent recording');return {audio,peak};}).catch(e=>{decoded.delete(file);throw e;});decoded.set(file,promise);}return decoded.get(file);}
function play(item,stamp,next,ready){if(stamp!==run||!visible())return;testAudio.pause();const {glyph,f,i,tile}=item;const guide=glyph+' · '+orders[i]+' · '+f.latin+vowels[i]+' (approximate)';status.textContent='Loading '+guide+'…';let finished=false;
function mark(label){if(stamp!==run||finished)return;if(activeTile)activeTile.classList.remove('la-playing');activeTile=tile;tile.classList.add('la-playing');status.textContent='Playing '+guide+' · '+label+' · '+(next?(seq+' / '+tiles.length):'');}
function done(ok,msg){if(finished||stamp!==run)return;finished=true;if(voiceTimer){clearTimeout(voiceTimer);voiceTimer=null;}if(activeSource){try{activeSource.onended=null;activeSource.disconnect();}catch{}activeSource=null;}if(activeAudio){activeAudio.onended=null;activeAudio.onerror=null;activeAudio.onplaying=null;activeAudio.pause();activeAudio=null;}if(activeTile){activeTile.classList.remove('la-playing');activeTile=null;}utterance=null;if(ok)played++;else unavailable++;status.textContent=ok?'Completed '+glyph:guide+' — '+msg;if(!ok){halt('Audio stopped at '+glyph+'. '+msg+' Open “No sound? Test audio” to check the recording.');return;}if(next){voiceTimer=setTimeout(()=>{voiceTimer=null;if(stamp===run&&visible())next();},450);}else resetButtons();}
const human=approvedLocal(glyph),generated=synthetic.get(glyph);
function playNative(file,label,onFailure){if(stamp!==run||finished)return;const audio=sharedAudio;activeAudio=audio;let settled=false,started=false;const fail=()=>{if(settled||stamp!==run||finished)return;settled=true;clearTimeout(voiceTimer);voiceTimer=null;audio.onended=null;audio.onerror=null;audio.onplaying=null;audio.pause();activeAudio=null;onFailure();};audio.onplaying=()=>{started=true;mark(label+' · browser player');};audio.onended=()=>{if(!started){fail();return;}settled=true;done(true);};audio.onerror=fail;audio.muted=false;audio.volume=volume;audio.src=new URL('./content/'+file,document.baseURI).href;audio.playbackRate=Number(rate.value);voiceTimer=setTimeout(fail,15000);audio.play().catch(fail);}
async function playFile(file,label,onFailure){try{if(!await ready||stamp!==run||!context||context.state!=='running')throw Error('Audio context unavailable');const {audio}=await buffer(file);if(stamp!==run||finished)return;if(context.state!=='running')throw Error('Audio context suspended');const src=context.createBufferSource();src.buffer=audio;src.playbackRate.value=Number(rate.value);src.connect(gain);activeSource=src;src.onended=()=>done(true);src.start();mark(label+' · decoded audio');voiceTimer=setTimeout(()=>{if(stamp!==run||finished)return;try{src.onended=null;src.stop();src.disconnect();}catch{}activeSource=null;playNative(file,label,onFailure);},Math.max(15000,audio.duration*2000));}catch(e){if(stamp===run&&!finished)playNative(file,label,onFailure);}}
function playVoice(){const v=voice();if(!v||!window.SpeechSynthesisUtterance){done(false,'Recording could not play and no installed Amharic voice is available.');return;}const u=new SpeechSynthesisUtterance(glyph);utterance=u;u.voice=v;u.lang=v.lang;u.volume=volume;u.rate=.8;let started=false;u.onstart=()=>{started=true;mark('Synthetic device voice · review pending');};u.onend=()=>done(started,'Voice did not start.');u.onerror=()=>done(false,'Device voice could not play.');voiceTimer=setTimeout(()=>{done(false,'Playback timed out.');if(synth)synth.cancel();},15000);try{synth.speak(u);}catch{done(false,'Device voice could not play.');}}
function playGenerated(){if(generated)playFile(generated.file,'Synthetic eSpeak NG pronunciation · review pending',playVoice);else playVoice();}
if(human)playFile(human.offlineFile,'Human recording: '+human.author+' · '+human.license,playGenerated);else playGenerated();
}
function advance(stamp,ready){if(stamp!==run||!visible())return;if(seq===tiles.length){halt('Playback completed · '+played+' / '+tiles.length+' recordings played.');return;}const item=tiles[seq++];play(item,stamp,()=>advance(stamp,ready),ready);}
node('p','Human recordings take priority. Synthetic pronunciation is approximate and requires teacher review. If playback fails, the sequence stops rather than silently counting the remaining letters.',body,'la-note');

node('h3','የመለማመጃ ጥያቄዎች · Practice exercises',body);
const exercises=node('div',null,body);let scores=new Map(),count=0;
function track(id,ok){if(scores.has(id))return;scores.set(id,ok);count++;summary.textContent=count+' / '+total+' completed · '+[...scores.values()].filter(Boolean).length+' correct on first attempt';if(count===total)record('fidel-group-'+g,[...scores.values()].filter(Boolean).length,total);}
const total=families.length*4;
const summary=node('p','0 / '+total+' completed',exercises,'la-note');summary.setAttribute('aria-live','polite');
// A retry resets only the wrong selection, preserving earlier correct answers.
function retryControl(card,opts,feedback){
const retry=button(card,'↻ Try again · እንደገና ሞክር',()=>reset(),'la-button la-retry');
retry.hidden=true;let wrong=null,previous=[];
function reset(){
if(!wrong)return;wrong.classList.remove('la-incorrect');
for(const [b,disabled] of previous)b.disabled=disabled;
wrong=null;previous=[];retry.hidden=true;
feedback.textContent='Choose another letter · ሌላ ፊደል ምረጥ';feedback.classList.remove('la-error');
const next=[...opts.children].find(b=>!b.disabled);if(next)next.focus();
}
return {fail(b){if(wrong)return;wrong=b;previous=[...opts.children].map(x=>[x,x.disabled]);b.classList.add('la-incorrect');for(const x of opts.children)x.disabled=true;feedback.textContent='Not quite. Try again! · እንደገና ሞክር';feedback.classList.add('la-error');retry.hidden=false;retry.focus();},locked(){return !!wrong;}};
}
function sequence(f,holes,id){
const card=node('section',null,exercises,'la-exercise');node('h4','Fill '+(holes.length===1?'the missing letter':'the missing letters')+' · ፊደሉን ሙላ',card);
const row=node('div',null,card,'la-sequence'),blanks=[];
for(const [i,glyph] of f.forms.entries()){const cell=node('span',holes.includes(i)?'□':glyph,row,holes.includes(i)?'la-blank':'la-seq-letter');if(holes.includes(i))blanks.push({cell,glyph});}
const opts=node('div',null,card,'la-options'),feedback=node('p','',card);feedback.setAttribute('aria-live','polite');const retry=retryControl(card,opts,feedback);let pos=0,first=true;
for(const glyph of shuffled(f.forms)){const b=button(opts,glyph,()=>{if(retry.locked()||pos>=blanks.length)return;if(glyph!==blanks[pos].glyph){first=false;retry.fail(b);return;}blanks[pos].cell.textContent=glyph;blanks[pos].cell.classList.add('la-filled');b.disabled=true;pos++;if(pos===blanks.length){feedback.textContent='✓ ጎበዝ! Correct!';for(const x of opts.children)x.disabled=true;track(id,first);}else feedback.textContent='Correct. Fill the next blank.';},'la-letter');}
}
function ordering(f,id){
const card=node('section',null,exercises,'la-exercise');node('h4','Put the seven letters in order · ፊደላትን በቅደም ተከተል አስቀምጥ',card);const row=node('div',null,card,'la-sequence');const cells=f.forms.map(()=>node('span','□',row,'la-blank'));const opts=node('div',null,card,'la-options'),feedback=node('p','',card);feedback.setAttribute('aria-live','polite');const retry=retryControl(card,opts,feedback);let i=0,first=true;
for(const glyph of shuffled(f.forms)){const b=button(opts,glyph,()=>{if(retry.locked()||i>=7)return;if(glyph!==f.forms[i]){first=false;retry.fail(b);return;}cells[i].textContent=glyph;cells[i].classList.add('la-filled');b.disabled=true;i++;if(i===7){feedback.textContent='✓ ጎበዝ!';track(id,first);}else feedback.textContent='Correct. Choose the next letter.';},'la-letter');}
}
function recognize(f,id){
const card=node('section',null,exercises,'la-exercise');const i=Math.floor(Math.random()*7);node('h4','Choose order '+(i+1)+' · '+orders[i]+' · '+f.base,card);const opts=node('div',null,card,'la-options'),feedback=node('p','',card);feedback.setAttribute('aria-live','polite');const retry=retryControl(card,opts,feedback);let first=true,done=false;
for(const glyph of shuffled(f.forms)){const b=button(opts,glyph,()=>{if(done||retry.locked())return;if(glyph===f.forms[i]){done=true;feedback.textContent='✓ Correct!';for(const x of opts.children)x.disabled=true;track(id,first);}else{first=false;retry.fail(b);}},'la-letter');}
}
for(const [i,f] of families.entries()){node('h4',f.base+' · Family '+(g*4+i+1),exercises);const holes=shuffled([0,1,2,3,4,5,6]);sequence(f,[holes[0]],i+'-one');sequence(f,holes.slice(1,3).sort((a,b)=>a-b),i+'-two');ordering(f,i+'-order');recognize(f,i+'-recognize');}
const controls=node('div',null,body,'la-tools');button(controls,'New practice questions',()=>show(g));if(g>0)button(controls,'← Previous group',()=>show(g-1));if(g<groups.length-1)button(controls,'Next group →',()=>show(g+1));link(controls,'Full course & handwriting','language-courses');
}
for(const [i,f] of groups.entries())button(nav,(i>0?'🔒 ':'')+f[0].base+'–'+f[f.length-1].base,()=>show(i),'la-group');show(0);
}
async function renderWords(p,token){const d=await words();if(token!==generation)return;node('h2','ቃላት · Flashcards',p);notice(p);const lang=langSelect(p),card=node('div',null,p,'la-detail');let i=0,rows=[];function reset(){rows=shuffled(d.entries.filter(r=>r.terms[lang.value]&&r.terms.en));i=0;draw();}function draw(){card.replaceChildren();if(!rows.length){node('p','No vocabulary.',card);return;}const r=rows[i];node('small',(i+1)+' / '+rows.length,card);node('h3',r.terms[lang.value],card,'la-big');const meaning=node('p','',card);button(card,'Reveal meaning',()=>{meaning.textContent=r.terms.en;});button(card,'Previous',()=>{i=(i+rows.length-1)%rows.length;draw();});button(card,'Next',()=>{i=(i+1)%rows.length;draw();});}lang.addEventListener('change',reset);reset();button(p,'Vocabulary challenge',()=>quiz(p,'words',vocabQuestions(d.entries,lang.value),()=>open('words')));}
function renderNumbers(p){node('h2','ቁጥሮች · Ethiopic numerals',p);node('p','Learn the signs for 1–9, tens, and hundreds; convert integers from 1 through 9,999.',p);const g=node('div',null,p,'la-families');for(const n of [...Array.from({length:9},(_,i)=>i+1),10,20,30,40,50,60,70,80,90,100])node('span',n+' = '+numeral(n),g,'la-number');const l=node('label','Arabic numeral: ',p),input=node('input',null,l);input.type='number';input.min='1';input.max='9999';input.step='1';input.value='25';const out=node('p',numeral(25),p,'la-big');out.setAttribute('aria-live','polite');input.addEventListener('input',()=>{out.textContent=numeral(Number(input.value))||'Enter a whole number from 1 to 9,999.';});button(p,'Number challenge',()=>quiz(p,'numbers',[1,3,8,12,20,37,64,90,100,125].map(mathQuestion),()=>open('numbers')));}
function renderReading(p){node('h2','ንባብ · Reading',p);notice(p);for(const s of stories){const c=node('details',null,p,'la-detail');node('summary',s.title,c);node('p',s.text,c,'la-reading');const en=node('p','',c);button(c,'Show English meaning',()=>{en.textContent=s.en;});button(c,'Comprehension questions',()=>quiz(p,'reading',s.qs.map(question),()=>open('reading')));}}
function renderGrammar(p){node('h2','ሰዋስው · Grammar',p);notice(p);for(const l of grammar){const c=node('details',null,p,'la-detail');node('summary',l.title,c);node('p',l.body,c);button(c,'Practice',()=>quiz(p,'grammar',[question(l.q)],()=>open('grammar')));}button(p,'Grammar challenge',()=>quiz(p,'grammar',grammar.map(l=>question(l.q)),()=>open('grammar')));}
async function renderGames(p,token){const d=await words();if(token!==generation)return;node('h2','ጨዋታ · Word games',p);notice(p);const lang=langSelect(p);button(p,'Word matching',()=>quiz(p,'games',vocabQuestions(d.entries,lang.value),()=>open('games')));button(p,'Spelling challenge',()=>{const selected=lang.value,rows=shuffled(d.entries.filter(r=>r.terms[selected]&&r.terms.en)).slice(0,10);let i=0,score=0;function draw(){p.replaceChildren();if(i===rows.length){record('spelling',score,rows.length);node('h3','Score: '+score+' / '+rows.length,p);button(p,'Back to games',()=>open('games'));return;}const correct=rows[i].terms[selected];node('h3','Spell in '+labels[selected]+': '+rows[i].terms.en,p);const form=node('form',null,p),input=node('input',null,form);input.setAttribute('aria-label','Type your answer');input.lang=selected;const b=node('button','Check',form,'la-button');b.type='submit';const status=node('p','',p);status.setAttribute('aria-live','polite');form.addEventListener('submit',e=>{e.preventDefault();if(b.disabled||!input.value.trim())return;b.disabled=true;input.disabled=true;const ok=normalize(correct)===normalize(input.value);if(ok)score++;status.textContent=ok?'✓ Correct!':'One expected spelling: '+correct;button(p,'Next',()=>{i++;draw();});});}draw();});button(p,'Sentence order',()=>{const examples=[['Sara read a book.',['ሳራ','መጽሐፍ','አነበበች።']],['Miki drank water.',['ሚኪ','ውኃ','ጠጣ።']],['Dawit went to school.',['ዳዊት','ወደ','ትምህርት','ቤት','ሄደ።']]];quiz(p,'sentence',examples.map(([en,parts])=>{const c=parts.join(' ');return {prompt:en,correct:c,choices:shuffled([...new Set([c,[...parts].reverse().join(' '),[...parts.slice(1),parts[0]].join(' ')])])};}),()=>open('games'));});}
async function placement(p,token){const d=await words();if(token!==generation)return;quiz(p,'placement',[...vocabQuestions(d.entries,'am').slice(0,4),...grammar.slice(0,3).map(l=>question(l.q)),...([2,15,30].map(mathQuestion))],()=>open('home'));}
async function renderFsi(p,token){
const d=await load('./content/audio/fsi/index.json');if(token!==generation)return;
node('h2','ንግግር · FSI Amharic Basic Course',p);
node('p','Historical spoken Amharic course: '+d.units+' units · '+d.trackCount+' tracks · '+d.localCount+' local audio files.',p,'la-note');
node('p','Original Foreign Service Institute recordings. Public domain in the United States. Audio may contain historical vocabulary and dated teaching conventions. Source: Yojik audio archive; new encodings credited to DemiPuppet.',p,'la-note');
const label=node('label','Choose a lesson · ',p),select=node('select',null,label);for(const r of d.records){const o=node('option',r.title+' · Volume '+r.volume,select);o.value=r.id;}
const status=node('p','',p);status.setAttribute('aria-live','polite');const player=node('audio',null,p);player.controls=true;player.preload='none';player.style.width='100%';const info=node('p','',p,'la-note');let active=null;
function show(){player.pause();player.removeAttribute('src');player.load();const r=d.records.find(x=>x.id===select.value);active=r;if(!r)return;let url=null;if(/^audio\/fsi\/unit-\d{2}[AB]?\.mp3$/.test(r.localFile||'')){url='./content/'+r.localFile;info.textContent='Local archive recording.';}else{try{const u=new URL(r.sourceUrl);if(u.protocol==='https:'&&u.hostname==='fsi-languages.yojik.eu'&&u.pathname.startsWith('/languages/FSI/Amharic/Basic/'))url=u.href;}catch{}info.textContent='Online source recording · Internet required. Local archive pending.';}if(url){player.src=url;status.textContent=r.title+' selected.';}else status.textContent='Recording not available.';}
player.addEventListener('error',()=>{status.textContent='Playback unavailable. Try another unit or reconnect.';});player.addEventListener('ended',()=>{if(active){record('fsi',1,1);status.textContent=active.title+' completed.';}});
select.addEventListener('change',show);show();const nav=node('div',null,p,'la-tools');button(nav,'← Previous',()=>{if(select.selectedIndex>0){select.selectedIndex--;show();}});button(nav,'Next →',()=>{if(select.selectedIndex<select.options.length-1){select.selectedIndex++;show();}});for(const speed of [.75,1,1.25])button(nav,speed+'× speed',()=>{player.playbackRate=speed;status.textContent='Playback speed: '+speed+'×';});
const panel=p.closest('.panel');const observer=new MutationObserver(()=>{if(!p.isConnected||(panel&&!panel.classList.contains('active'))){player.pause();observer.disconnect();}});observer.observe(document.getElementById(rootId),{childList:true});if(panel)observer.observe(panel,{attributes:true,attributeFilter:['class']});
}
function listeningChallenge(p,data,kind){
p.replaceChildren();node('h2','አዳምጥና ምረጥ · Listen and choose',p);
const eligible=data.records.filter(r=>r.kind===kind&&/^audio\/fidel\/lingualibre-\d+\.wav$/.test(r.offlineFile||''));
const unique=[...new Map(eligible.map(r=>[r.word,r])).values()];const pool=unique.map(r=>r.word);
if(pool.length<4){node('p','At least four different recordings are required.',p);button(p,'Back',()=>open('audio'));return;}
const questions=shuffled(unique).slice(0,10);let i=0,score=0;
function draw(){p.replaceChildren();if(i>=questions.length){record('listening-'+kind,score,questions.length);node('h3','ውጤት · '+score+' / '+questions.length,p);button(p,'Play again',()=>listeningChallenge(p,data,kind));button(p,'Back to recordings',()=>open('audio'));return;}
const r=questions[i];node('p','Question '+(i+1)+' / '+questions.length,p);node('p','Listen to the recording and choose the matching Amharic word or letter.',p);
const audio=node('audio',null,p);audio.controls=true;audio.preload='none';audio.src='./content/'+r.offlineFile;audio.setAttribute('aria-label','Question recording');const status=node('p','',p);status.setAttribute('aria-live','polite');const opts=node('div',null,p,'la-options');let answered=false;
audio.addEventListener('error',()=>{status.textContent='Audio unavailable; this question will not be scored.';if(!answered){answered=true;for(const b of opts.children)b.disabled=true;questions.splice(i,1);button(p,'Skip unavailable recording',draw);}});
for(const value of options(r.word,pool))button(opts,value,()=>{if(answered)return;answered=true;audio.pause();if(value===r.word)score++;for(const b of opts.children){b.disabled=true;if(b.textContent===r.word)b.classList.add('la-correct');}status.textContent=value===r.word?'✓ ጎበዝ! Correct!':'Correct answer: '+r.word;node('p',r.attribution+' · '+r.license,p,'la-note');button(p,'Next',()=>{i++;draw();});},'la-letter');
const panel=p.closest('.panel');const observer=new MutationObserver(()=>{if(!audio.isConnected||(panel&&!panel.classList.contains('active'))){audio.pause();observer.disconnect();}});observer.observe(document.getElementById(rootId),{childList:true,subtree:true});if(panel)observer.observe(panel,{attributes:true,attributeFilter:['class']});
}
draw();
}
async function renderAudio(p,token){
const data=await load('./content/audio/fidel/lingualibre-index.json');if(token!==generation)return;
node('h2','ድምፅ · Amharic pronunciation library',p);
node('p',data.imported+' imported recordings · '+data.uniqueFidelLetters+' distinct Fidel sounds · '+data.wordFiles+' word recordings',p,'la-note');
node('p','Original human recordings from Lingua Libre. Each clip retains its source, creator and license. Native-teacher review is pending.',p,'la-note');
const challenges=node('div',null,p,'la-tools');if(data.records.filter(r=>r.kind==='word').length>=4)button(challenges,'Word listening challenge',()=>listeningChallenge(p,data,'word'));if(data.uniqueFidelLetters>=4)button(challenges,'Fidel listening challenge',()=>listeningChallenge(p,data,'letter'));const input=node('input',null,p);input.type='search';input.placeholder='Search Amharic letters or words';input.setAttribute('aria-label','Search recordings');
const filter=node('select',null,p);filter.setAttribute('aria-label','Recording type');for(const [v,t] of [['all','All recordings'],['letter','Fidel sounds'],['word','Words']]){const opt=node('option',t,filter);opt.value=v;}
const results=node('div',null,p),status=node('p','',p);status.setAttribute('aria-live','polite');let page=0;let player=null;
function draw(){if(player)player.pause();results.replaceChildren();const q=normalize(input.value),records=data.records.filter(r=>(filter.value==='all'||r.kind===filter.value)&&(!q||normalize(r.word).includes(q)));const subset=records.slice(page*24,(page+1)*24);status.textContent=records.length+' matching recordings';if(!records.length)node('p',data.imported?'No matching recordings.':'The verified audio archive has not been imported yet.',results);
for(const r of subset){if(!/^audio\/fidel\/lingualibre-\d+\.wav$/.test(r.offlineFile||''))continue;const card=node('section',null,results,'la-detail');node('h3',r.word,card);const audio=node('audio',null,card);audio.controls=true;audio.preload='none';audio.src='./content/'+r.offlineFile;audio.addEventListener('play',()=>{if(player&&player!==audio)player.pause();player=audio;});node('p',r.attribution+' · '+r.license+' · Original, unmodified',card,'la-note');for(const [label,url,host] of [['Source',r.source,'commons.wikimedia.org'],['License',r.licenseUrl,'creativecommons.org']]){try{const u=new URL(url);if(u.protocol==='https:'&&u.hostname===host){const a=node('a',label+' · ',card);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';}}catch{}}}
if(page>0)button(results,'Previous',()=>{page--;draw();});if((page+1)*24<records.length)button(results,'Next',()=>{page++;draw();});}
input.addEventListener('input',()=>{page=0;draw();});filter.addEventListener('change',()=>{page=0;draw();});draw();
const panel=p.closest('.panel');const observer=new MutationObserver(()=>{if(!p.isConnected||(panel&&!panel.classList.contains('active'))){if(player)player.pause();observer.disconnect();}});observer.observe(document.getElementById(rootId),{childList:true});if(panel)observer.observe(panel,{attributes:true,attributeFilter:['class']});
}
function progress(p){node('h2','ውጤት · Learning progress',p);node('p','Progress is stored on this device only. It is not an account or school record.',p,'la-note');const s=state(),names={...Object.fromEntries(sections.map(x=>[x[0],x[2]])),spelling:'Spelling',sentence:'Sentence order','listening-word':'Word listening','listening-letter':'Fidel listening'};for(const k of Object.keys(s))if(/^fidel-group-[0-8]$/.test(k))names[k]='Fidel group '+(Number(k.split('-').pop())+1);const ids=Object.keys(s).filter(k=>names[k]&&s[k]?.attempts);if(!ids.length)node('p','Complete an activity to see your results here.',p);for(const id of ids){const r=s[id];node('p',names[id]+' · '+r.attempts+' attempts · Best '+r.best+'% · '+r.last,p,'la-detail');}button(p,'Clear this device’s learning progress',()=>{if(!window.confirm('Clear Language Academy practice results on this device?'))return;memory={};try{localStorage.removeItem(key);}catch{}open('progress');});}
async function open(mode='home'){const root=document.getElementById(rootId);if(!root)return;const token=++generation;root.replaceChildren();const shell=node('div',null,root,'la-shell la-amharic-shell');academyHeader(shell,mode);const p=node('div',null,shell,'la-academy-content');window.scrollTo(0,0);if(mode==='home'){home(p);return;}if(!window.hibreMembership?.modeAllowed(mode)){window.hibreMembership?.panel(p);return;}try{if(mode==='fidel')await renderFidel(p,token);else if(mode==='words')await renderWords(p,token);else if(mode==='dictionary')await renderAcademyDictionary(p,token);else if(mode==='audio')await renderAudio(p,token);else if(mode==='fsi')await renderFsi(p,token);else if(mode==='numbers')renderNumbers(p);else if(mode==='reading')renderReading(p);else if(mode==='grammar')renderGrammar(p);else if(mode==='games')await renderGames(p,token);else if(mode==='placement')await placement(p,token);else if(mode==='progress')progress(p);else home(p);}catch(e){if(token===generation){p.replaceChildren();node('p','Learning resources unavailable. Connect once to download the offline content.',p);button(p,'Retry',()=>open(mode));}}}
window.openInteractiveAcademy=open;
})();