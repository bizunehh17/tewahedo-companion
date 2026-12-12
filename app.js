// Tewahedo One - app logic
const I18N = {
  en: {
    appName:'HibreOne', appTagline:'Many languages. One heritage.',
    installText:'Install for offline use', installBtn:'Install', today:'Today', loading:'Loading…',
    mon:'Mon', tue:'Tue', wed:'Wed', thu:'Thu', fri:'Fri', sat:'Sat', sun:'Sun',
    bahireTitle:'ባሕረ ሐሳብ · Movable Feasts', ethYear:'Ethiopian Year', calculate:'Calculate',
    bibleTitle:'Bible Lookup', search:'Search',
    bibleNote:'Try “John 3:16” or “Ps 23”. Local Amharic Bible collection.',
    navToday:'Today', navWudase:'Wudase', navFeasts:'Feasts', navBible:'Bible', navChat:'Ask', navKidase:'Kidase',
    commemoration:'Commemoration', matins:'ዘነግህ · Matins', liturgy:'ዘቅዳሴ · Divine Liturgy', vespers:'ዘሠርክ · Vespers',
    noEntry:'No Gitsawe entry found for this date.'
  },
  am: {
    appName:'HibreOne', appTagline:'ብዙ ቋንቋዎች፣ አንድ ቅርስ',
    installText:'ከመስመር ውጭ ለመጠቀም ይጫኑ', installBtn:'ጫን', today:'ዛሬ', loading:'በመጫን ላይ…',
    mon:'ሰኞ', tue:'ማክሰኞ', wed:'ረቡዕ', thu:'ሐሙስ', fri:'አርብ', sat:'ቅዳሜ', sun:'እሁድ',
    bahireTitle:'ባሕረ ሐሳብ · ተንቀሳቃሽ በዓላት', ethYear:'የኢትዮጵያ ዓመት', calculate:'አስላ',
    bibleTitle:'መጽሐፍ ቅዱስ ፍለጋ', search:'ፈልግ',
    bibleNote:'“ዮሐ 3:16” ወይም “መዝ 23” ይሞክሩ።',
    navToday:'ዛሬ', navWudase:'ውዳሴ', navFeasts:'በዓላት', navBible:'መጽሐፍ', navChat:'ጠይቅ', navKidase:'ቅዳሴ',
    commemoration:'መታሰቢያ', matins:'ዘነግህ', liturgy:'ዘቅዳሴ', vespers:'ዘሠርክ',
    noEntry:'ለዚህ ቀን የግጻዌ መረጃ አልተገኘም።'
  }
};
let uiLang = 'en'; try { uiLang = localStorage.getItem('uiLang') || 'en'; } catch (_) {}
function t(k){ return (I18N[uiLang]&&I18N[uiLang][k])||I18N.en[k]||k; }
function applyI18n(){
  document.querySelectorAll('[data-i18n]').forEach(el=>{ el.textContent = t(el.dataset.i18n); });
  document.documentElement.lang = uiLang;
}
document.getElementById('langToggle').onclick = ()=>{
  uiLang = uiLang==='en'?'am':'en';
  try { localStorage.setItem('uiLang', uiLang); } catch (_) {}
  applyI18n(); updateToday();
  if(document.getElementById('panel-feasts').classList.contains('active')) calcFeasts();
};

const ETH_MONTHS_EN=['','Meskerem','Tikimt','Hidar','Tahsas','Tir','Yekatit','Megabit','Miazia','Ginbot','Sene','Hamle','Nehasse','Pagumen'];
const ETH_MONTHS_AM=['','መስከረም','ጥቅምት','ኅዳር','ታኅሣሥ','ጥር','የካቲት','መጋቢት','ሚያዝያ','ግንቦት','ሰኔ','ሐምሌ','ነሐሴ','ጳጉሜን'];
const WEEKDAYS_EN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const WEEKDAYS_AM=['እሁድ','ሰኞ','ማክሰኞ','ረቡዕ','ሐሙስ','አርብ','ቅዳሜ'];

function gregorianToJDN(y,m,d){
  const a=Math.floor((14-m)/12); const yy=y+4800-a; const mm=m+12*a-3;
  return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045;
}
function jdnToEthiopian(jdn){
  const r=(jdn-1723856)%1461; const n=(r%365)+365*Math.floor(r/1460);
  let year=4*Math.floor((jdn-1723856)/1461)+Math.floor(r/365)-Math.floor(r/1460);
  let month=Math.floor(n/30)+1; let day=(n%30)+1;
  if(month>13){ month=13; day=n-360+1; }
  return {year,month,day};
}
function toEth(date){ return jdnToEthiopian(gregorianToJDN(date.getFullYear(), date.getMonth()+1, date.getDate())); }
function ethKey(eth){ return String(eth.day).padStart(2,'0')+'-'+String(eth.month).padStart(2,'0'); }

// Bahire Hasab (practical computus)
function bahireHasab(year){
  const ameteAlem = year + 5500;
  const evangelist = ameteAlem % 4;
  const evangelistNames = ['ዮሐንስ','ማቴዎስ','ማርቆስ','ሉቃስ'];
  const medeb = ameteAlem % 19;
  const w = (medeb === 0) ? 18 : medeb - 1;
  let abekte = (w * 11) % 30;
  let metqi = 30 - abekte;
  if (metqi <= 0) metqi += 30;

  let nMonth, nDay;
  if (metqi >= 15) { nMonth = 5; nDay = metqi - 14; }
  else { nMonth = 6; nDay = metqi + 16; }
  if (nDay > 30) { nDay -= 30; nMonth++; }
  if (nDay < 1) { nDay += 30; nMonth--; }

  function addDays(m, d, days) {
    let month = m, day = d + days;
    while (day > 30) { day -= 30; month++; if (month > 13) month = 1; }
    while (day < 1) { month--; if (month < 1) month = 13; day += 30; }
    return { month, day };
  }
  const nineveh = { month:nMonth, day:nDay };
  return {
    year, evangelist: evangelistNames[evangelist], metqi, abekte, wenber: w,
    feasts: [
      {key:'nineveh', nameEn:'Tsome Nineveh', nameAm:'ጾመ ነነዌ', ...nineveh},
      {key:'abiy', nameEn:'Abiy Tsom (Great Lent)', nameAm:'ዓቢይ ጾም', ...addDays(nMonth,nDay,14)},
      {key:'debreZeit', nameEn:'Debre Zeit', nameAm:'ደብረ ዘይት', ...addDays(nMonth,nDay,41)},
      {key:'hosanna', nameEn:'Hosanna (Palm Sunday)', nameAm:'ሆሣዕና', ...addDays(nMonth,nDay,62)},
      {key:'siklet', nameEn:'Siklet (Good Friday)', nameAm:'ስቅለት', ...addDays(nMonth,nDay,67)},
      {key:'fasika', nameEn:'Fasika / Tinsae (Easter)', nameAm:'ፋሲካ / ትንሣኤ', ...addDays(nMonth,nDay,69)},
      {key:'rikbe', nameEn:'Rikbe Kahnat', nameAm:'ርክበ ካህናት', ...addDays(nMonth,nDay,93)},
      {key:'erget', nameEn:'Erget (Ascension)', nameAm:'ዕርገት', ...addDays(nMonth,nDay,108)},
      {key:'peraqlitos', nameEn:'Peraqlitos (Pentecost)', nameAm:'ጰራቅሊጦስ', ...addDays(nMonth,nDay,118)},
      {key:'hawariat', nameEn:'Tsome Hawariat begins', nameAm:'ጾመ ሐዋርያት', ...addDays(nMonth,nDay,119)}
    ]
  };
}

let gitsaweByDate = {};
let currentDate = new Date();
let currentWudaseDay = new Date().getDay() || 7;
let wudaseTextLang = 'en';
// Weekday labels follow the prayer language independently of the app UI language.
const WUDASE_WEEKDAYS = {
  en: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
  am: ['ሰኞ','ማክሰኞ','ረቡዕ','ሐሙስ','ዓርብ','ቅዳሜ','እሑድ'],
  geez: ['ሰኑይ','ሠሉስ','ረቡዕ','ኃሙስ','ዓርብ','ቀዳሚት','እሑድ'],
  ti: ['ሰኑይ','ሰሉስ','ረቡዕ','ሓሙስ','ዓርቢ','ቀዳም','ሰንበት'],
  om: ['Wiixata','Kibxata','Roobii','Kamisa','Jimaata','Sanbata','Dilbata'],
  so: ['Isniin','Talaado','Arbaco','Khamiis','Jimce','Sabti','Axad'],
  de: ['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag']
};
function updateWudaseWeekdays() {
  const names = WUDASE_WEEKDAYS[wudaseTextLang] || WUDASE_WEEKDAYS.en;
  document.querySelectorAll('#weekdayTabs button[data-day]').forEach(b => {
    const day = Number(b.dataset.day);
    b.classList.toggle('active', day === currentWudaseDay);
    b.setAttribute('aria-pressed', String(day === currentWudaseDay));
    if (day >= 1 && day <= 7) {
      b.textContent = names[day-1];
      b.lang = wudaseTextLang === 'geez' ? 'gez' : wudaseTextLang;
    }
  });
}
const wudaseCache = {};
let deferredPrompt = null;

document.getElementById('bottomNav').addEventListener('click', e => {
  const btn = e.target.closest('button[data-panel]'); if (!btn) return;
  document.querySelectorAll('#bottomNav button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  const panelId = 'panel-' + btn.dataset.panel;
  const panel = document.getElementById(panelId);
  if (panel) panel.classList.add('active');
  if (btn.dataset.panel === 'wudase') { document.querySelectorAll('#weekdayTabs button').forEach(b=>b.classList.toggle('active', +b.dataset.day===currentWudaseDay)); loadWudase(); }
  if (btn.dataset.panel === 'feasts') {
    const y = document.getElementById('ethYearInput');
    if (y) y.value = toEth(new Date()).year;
    calcFeasts();
  }
  if (btn.dataset.panel === 'bible') {
    const q = (document.getElementById('bibleSearchBox') && document.getElementById('bibleSearchBox').value) || '';
    loadBibleIndex().then(function () { renderBibleBooks(q); });
  }
  // Kidase navigation is handled by kidase-reader.js.
  if (btn.dataset.panel === 'quiz') renderQuizMenu();
});

document.getElementById('prevDay').onclick = () => { currentDate.setDate(currentDate.getDate()-1); updateToday(); };
document.getElementById('nextDay').onclick = () => { currentDate.setDate(currentDate.getDate()+1); updateToday(); };
document.getElementById('todayBtn').onclick = () => { currentDate = new Date(); updateToday(); };
document.getElementById('gregPicker').onchange = e => {
  if (e.target.value) { currentDate = new Date(e.target.value + 'T12:00:00'); updateToday(); }
};

async function loadGitsawe() {
  const el = document.getElementById('gitsaweContent');
  try {
    let res = await fetch('./content/gitsawe/daily-gitsawe.json');
    if (!res.ok) res = await fetch('https://raw.githubusercontent.com/EOTCOpenSource/store/main/lectionary/gitsawe/daily-gitsawe.json');
    if (!res.ok) throw new Error('Failed to load');
    const data = await res.json();
    if (Array.isArray(data)) data.forEach(d => { if (d.date) gitsaweByDate[d.date] = d; });
    else gitsaweByDate = data;
    updateToday();
  } catch (err) {
    el.innerHTML = `<div class="error">${t('noEntry')}<br><small>${err.message}</small></div>`;
  }
}

function updateToday() {
  const eth = toEth(currentDate);
  const wd = currentDate.getDay();
  const months = uiLang === 'am' ? ETH_MONTHS_AM : ETH_MONTHS_EN;
  const weekdays = uiLang === 'am' ? WEEKDAYS_AM : WEEKDAYS_EN;
  document.getElementById('ethDateDisplay').innerHTML =
    `${months[eth.month]} ${eth.day}, ${eth.year} <span class="geez">${ETH_MONTHS_AM[eth.month]} ${eth.day}፣ ${eth.year}</span>`;
  document.getElementById('gregDateDisplay').textContent =
    `${weekdays[wd]} · ${currentDate.toLocaleDateString(uiLang==='am'?'am-ET':'en-US',{year:'numeric',month:'long',day:'numeric'})}`;
  const yyyy=currentDate.getFullYear(), mm=String(currentDate.getMonth()+1).padStart(2,'0'), dd=String(currentDate.getDate()).padStart(2,'0');
  document.getElementById('gregPicker').value = `${yyyy}-${mm}-${dd}`;
  renderGitsawe(ethKey(eth), eth);
}

function renderGitsawe(key, eth) {
  const el = document.getElementById('gitsaweContent');
  const day = gitsaweByDate[key];
  if (!day) { el.innerHTML = `<div class="error">${t('noEntry')} (${key})</div>`; return; }
  let html = `<div class="title-block"><div style="font-size:0.8rem;color:var(--muted)">${t('commemoration')}</div><div class="geez">${esc(day.title||'—')}</div></div>`;
  const services = [
    {key:'negh', label:t('matins')},
    {key:'kidassie', label:t('liturgy')},
    {key:'serk', label:t('vespers')}
  ];
  services.forEach((svc,i) => {
    const data = day[svc.key]; if (!data) return;
    html += `<div class="service-card ${i===1?'open':''}">
      <div class="service-header" onclick="this.parentElement.classList.toggle('open')">
        <h3>${svc.label}</h3><span class="tag">${svc.key}</span>
      </div><div class="service-body">${renderService(data)}</div></div>`;
  });
  el.innerHTML = html;
}

function renderService(svc) {
  let html = '';
  const sections = [
    {key:'msbak',label:'Misbak (ምስባክ)'},
    {key:'gospel',label:'Gospel',alt:'wengel'},
    {key:'pauline',label:'Pauline',alt:'firstDeacon'},
    {key:'catholic',label:'Catholic Epistle',alt:'secondDeacon'},
    {key:'acts',label:'Acts',alt:'secondKahn'},
    {key:'anaphora',label:'Anaphora'}
  ];
  sections.forEach(sec => {
    let items = svc[sec.key] || (sec.alt ? svc[sec.alt] : null);
    if (!items) return;
    if (typeof items === 'string') {
      html += `<div class="reading-block"><div class="reading-label">${sec.label}</div><div class="reading-text geez">${esc(items)}</div></div>`;
      return;
    }
    if (!Array.isArray(items)) items = [items];
    items.forEach((item,i) => {
      const label = items.length>1 ? `${sec.label} (${i+1})` : sec.label;
      let text='', citation='';
      if (item.text) text = typeof item.text === 'string' ? item.text : (uiLang==='am' ? item.text.amharic || item.text.geez || item.text.english : item.text.english || item.text.geez || item.text.amharic) || '';
      else if (typeof item === 'string') text = item;
      if (item.verse) citation = [item.verse.bookTitle, item.verse.citation || item.verse.chapter].filter(Boolean).join(' ');
      else if (item.citation) citation = item.citation;
      if (text || citation) {
        html += `<div class="reading-block"><div class="reading-label">${label}</div>
          ${text?`<div class="reading-text geez">${esc(text)}</div>`:''}
          ${citation?`<div class="citation">${esc(citation)}</div>`:''}</div>`;
      }
    });
  });
  return html || '<p style="color:var(--muted)">—</p>';
}

document.getElementById('weekdayTabs').addEventListener('click', e => {
  const b = e.target.closest('button[data-day]'); if (!b) return;
  document.querySelectorAll('#weekdayTabs button').forEach(x=>x.classList.remove('active'));
  b.classList.add('active'); currentWudaseDay = +b.dataset.day; if(currentWudaseDay>=8&&wudaseTextLang==='en'){wudaseTextLang='geez';document.querySelectorAll('#wudaseLang button').forEach(x=>x.classList.toggle('active',x.dataset.lang==='geez'));} loadWudase();
});
document.getElementById('wudaseLang').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#wudaseLang button').forEach(x=>x.classList.remove('active'));
  b.classList.add('active'); wudaseTextLang = b.dataset.lang; loadWudase();
});
const DAY_FILES = {1:'01-monday',2:'02-tuesday',3:'03-wednesday',4:'04-thursday',5:'05-friday',6:'06-saturday',7:'07-sunday',8:'08-yiwedswea',9:'09-anqetse-birhan'};

async function loadWudase() {
  updateWudaseWeekdays();
  const el = document.getElementById('wudaseContent');
  const key = `${wudaseTextLang}-${DAY_FILES[currentWudaseDay]}`;
  if(['ti','om','so','de'].includes(wudaseTextLang)){const lang=wudaseTextLang,day=DAY_FILES[currentWudaseDay];el.textContent='Loading draft translation…';try{const res=await fetch('./content/prayers/wudase-draft-translations.json');if(!res.ok)throw Error();const pack=await res.json();if(key!==`${wudaseTextLang}-${DAY_FILES[currentWudaseDay]}`)return;const reading=pack.languages?.[lang]?.[day];if(reading)renderWudase({...reading,notice:[pack.notice,reading.notice].filter(Boolean).join(' '),source:pack.source});else el.textContent='Draft translation for this day is not yet available. Available days: '+Object.keys(pack.languages?.[lang]||{}).map(k=>WUDASE_WEEKDAYS[lang]?.[Number(k.slice(0,2))-1]||k).join(', ')+'.';}catch{if(key===`${wudaseTextLang}-${DAY_FILES[currentWudaseDay]}`)el.textContent='Draft translation unavailable.';}return;}
  if(currentWudaseDay>=8&&wudaseTextLang==='en'){el.innerHTML='<p>English translation is not available in this source. Select ግዕዝ or አማርኛ.</p>';return;}
  if (wudaseCache[key]) { renderWudase(wudaseCache[key]); return; }
  el.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
  try {
    const url = `https://raw.githubusercontent.com/EOTCOpenSource/store/main/prayers/wudasie-maryam/${wudaseTextLang}/${DAY_FILES[currentWudaseDay]}.json`;
    const res = await fetch(currentWudaseDay>=8 ? './content/prayers/'+DAY_FILES[currentWudaseDay]+'-'+wudaseTextLang+'.json' : wudaseTextLang === 'en' ? './content/prayers/wudase-week-en.json' : './content/prayers/wudase-week-am-geez.json');
    if (!res.ok) throw new Error('Not found');
    const raw = await res.json();
    const data = currentWudaseDay < 8 && raw.languages ? {...raw.languages[wudaseTextLang]?.[DAY_FILES[currentWudaseDay]], source:raw.source, notice:raw.license} : wudaseTextLang === 'en' && raw.days ? {...raw.days[DAY_FILES[currentWudaseDay]], source:raw.source, notice:raw.notice} : raw;
    if(!data.content)throw new Error('Prayer unavailable');
    wudaseCache[key] = data;
    if (key === `${wudaseTextLang}-${DAY_FILES[currentWudaseDay]}`) renderWudase(data);
  } catch(err) {
    if(key===`${wudaseTextLang}-${DAY_FILES[currentWudaseDay]}`)el.textContent='Could not load this prayer.';
  }
}
function renderWudase(data) {
  const el = document.getElementById('wudaseContent');
  let html = '<div class="prayer-content">';
  if (data.title) html += `<h3 style="color:var(--accent);margin-bottom:1rem;font-size:1rem;">${esc(data.title)}</h3>`;
  if(data.totalSections&&data.availableSections<data.totalSections)html+='<p class="citation">Source contains '+data.availableSections+' of '+data.totalSections+' sections in this language; missing passages are not supplied.</p>';
  const content = data.content || data;
  if (typeof content === 'object') {
    Object.keys(content).sort((a,b)=>+a-+b).forEach(k => {
      if (typeof content[k] === 'string')
        html += `<div class="verse"><span class="verse-num">${k}.</span>${esc(content[k])}</div>`;
    });
  }
  if(data.notice)html+='<p class="citation">'+esc(data.notice)+'</p>';
  if(data.source)html+='<p class="citation">Source: <a href="'+esc(data.source)+'" target="_blank" rel="noopener noreferrer">Widase Mariam Data</a> · Source transcription; review pending.</p>';
  html += '</div>';
  el.innerHTML = html;
}

document.getElementById('calcFeasts').onclick = calcFeasts;
function calcFeasts() {
  const year = parseInt(document.getElementById('ethYearInput').value,10) || toEth(new Date()).year;
  const result = bahireHasab(year);
  const el = document.getElementById('feastResults');
  let html = `<div style="margin-bottom:0.75rem;font-size:0.85rem;color:var(--muted);">
    ${uiLang==='am'?'ወንጌላዊ':'Evangelist'}: <strong style="color:var(--accent)">${result.evangelist}</strong>
    · Metqi: ${result.metqi} · Abekte: ${result.abekte}</div>`;
  result.feasts.forEach(f => {
    const name = uiLang==='am' ? f.nameAm : f.nameEn;
    const mName = (uiLang==='am'?ETH_MONTHS_AM:ETH_MONTHS_EN)[f.month];
    html += `<div class="feast-item"><span>${name}</span><span class="date">${mName} ${f.day}</span></div>`;
  });
  el.innerHTML = html;
}

if ('serviceWorker' in navigator) {
  let refreshing=false; const hadController=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController&&!refreshing){refreshing=true;location.reload();}});
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
}
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferredPrompt = e;
  document.getElementById('installBanner').style.display = 'flex';
});
document.getElementById('installBtn').onclick = async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt(); await deferredPrompt.userChoice;
  deferredPrompt = null;
  document.getElementById('installBanner').style.display = 'none';
};

function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

applyI18n();
loadGitsawe();



/* ========== FULL BIBLE READER (offline) ========== */
let bibleBooks = [];
let bibleEdition = 'am2000';
let bibleGeneration = 0;
let bibleState = { view: 'books', book: null, chapter: 1, data: null, file: null };

async function loadBibleIndex() {
  if (bibleBooks.length) return bibleBooks;
  const view = document.getElementById('bibleView');
  if (view) {
    view.innerHTML = '<div class="loading"><div class="spinner"></div><span>Loading books… መጻሕፍት በመጫን ላይ…</span></div>';
  }
  try {
    const edition=bibleEdition, generation=bibleGeneration;
    const res = await fetch(edition==='am2000'?'./content/bible/all_books.json':'./content/bible/editions/'+edition+'/index.json');
    if (!res.ok) throw new Error('HTTP ' + res.status + ' – is content/bible uploaded?');
    const loaded = await res.json();
    if(generation!==bibleGeneration)return bibleBooks;
    bibleBooks = loaded;
    if (!Array.isArray(bibleBooks) || !bibleBooks.length) throw new Error('Empty book list');
  } catch (e) {
    console.error('Bible index load failed', e);
    bibleBooks = [];
    if (view) {
      view.innerHTML = '<div style="padding:1rem;color:#e74c3c;">'
        + '<p><strong>Could not load Bible index.</strong></p>'
        + '<p style="color:var(--muted);font-size:0.9rem;">Expected file: content/bible/all_books.json</p>'
        + '<p style="color:var(--muted);font-size:0.8rem;">' + esc(String(e.message || e)) + '</p>'
        + '<button type="button" id="bibleRetryBtn" style="margin-top:0.75rem;background:var(--accent);color:#0f1419;border:none;padding:0.5rem 1rem;border-radius:8px;cursor:pointer;">Retry</button>'
        + '</div>';
      const retry = document.getElementById('bibleRetryBtn');
      if (retry) {
        retry.onclick = function () {
          bibleBooks = [];
          loadBibleIndex().then(function () { renderBibleBooks(); });
        };
      }
    }
  }
  return bibleBooks;
}

async function loadBibleBook(file) {
  const name = String(file || '').split('/').pop();
  try {
    const relative=String(file||'');
    const local=relative.match(/^editions\/(?:geez|greekOriginal|hebrewOriginal)\/[A-Za-z0-9_]+\.json$/)?relative:'books/'+encodeURIComponent(name);
    const res = await fetch('./content/bible/' + local);
    if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + name);
    return await res.json();
  } catch (e) {
    console.error('Book load failed', file, e);
    return null;
  }
}

function renderBibleBooks(filter) {
  filter = filter || '';
  const view = document.getElementById('bibleView');
  const back = document.getElementById('bibleBack');
  if (!view) return;
  if (back) back.style.display = 'none';
  bibleState.view = 'books';

  // Never silent-return when empty — load then render
  if (!bibleBooks.length) {
    view.innerHTML = '<div class="loading"><div class="spinner"></div><span>Loading books…</span></div>';
    loadBibleIndex().then(function () { renderBibleBooks(filter); });
    return;
  }

  const q = filter.trim().toLowerCase();
  let list = bibleBooks;
  if (q) {
    list = bibleBooks.filter(function (b) {
      return (b.name || '').toLowerCase().indexOf(q) >= 0
        || (b.amharic_name || '').indexOf(filter) >= 0
        || (b.usfm || '').toLowerCase().indexOf(q) >= 0
        || (b.id || '').toLowerCase().indexOf(q) >= 0;
    });
  }

  const ot = list.filter(function (b) { return b.testament === 'old'; });
  const nt = list.filter(function (b) { return b.testament === 'new'; });
  const other = list.filter(function (b) { return b.testament !== 'old' && b.testament !== 'new'; });

  function bookBtn(b) {
    return '<button type="button" class="bible-book-btn" data-id="' + esc(b.id) + '" data-file="' + esc(b.file) + '" style="text-align:left;background:var(--surface2);border:1px solid var(--border);color:var(--text);padding:0.55rem 0.7rem;border-radius:8px;cursor:pointer;font-size:0.85rem;">'
      + '<span class="geez">' + esc(b.amharic_name || b.name) + '</span><br>'
      + '<span style="font-size:0.72rem;color:var(--muted);">' + esc(b.name) + '</span></button>';
  }

  let html = '';
  if (ot.length) {
    html += '<div style="font-size:0.75rem;color:var(--muted);margin:0.5rem 0 0.35rem;font-weight:600;">OLD TESTAMENT · ዘአተ ብሉይ</div>';
    html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0.4rem;">' + ot.map(bookBtn).join('') + '</div>';
  }
  if (nt.length) {
    html += '<div style="font-size:0.75rem;color:var(--muted);margin:1rem 0 0.35rem;font-weight:600;">NEW TESTAMENT · ዘአተ ሐዲስ</div>';
    html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0.4rem;">' + nt.map(bookBtn).join('') + '</div>';
  }
  if (other.length) {
    html += '<div style="font-size:0.75rem;color:var(--muted);margin:1rem 0 0.35rem;font-weight:600;">DEUTEROCANONICAL · ተጨማሪ</div>';
    html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0.4rem;">' + other.map(bookBtn).join('') + '</div>';
  }
  if (!html) html = '<p style="color:var(--muted);">No books found.</p>';

  view.innerHTML = html;
  view.querySelectorAll('.bible-book-btn').forEach(function (btn) {
    btn.onclick = function () { openBibleBook(btn.dataset.id, btn.dataset.file); };
  });
}

async function openBibleBook(id, file) {
  const view = document.getElementById('bibleView');
  const back = document.getElementById('bibleBack');
  if (!view) return;
  view.innerHTML = '<div class="loading"><div class="spinner"></div><span>Loading…</span></div>';
  const generation=bibleGeneration;
  const data = await loadBibleBook(file);
  if(generation!==bibleGeneration)return;
  if (!data) {
    view.innerHTML = '<p style="color:#e74c3c;">Could not load this book. File may be missing on the server.</p>'
      + '<button type="button" onclick="renderBibleBooks()" style="margin-top:0.5rem;background:var(--surface2);border:1px solid var(--border);color:var(--text);padding:0.5rem 1rem;border-radius:8px;cursor:pointer;">← Back to books</button>';
    return;
  }
  bibleState = { view: 'chapters', book: id, file: file, data: data, chapter: 1 };
  if (back) back.style.display = 'inline-block';
  const meta = bibleBooks.find(function (b) { return b.id === id; }) || {};
  const chapters = data.chapters || [];
  let html = '<div style="margin-bottom:0.75rem;">'
    + '<div class="geez" style="font-size:1.15rem;font-weight:700;color:var(--accent);">' + esc(meta.amharic_name || data.book || id) + '</div>'
    + '<div style="font-size:0.85rem;color:var(--muted);">' + esc(meta.name || data.book || '') + ' · ' + chapters.length + ' chapters</div></div>';
  html += '<div style="display:flex;flex-wrap:wrap;gap:0.35rem;">';
  chapters.forEach(function (ch, i) {
    const num = ch.chapter || (i + 1);
    html += '<button type="button" class="ch-btn" data-ch="' + num + '" style="width:42px;height:42px;background:var(--surface2);border:1px solid var(--border);color:var(--text);border-radius:8px;cursor:pointer;font-weight:600;">' + num + '</button>';
  });
  html += '</div>';
  view.innerHTML = html;
  view.querySelectorAll('.ch-btn').forEach(function (btn) {
    btn.onclick = function () { openBibleChapter(parseInt(btn.dataset.ch, 10)); };
  });
}

function openBibleChapter(chNum) {
  const data = bibleState.data;
  const book = bibleState.book;
  if (!data) return;
  const view = document.getElementById('bibleView');
  const back = document.getElementById('bibleBack');
  if (back) back.style.display = 'inline-block';
  bibleState.view = 'verses';
  bibleState.chapter = chNum;
  const ch = (data.chapters || []).find(function (c) { return (c.chapter || 0) == chNum; }) || data.chapters[chNum - 1];
  if (!ch) {
    view.innerHTML = '<p>Chapter not found.</p>';
    return;
  }
  const meta = bibleBooks.find(function (b) { return b.id === book; }) || {};
  const verses = ch.verses || {};
  const keys = Object.keys(verses).sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); });
  let html = '<div style="margin-bottom:0.75rem;">'
    + '<div class="geez" style="font-size:1.05rem;font-weight:700;color:var(--accent);">' + esc(meta.amharic_name || book) + ' ' + chNum + '</div></div>';
  keys.forEach(function (v) {
    html += '<div style="margin-bottom:0.85rem;line-height:1.75;">'
      + '<span style="color:var(--accent);font-weight:700;font-size:0.8rem;margin-right:0.35rem;">' + v + '</span>'
      + '<span class="geez" '+(bibleEdition==='hebrewOriginal'?'dir="rtl" lang="he" ':'')+'style="font-size:1.05rem;">' + esc(verses[v]) + '</span></div>';
  });
  const maxCh = (data.chapters || []).length;
  html += '<div style="display:flex;gap:0.5rem;margin-top:1.25rem;">'
    + '<button type="button" id="prevCh" ' + (chNum <= 1 ? 'disabled' : '') + ' style="flex:1;padding:0.6rem;background:var(--surface2);border:1px solid var(--border);color:var(--text);border-radius:8px;cursor:pointer;">← Prev</button>'
    + '<button type="button" id="nextCh" ' + (chNum >= maxCh ? 'disabled' : '') + ' style="flex:1;padding:0.6rem;background:var(--surface2);border:1px solid var(--border);color:var(--text);border-radius:8px;cursor:pointer;">Next →</button></div>';
  view.innerHTML = html;
  const prev = document.getElementById('prevCh');
  const next = document.getElementById('nextCh');
  if (prev) prev.onclick = function () { openBibleChapter(chNum - 1); };
  if (next) next.onclick = function () { openBibleChapter(chNum + 1); };
}

function initBible() {
  const back = document.getElementById('bibleBack');
  const search = document.getElementById('bibleSearchBox');
  if (back) {
    back.onclick = function () {
      if (bibleState.view === 'verses') openBibleBook(bibleState.book, bibleState.file);
      else renderBibleBooks(search ? search.value : '');
    };
  }
  if (search) {
    search.addEventListener('input', function () {
      if (bibleState.view === 'books') renderBibleBooks(search.value);
    });
    search.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      const q = search.value.trim();
      const m = q.match(/^(.+?)\s+(\d+)(?::(\d+))?$/);
      if (!m) return;
      const name = m[1].toLowerCase();
      const book = bibleBooks.find(function (b) {
        return (b.name || '').toLowerCase() === name
          || (b.name || '').toLowerCase().indexOf(name) === 0
          || (b.amharic_name || '') === m[1]
          || (b.usfm || '').toLowerCase() === name;
      });
      if (book) {
        openBibleBook(book.id, book.file).then(function () {
          openBibleChapter(parseInt(m[2], 10));
        });
      }
    });
  }
  const edition=document.getElementById('bibleEdition'), note=document.getElementById('bibleEditionNote');
  if(edition)edition.addEventListener('change',async()=>{bibleEdition=['geez','greekOriginal','hebrewOriginal'].includes(edition.value)?edition.value:'am2000';bibleGeneration++;const generation=bibleGeneration;bibleBooks=[];bibleState={view:'books',book:null,chapter:1,data:null,file:null};if(search)search.value='';if(note)note.textContent=bibleEdition==='geez'?'Historical Geʽez source: EOTCOpenSource/bible-dataset (Dillmann edition as identified upstream). All 59 books available in the upstream Geʽez dataset are included; this is not the full Ethiopian Orthodox canon.':bibleEdition==='greekOriginal'?'Historical Greek New Testament (27 books); source: EOTCOpenSource/bible-dataset.':bibleEdition==='hebrewOriginal'?'Biblical Hebrew Old Testament (39 books); source: EOTCOpenSource/bible-dataset.':'Existing Amharic collection.';await loadBibleIndex();if(generation===bibleGeneration&&bibleBooks.length)renderBibleBooks();});
  // Preload index so first open is fast
  loadBibleIndex().then(function () {
    const view = document.getElementById('bibleView');
    if (view && !view.innerHTML.trim()) renderBibleBooks();
  });
}

// Expose for architecture.js routing
window.loadBibleIndex = loadBibleIndex;
window.renderBibleBooks = renderBibleBooks;
window.openBibleBook = openBibleBook;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBible);
} else {
  initBible();
}

/* ========== KIDASE ========== */
let kidaseData = null;

async function loadKidase() {
  if (kidaseData) return kidaseData;
  try {
    const res = await fetch('./content/kidase/kidase-data.json');
    if (!res.ok) throw Error('HTTP '+res.status);
    const data=await res.json(); if(!Array.isArray(data.anaphoras)||!data.anaphoras.length) throw Error('Missing anaphoras');
    kidaseData=data;
  } catch(e) { console.error(e); throw e; }
  return kidaseData;
}

function renderKidase() {
  const listEl = document.getElementById('kidaseList');
  const todayEl = document.getElementById('todayKidase');
  if (!listEl) return;
  listEl.textContent=t('loading');
  loadKidase().then(data => {
    const anas = data.anaphoras || [];
    // Today's appointed from gitsawe if available
    let todayText = '<div style="font-size:0.8rem;color:var(--muted);margin-bottom:0.35rem;">Today\'s appointed Anaphora</div>';
    try {
      const currentDayData = gitsaweByDate[ethKey(toEth(new Date()))];
      if (currentDayData?.kidassie?.anaphora?.length) {
        const a = currentDayData.kidassie.anaphora;
        const name = a.map(x=>typeof x==='string'?x:(x.text?.geez || x.text?.amharic || x.text?.english || '')).filter(Boolean).join(' · ');
        todayText += `<div class="geez" style="font-size:1.1rem;font-weight:700;color:var(--accent);">${esc(String(name))}</div>`;
      } else {
        todayText += '<div style="color:var(--muted);">Open the Today tab first to see today’s appointed Kidase from Gitsawe.</div>';
      }
    } catch (_) {
      todayText += '<div style="color:var(--muted);">See Today tab for the appointed Anaphora of the day.</div>';
    }
    if (todayEl) todayEl.innerHTML = todayText;

    listEl.innerHTML = '<p style="color:var(--muted)">'+anas.length+' Anaphoras · ቅዳሴያት</p>'+anas.map((a, i) => `
      <div class="service-card" style="margin-bottom:0.65rem;">
        <div class="service-header" onclick="this.parentElement.classList.toggle('open')">
          <h3 class="geez" style="font-size:0.95rem;">${esc(a.name_geez)} <span style="color:var(--muted);font-weight:400;font-size:0.8rem;">· ${esc(a.name_en)}</span></h3>
          <span class="tag">${i + 1}</span>
        </div>
        <div class="service-body">
          <div style="margin-bottom:0.5rem;"><strong>አማርኛ:</strong> <span class="geez">${esc(a.name_am)}</span></div>
          <div style="margin-bottom:0.5rem;color:var(--muted);font-size:0.9rem;">${esc(a.description_en)}</div>
          <div class="geez" style="font-size:0.95rem;color:var(--text);">${esc(a.description_am)}</div>
        </div>
      </div>
    `).join('');
  }).catch(e=>showLoadError(listEl,e,renderKidase));
}

/* ========== BIBLE QUIZ ========== */
let quizData = null;
let quizState = { quizId: null, index: 0, score: 0, answered: false };

let quizLoadPromise=null;
async function loadQuizData(){
 if(quizData)return quizData;
 if(quizLoadPromise)return quizLoadPromise;
 quizLoadPromise=(async()=>{
 const errors=[],groups=[],groupIds=new Set(),questionIds=new Set(),questionTexts=new Set();
 const norm=s=>s.normalize('NFC').replace(/\s+/g,' ').trim();
 let referenceCount=0,failedBooks=[];
 try{
 const response=await fetch('./content/quizzes/reference-quizzes.json');
 if(!response.ok)throw Error('HTTP '+response.status);
 const pack=await response.json();
 if(pack.schemaVersion!==1||!Array.isArray(pack.quizzes))throw Error('Invalid reference pack');
 for(const g of pack.quizzes){
 if(typeof g.id!=='string'||!g.id.startsWith('ref-')||groupIds.has(g.id)||!Array.isArray(g.questions))continue;
 const qs=g.questions.filter(q=>{
 if(q.type!=='reference-study'||typeof q.id!=='string'||typeof q.q_am!=='string'||!q.q_am.trim()||typeof q.sourceAnswer!=='string'||!q.sourceAnswer.trim()||typeof q.sourceAuthor!=='string'||!Number.isInteger(q.sourcePage))return false;
 const key=norm(q.q_am);if(questionIds.has(q.id)||questionTexts.has(key))return false;
 questionIds.add(q.id);questionTexts.add(key);return true;});
 if(qs.length){groupIds.add(g.id);groups.push({...g,questions:qs});referenceCount+=qs.length;}
 }
 }catch(e){errors.push('Reference quizzes: '+e.message);}
 try{
 const res=await fetch('./content/quizzes/open-bible-quizzes.json');
 if(!res.ok)throw Error('HTTP '+res.status);
 const pack=await res.json();
 if(pack.schemaVersion!==1||!Array.isArray(pack.quizzes))throw Error('Invalid open Bible pack');
 for(const g of pack.quizzes){
 if(typeof g.id!=='string'||groupIds.has(g.id)||!Array.isArray(g.questions))continue;
 const qs=g.questions.filter(q=>typeof q.q_en==='string'&&q.q_en.trim()&&Array.isArray(q.options_en)&&q.options_en.length>=2&&q.options_en.every(o=>typeof o==='string'&&o.trim())&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options_en.length&&typeof q.reference==='string'&&!questionIds.has(q.id)&&questionIds.add(q.id));
 if(qs.length){groupIds.add(g.id);groups.push({...g,questions:qs});}
 }
 }catch(e){errors.push('Open Bible quizzes: '+e.message);}
 try{
 const res=await fetch('./content/quizzes/sacrament-course.json');if(!res.ok)throw Error('HTTP '+res.status);
 const pack=await res.json();if(pack.schemaVersion!==1||!Array.isArray(pack.quizzes))throw Error('Invalid course pack');
 for(const g of pack.quizzes){if(typeof g.id!=='string'||groupIds.has(g.id)||!Array.isArray(g.questions))continue;
 const qs=g.questions.filter(q=>typeof q.id==='string'&&typeof q.q_en==='string'&&q.q_en.trim()&&Array.isArray(q.options_en)&&q.options_en.length>=2&&q.options_en.every(o=>typeof o==='string'&&o.trim())&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options_en.length&&typeof q.reference==='string'&&!questionIds.has(q.id)&&questionIds.add(q.id));
 if(qs.length){groupIds.add(g.id);groups.push({...g,questions:qs});}}
 }catch(e){errors.push('Sacrament course: '+e.message);}
 try{
 const res=await fetch('./content/quizzes/pillars-course.json');if(!res.ok)throw Error('HTTP '+res.status);
 const pack=await res.json();if(pack.schemaVersion!==1||!Array.isArray(pack.quizzes))throw Error('Invalid pillars pack');
 for(const g of pack.quizzes){if(typeof g.id!=='string'||groupIds.has(g.id)||!Array.isArray(g.questions))continue;
 const qs=g.questions.filter(q=>typeof q.id==='string'&&typeof q.q_en==='string'&&q.q_en.trim()&&Array.isArray(q.options_en)&&q.options_en.length>=2&&q.options_en.every(o=>typeof o==='string'&&o.trim())&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options_en.length&&typeof q.reference==='string'&&!questionIds.has(q.id)&&questionIds.add(q.id));
 if(qs.length){groupIds.add(g.id);groups.push({...g,questions:qs});}}
 }catch(e){errors.push('Five Pillars course: '+e.message);}
 // Reference questions are available independently of Bible expansion.
 let original=[];
 try{const res=await fetch('./content/quizzes/quiz-data.json');if(!res.ok)throw Error('HTTP '+res.status);const data=await res.json();if(!Array.isArray(data.quizzes))throw Error('Missing quizzes');original=data.quizzes;}catch(e){errors.push('Standard quizzes: '+e.message);}
 let expanded=original;
 try{const bank=await window.buildExpandedQuizBank(original,(done,total)=>{const menu=document.getElementById('quizMenu');if(menu&&menu.dataset.loading==='true')menu.textContent='Preparing Bible questions: '+done+' / '+total+' books';});expanded=bank.quizzes||original;failedBooks=bank.failedBooks||[];}catch(e){errors.push('Bible expansion: '+e.message);}
 for(const g of expanded)if(!groupIds.has(g.id)&&Array.isArray(g.questions)&&g.questions.length){groupIds.add(g.id);groups.push(g);}
 if(!groups.length)throw Error(errors.join('; ')||'No quiz questions');
 quizData={quizzes:groups,referenceCount,failedBooks,errors};return quizData;
 })();
 try{return await quizLoadPromise;}finally{quizLoadPromise=null;}
}
let quizCategory='comprehension',quizMenuGeneration=0;
let gameMode='practice',gameLength=10,gameTimer=null,gameGeneration=0;
function stopGameTimer(){clearInterval(gameTimer);gameTimer=null;}
function gameStats(){try{return JSON.parse(localStorage.getItem('tewahedo.quiz.stats.v1')||'{}')||{};}catch{return {};}}
function gameSave(){if(quizState.saved)return;quizState.saved=true;const stats=gameStats();stats.sessions=(Number(stats.sessions)||0)+1;stats.correct=(Number(stats.correct)||0)+quizState.score;stats.attempted=(Number(stats.attempted)||0)+quizState.quiz.questions.length;stats.bestStreak=Math.max(Number(stats.bestStreak)||0,quizState.bestStreak||0);try{localStorage.setItem('tewahedo.quiz.stats.v1',JSON.stringify(stats));}catch{}}
function gameShuffle(items){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function gameQuestion(q){if(q.type==='reference-study')return q;const options=q.options_am||q.options_en;if(!Array.isArray(options)||!Number.isInteger(q.answer)||q.answer<0||q.answer>=options.length)return null;const order=gameShuffle(options.map((_,i)=>i));return {...q,options_am:q.options_am?order.map(i=>q.options_am[i]):undefined,options_en:q.options_en?order.map(i=>q.options_en[i]):undefined,answer:order.indexOf(q.answer)};}
function launchGame(quiz,questions,mode){stopGameTimer();++gameGeneration;const prepared=questions.map(gameQuestion).filter(Boolean);if(!prepared.length)return;quizState={quizId:quiz.id,quiz:{...quiz,questions:prepared},index:0,score:0,answered:false,mode,streak:0,bestStreak:0,points:0,missed:[],saved:false};document.getElementById('quizMenu').style.display='none';document.getElementById('quizPlay').style.display='block';showQuizQuestion();}
function gameRecord(correct,q){if(correct){quizState.score++;quizState.streak=(quizState.streak||0)+1;quizState.bestStreak=Math.max(quizState.bestStreak||0,quizState.streak);quizState.points=(quizState.points||0)+100+Math.min(quizState.streak-1,5)*20;}else{quizState.streak=0;(quizState.missed||(quizState.missed=[])).push(q);}}

function renderQuizMenu(){
 const menu=document.getElementById('quizMenu'),play=document.getElementById('quizPlay');if(!menu||!play)return;
 stopGameTimer();++gameGeneration;const ticket=++quizMenuGeneration;play.style.display='none';menu.style.display='block';menu.dataset.loading='true';menu.textContent=t('loading');
 loadQuizData().then(data=>{
 if(ticket!==quizMenuGeneration)return;menu.dataset.loading='false';menu.replaceChildren();
 const add=(tag,txt,parent=menu)=>{const el=document.createElement(tag);if(txt!=null)el.textContent=txt;parent.append(el);return el;};
 const quizzes=[...data.quizzes,...(window.referenceQuizGroups||[]).filter(g=>!data.quizzes.some(x=>x.id===g.id))];
 const refs=quizzes.filter(g=>g.id.startsWith('ref-')),standard=quizzes.filter(g=>!g.id.startsWith('ref-')&&!g.id.startsWith('open-')),comprehension=quizzes.filter(g=>g.id.startsWith('open-')),course=quizzes.filter(g=>g.id.startsWith('course-sacraments-')),pillars=quizzes.filter(g=>g.id.startsWith('course-pillars-'));
 add('p',quizzes.reduce((n,g)=>n+g.questions.length,0)+' total questions · '+refs.reduce((n,g)=>n+g.questions.length,0)+' reference-book questions');
 if(data.errors.length)add('p','Some content could not load: '+data.errors.join('; '));
 const tabs=add('div',null);tabs.className='tabs';
 for(const [id,label] of [['comprehension','Bible comprehension · የመጽሐፍ ቅዱስ ጥያቄዎች'],['course','Sacraments course · ሰባቱ ምሥጢራት'],['pillars','Five Pillars · አምስቱ አዕማደ ምሥጢራት'],['references','Reference books · የማጣቀሻ መጻሕፍት'],['standard','Bible & doctrine · መጽሐፍ ቅዱስ'],['all','All topics · ሁሉም']]){
 const btn=add('button',label,tabs);btn.type='button';btn.classList.toggle('active',quizCategory===id);btn.setAttribute('aria-pressed',String(quizCategory===id));btn.onclick=()=>{quizCategory=id;renderQuizMenu();};
 }
 const hero=add('section',null);hero.className='quiz-game-hero';add('h3','Choose your challenge · የጥያቄ ጨዋታ',hero);const stats=gameStats();add('p','Completed: '+(stats.sessions||0)+' · Best streak: '+(stats.bestStreak||0),hero);const modes=add('div',null,hero);modes.className='quiz-mode-grid';for(const [id,title,desc] of [['practice','🌱 Learn','No timer · learn at your pace'],['challenge','⚡ Challenge','30 seconds per multiple-choice question'],['family','🤝 Family','Discuss together · no timer']]){const b=add('button',null,modes);b.type='button';b.className='quiz-mode';b.setAttribute('aria-pressed',String(gameMode===id));add('strong',title,b);add('small',desc,b);b.onclick=()=>{gameMode=id;for(const x of modes.children)x.setAttribute('aria-pressed',String(x===b));};}
 const quick=add('button','▶ Quick mixed quiz · ፈጣን ጥያቄ',hero);quick.type='button';quick.className='quiz-quick';quick.onclick=()=>{const pool=quizzes.flatMap(g=>g.questions).filter(q=>q.type!=='reference-study'&&Array.isArray(q.options_en||q.options_am));launchGame({id:'mixed',title_en:'Mixed quiz'},gameShuffle(pool).slice(0,gameLength||20),gameMode);};
 const label=add('label','Session length · '),select=add('select',null,label);select.id='quizSessionLength';for(const size of [5,10,20,50,0]){const o=add('option',size?size+' questions':'All questions in selected topic',select);o.value=size;}select.value=String(gameLength);select.onchange=()=>{gameLength=Number(select.value);};
 const search=add('input',null);search.type='search';search.placeholder='Search quiz topics · ርዕስ ፈልግ';search.setAttribute('aria-label','Search quiz topics');
 const list=add('div',null);
 function render(){list.replaceChildren();const q=search.value.normalize('NFC').toLowerCase().trim();const selected=quizCategory==='pillars'?pillars:quizCategory==='course'?course:quizCategory==='references'?refs:quizCategory==='standard'?standard:quizCategory==='comprehension'?comprehension:quizzes;
 for(const g of selected.filter(g=>[g.title_am,g.title_en].filter(Boolean).join(' ').normalize('NFC').toLowerCase().includes(q))){
 const btn=add('button',null,list);btn.type='button';btn.className='quiz-topic-btn';btn.style.cssText='display:block;width:100%;text-align:left;background:var(--surface2);border:1px solid var(--border);color:var(--text);padding:.85rem 1rem;border-radius:10px;margin-bottom:.5rem;cursor:pointer';
 const title=add('strong',g.title_am||g.title_en,btn);title.className='geez';add('span',' · '+g.questions.length+' Q',btn);if(g.title_en)add('p',g.title_en,btn);
 if(g.id.startsWith('open-'))add('small','Bilingual questions · CC BY-SA 4.0 · Translation review pending');
 if(g.id.startsWith('course-'))add('small','English · Course notes · Review pending',btn);
 if(g.id.startsWith('ref-'))add('small','Original source answers · Extraction review pending',btn);
 btn.onclick=()=>startQuiz(g.id);}
 if(!list.children.length)add('p','No matching topics · ርዕስ አልተገኘም',list);}
 search.oninput=render;render();
 add('p','Reference questions are self-assessed study questions. Source answers are shown after your attempt; they are not independently verified official doctrine.');
 if(window.installReferenceQuizImport)window.installReferenceQuizImport(menu,renderQuizMenu);
 }).catch(e=>{if(ticket===quizMenuGeneration){menu.dataset.loading='false';showLoadError(menu,e,renderQuizMenu);}});
}

function startQuiz(id) {
 const ticket=++gameGeneration;loadQuizData().then(data=>{if(ticket!==gameGeneration)return;const quiz=[...data.quizzes,...(window.referenceQuizGroups||[])].find(g=>g.id===id);if(!quiz)return;const shuffled=gameShuffle(quiz.questions);launchGame(quiz,gameLength?shuffled.slice(0,gameLength):shuffled,gameMode);}).catch(()=>renderQuizMenu());
}

function showQuizQuestion() {
  const play = document.getElementById('quizPlay');
  const { quiz, index, score } = quizState;
  const questions = quiz.questions || [];
  stopGameTimer();
  if(index>=questions.length){
    gameSave();play.replaceChildren();const add=(tag,txt,parent=play)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;parent.append(e);return e;};const result=add('section',null);result.className='quiz-result';add('h2',score===questions.length?'🏆 Wonderful work!':'🌟 Great effort!',result);add('p','Every question is a chance to learn. · በርቱ!',result);add('h3',score+' / '+questions.length,result);add('p','Points: '+(quizState.points||0)+' · Best streak: '+(quizState.bestStreak||0),result);const missed=quizState.missed||[],original=questions.slice(),topic=quizState.quiz,mode=quizState.mode;
    for(const [label,fn] of [['Review missed questions ('+missed.length+')',()=>launchGame(topic,missed,'practice')],['Play again',()=>launchGame(topic,gameShuffle(original),mode)],['All topics',renderQuizMenu]]){const btn=add('button',label,result);btn.type='button';btn.disabled=label.startsWith('Review')&&!missed.length;btn.onclick=fn;}return;
  }
  const q = questions[index];
  if(q.type==='reference-study'){showReferenceStudy(play,q,index,questions.length);return;}
  
  // Use both languages for clarity
  const qText = `<div class="geez" style="font-size:1.1rem;font-weight:600;margin-bottom:0.35rem;">${esc(q.q_am||q.q_en||'')}</div>
    <div style="color:var(--muted);font-size:0.9rem;margin-bottom:1rem;">${esc(q.q_am?q.q_en||'':'')}</div>`;
  const opts = (q.options_am || q.options_en).map((opt, i) => {
    const en = (q.options_en || [])[i] || '';
    return `<button class="quiz-opt" data-i="${i}" style="display:block;width:100%;min-height:100px;overflow-wrap:anywhere;text-align:center;background:${['#a52b40','#23528f','#8a5b0b','#246e49'][i%4]};border:2px solid transparent;color:#fff;padding:0.85rem .5rem;border-radius:12px;cursor:pointer;font-size:0.95rem;">
      <span aria-hidden="true" style="display:block;font-size:1.35rem">${['▲','◆','●','■'][i%4]}</span><span class="geez">${esc(opt)}</span>${en && en !== opt ? ` <span style="display:block;color:#fff;font-size:0.85rem;">(${esc(en)})</span>` : ''}
    </button>`;
  }).join('');
  play.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">
      <button id="quizExit" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:0.85rem;">← Topics</button>
      <span style="font-size:0.8rem;color:var(--muted);">${index + 1} / ${questions.length} · Score: ${score}</span>
    </div>
    <div class="quiz-game-status"><span id="gamePoints">⭐ ${quizState.points||0} points</span><span id="gameStreak">🔥 ${quizState.streak||0} streak</span><span id="gameClock"></span></div>
    ${qText}
    <progress aria-label="Quiz progress" value="${index}" max="${questions.length}" style="width:100%;margin-bottom:1rem"></progress>
    ${q.difficulty?`<p style="color:var(--muted)">Level: ${esc(q.difficulty)}</p>`:''}
    <div id="quizOptions" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem;">${opts}</div>
    <div id="quizFeedback" role="status" aria-live="polite" style="margin-top:0.85rem;display:none;"></div>
  `;
  document.getElementById('quizExit').onclick = renderQuizMenu;
  play.querySelectorAll('.quiz-opt').forEach(btn => {
    btn.onclick = () => selectQuizAnswer(parseInt(btn.dataset.i, 10));
  });
  quizState.answered = false;
  if(quizState.mode==='challenge'){const clock=document.getElementById('gameClock');const deadline=Date.now()+30000;clock.textContent='⏱ 30s';gameTimer=setInterval(()=>{if(quizState.answered||!document.getElementById('panel-quiz')?.classList.contains('active')){stopGameTimer();return;}const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));clock.textContent='⏱ '+remaining+'s';if(!remaining)selectQuizAnswer(-1);},250);}
}

function selectQuizAnswer(chosen) {
  if (quizState.answered) return;
  quizState.answered = true;stopGameTimer();
  const { quiz, index } = quizState;
  const q = quiz.questions[index];
  const correct = q.answer;
  const opts = document.querySelectorAll('.quiz-opt');
  opts.forEach((btn, i) => {
    btn.disabled = true;
    if (i === correct) {
      btn.style.borderColor = '#2ecc71';
      btn.style.background = '#17633d';btn.append(document.createTextNode(' ✓'));
    } else if (i === chosen && chosen !== correct) {
      btn.style.borderColor = '#e74c3c';
      btn.style.background = '#8b2530';btn.append(document.createTextNode(' ✗'));
    }
  });
  const fb = document.getElementById('quizFeedback');
  if (chosen === correct) {
    gameRecord(true,q);
    fb.innerHTML = '<div style="color:#2ecc71;font-weight:600;">✓ Correct! ትክክል!</div>';
  } else {
    gameRecord(false,q);
    const rightAm = (q.options_am || q.options_en)[correct];
    const rightEn = (q.options_en || [])[correct] || '';
    fb.innerHTML = `<div style="color:#e74c3c;font-weight:600;">Keep learning! ትክክለኛው መልስ:</div>
      <div class="geez" style="margin-top:0.25rem;">${esc(rightAm)}${rightEn ? ' (' + esc(rightEn) + ')' : ''}</div>`;
  }
  if(q.reviewStatus==='source-adapted-review-pending'){const note=document.createElement('p');note.textContent='Adapted from supplied course notes; theological review pending.';fb.append(note);}
  if(q.reference){const ref=document.createElement('p');ref.textContent='Reference: '+q.reference;fb.append(ref);}
  if(q.sourceAuthor){const credit=document.createElement('p');credit.textContent='Source: '+q.sourceAuthor+' · '+(q.license||'');fb.append(credit);if(q.sourceUrl?.startsWith('https://github.com/uberspot/OpenTriviaQA/')){const link=document.createElement('a');link.href=q.sourceUrl;link.textContent='Original source';link.target='_blank';link.rel='noopener noreferrer';fb.append(link);}}
  document.getElementById('gamePoints').textContent='⭐ '+quizState.points+' points';document.getElementById('gameStreak').textContent='🔥 '+quizState.streak+' streak';
  fb.style.display = 'block';
  const nextBtn = document.createElement('button');
  nextBtn.textContent = index + 1 >= quiz.questions.length ? 'See result' : 'Next →';
  nextBtn.style.cssText = 'margin-top:1rem;width:100%;background:var(--accent);color:#0f1419;border:none;padding:0.7rem;border-radius:8px;font-weight:600;cursor:pointer;';
  nextBtn.onclick = () => {
    quizState.index += 1;
    showQuizQuestion();
  };
  fb.appendChild(nextBtn);
}


function showLoadError(el,error,retry){el.replaceChildren();const p=document.createElement('p');p.textContent='Unable to load content · መረጃውን መጫን አልተቻለም። ('+error.message+')';const b=document.createElement('button');b.textContent='Retry · እንደገና ሞክር';b.onclick=retry;el.append(p,b);}

function showReferenceStudy(play,q,index,total){play.replaceChildren();const el=(tag,t)=>{const x=document.createElement(tag);x.textContent=t;play.append(x);return x;};const back=el('button','← Topics');back.onclick=renderQuizMenu;el('p',(index+1)+' / '+total+' · Self-assessed source study · Review pending');el('h3',q.q_am);const attempt=el('textarea','');attempt.placeholder='Your answer · መልስዎ';attempt.setAttribute('aria-label','Your answer');attempt.style.width='100%';const reveal=el('button','Reveal original answer · መልስ');reveal.onclick=()=>{reveal.disabled=true;el('p','Original author’s answer · የደራሲው መልስ');el('p',q.sourceAnswer);el('p',q.sourceTitle+' — '+q.sourceAuthor+' · PDF p. '+q.sourcePage+(q.sourceEndPage>q.sourcePage?'–'+q.sourceEndPage:''));const yes=el('button','I knew the answer');const no=el('button','Study again');const advance=(correct)=>{gameRecord(correct,q);quizState.index++;showQuizQuestion();};yes.onclick=()=>advance(true);no.onclick=()=>advance(false);};}
