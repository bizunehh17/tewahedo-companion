// Tewahedo Companion - app logic
const I18N = {
  en: {
    appName:'Tewahedo Companion', appTagline:'EOTC Daily Guide',
    installText:'Install for offline use', installBtn:'Install', today:'Today', loading:'Loading…',
    mon:'Mon', tue:'Tue', wed:'Wed', thu:'Thu', fri:'Fri', sat:'Sat', sun:'Sun',
    bahireTitle:'ባሕረ ሐሳብ · Movable Feasts', ethYear:'Ethiopian Year', calculate:'Calculate',
    bibleTitle:'Bible Lookup', search:'Search',
    bibleNote:'Try “John 3:16” or “Ps 23”. Full EOTC 81-book via BibleAPI.',
    navToday:'Today', navWudase:'Wudase', navFeasts:'Feasts', navBible:'Bible', navChat:'Ask',
    commemoration:'Commemoration', matins:'ዘነግህ · Matins', liturgy:'ዘቅዳሴ · Divine Liturgy', vespers:'ዘሠርክ · Vespers',
    noEntry:'No Gitsawe entry found for this date.'
  },
  am: {
    appName:'ተዋሕዶ መመሪያ', appTagline:'የኢትዮጵያ ኦርቶዶክስ መመሪያ',
    installText:'ከመስመር ውጭ ለመጠቀም ይጫኑ', installBtn:'ጫን', today:'ዛሬ', loading:'በመጫን ላይ…',
    mon:'ሰኞ', tue:'ማክሰኞ', wed:'ረቡዕ', thu:'ሐሙስ', fri:'አርብ', sat:'ቅዳሜ', sun:'እሁድ',
    bahireTitle:'ባሕረ ሐሳብ · ተንቀሳቃሽ በዓላት', ethYear:'የኢትዮጵያ ዓመት', calculate:'አስላ',
    bibleTitle:'መጽሐፍ ቅዱስ ፍለጋ', search:'ፈልግ',
    bibleNote:'“ዮሐ 3:16” ወይም “መዝ 23” ይሞክሩ።',
    navToday:'ዛሬ', navWudase:'ውዳሴ', navFeasts:'በዓላት', navBible:'መጽሐፍ', navChat:'ጠይቅ',
    commemoration:'መታሰቢያ', matins:'ዘነግህ', liturgy:'ዘቅዳሴ', vespers:'ዘሠርክ',
    noEntry:'ለዚህ ቀን የግጻዌ መረጃ አልተገኘም።'
  }
};
let uiLang = localStorage.getItem('uiLang') || 'en';
function t(k){ return (I18N[uiLang]&&I18N[uiLang][k])||I18N.en[k]||k; }
function applyI18n(){
  document.querySelectorAll('[data-i18n]').forEach(el=>{ el.textContent = t(el.dataset.i18n); });
  document.documentElement.lang = uiLang;
}
document.getElementById('langToggle').onclick = ()=>{
  uiLang = uiLang==='en'?'am':'en';
  localStorage.setItem('uiLang', uiLang);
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
let currentWudaseDay = 1;
let wudaseTextLang = 'en';
const wudaseCache = {};
let deferredPrompt = null;

document.getElementById('bottomNav').addEventListener('click', e => {
  const btn = e.target.closest('button'); if (!btn) return;
  document.querySelectorAll('#bottomNav button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  const panelId = 'panel-' + btn.dataset.panel;
  const panel = document.getElementById(panelId);
  if (panel) panel.classList.add('active');
  if (btn.dataset.panel === 'wudase') loadWudase();
  if (btn.dataset.panel === 'feasts') {
    const y = document.getElementById('ethYearInput');
    if (y) y.value = toEth(new Date()).year;
    calcFeasts();
  }
  if (btn.dataset.panel === 'bible') {
    loadBibleIndex().then(() => renderBibleBooks(document.getElementById('bibleSearchBox')?.value || ''));
  }
  if (btn.dataset.panel === 'kidase') renderKidase();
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
    let res = await fetch('./daily-gitsawe.json');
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
      if (item.text) text = item.text.geez || item.text.amharic || item.text.english || '';
      else if (typeof item === 'string') text = item;
      if (item.verse) citation = item.verse.citation || `${item.verse.bookTitle||''} ${item.verse.chapter||''}`;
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
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#weekdayTabs button').forEach(x=>x.classList.remove('active'));
  b.classList.add('active'); currentWudaseDay = +b.dataset.day; loadWudase();
});
document.getElementById('wudaseLang').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#wudaseLang button').forEach(x=>x.classList.remove('active'));
  b.classList.add('active'); wudaseTextLang = b.dataset.lang; loadWudase();
});
const DAY_FILES = {1:'01-monday',2:'02-tuesday',3:'03-wednesday',4:'04-thursday',5:'05-friday',6:'06-saturday',7:'07-sunday'};

async function loadWudase() {
  const el = document.getElementById('wudaseContent');
  const key = `${wudaseTextLang}-${DAY_FILES[currentWudaseDay]}`;
  if (wudaseCache[key]) { renderWudase(wudaseCache[key]); return; }
  el.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
  try {
    const url = `https://raw.githubusercontent.com/EOTCOpenSource/store/main/prayers/wudasie-maryam/${wudaseTextLang}/${DAY_FILES[currentWudaseDay]}.json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Not found');
    const data = await res.json();
    wudaseCache[key] = data;
    renderWudase(data);
  } catch(err) {
    el.innerHTML = `<div class="error">Could not load.<br><small>${err.message}</small></div>`;
  }
}
function renderWudase(data) {
  const el = document.getElementById('wudaseContent');
  let html = '<div class="prayer-content">';
  if (data.title) html += `<h3 style="color:var(--accent);margin-bottom:1rem;font-size:1rem;">${esc(data.title)}</h3>`;
  const content = data.content || data;
  if (typeof content === 'object') {
    Object.keys(content).sort((a,b)=>+a-+b).forEach(k => {
      if (typeof content[k] === 'string')
        html += `<div class="verse"><span class="verse-num">${k}.</span>${esc(content[k])}</div>`;
    });
  }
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

document.getElementById('bibleSearch_removed').onclick = doBibleSearch;
document.getElementById('bibleRef_removed').addEventListener('keydown', e => { if (e.key==='Enter') doBibleSearch(); });
async function doBibleSearch() {
  const raw = document.getElementById('bibleRef_removed').value.trim();
  const el = document.getElementById('bibleResult_removed');
  if (!raw) return;
  el.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
  try {
    const res = await fetch('https://bible-api.com/' + encodeURIComponent(raw));
    if (res.ok) {
      const data = await res.json();
      if (data.text) {
        el.innerHTML = `<div class="verse-result"><div class="ref">${esc(data.reference||raw)}</div>${esc(data.text.trim())}</div>
          <p style="font-size:0.75rem;color:var(--muted);margin-top:0.5rem;">bible-api.com</p>`;
        return;
      }
    }
  } catch(_){}
  el.innerHTML = `<div class="error">Could not find “${esc(raw)}”. Try John 3:16 or Ps 23:1.<br>
    For full EOTC canon see <a href="https://github.com/EOTCOpenSource/BibleAPI" target="_blank" style="color:var(--accent)">BibleAPI</a>.</div>`;
}

let chatReady = false;
function initChat() {
  if (chatReady) return; chatReady = true;
  addBot('Selam! Ask about today’s readings, Fasika, Wudase Mariam, or a Bible verse.');
}
function addBot(text) {
  const div = document.createElement('div'); div.className = 'msg bot'; div.textContent = text;
  document.getElementById('chatMessages_removed').appendChild(div); div.scrollIntoView({behavior:'smooth'});
}
function addUser(text) {
  const div = document.createElement('div'); div.className = 'msg user'; div.textContent = text;
  document.getElementById('chatMessages_removed').appendChild(div); div.scrollIntoView({behavior:'smooth'});
}
document.getElementById('chatSend_removed').onclick = sendChat;
document.getElementById('chatInput_removed').addEventListener('keydown', e => { if (e.key==='Enter') sendChat(); });
document.getElementById('quickChips_removed').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.getElementById('chatInput_removed').value = b.textContent; sendChat();
});
function sendChat() {
  const input = document.getElementById('chatInput_removed');
  const q = input.value.trim(); if (!q) return;
  addUser(q); input.value = ''; handleChat(q.toLowerCase());
}
function handleChat(q) {
  const eth = toEth(new Date());
  const day = gitsaweByDate[ethKey(eth)];
  if (q.includes('today') || q.includes('reading') || q.includes('gitsawe') || q.includes('ዛሬ')) {
    if (day) addBot(`Today (${ETH_MONTHS_EN[eth.month]} ${eth.day}): ${day.title||'—'}\nOpen the Today tab for full readings.`);
    else addBot('No Gitsawe entry found for today.');
    return;
  }
  if (q.includes('fasika') || q.includes('easter') || q.includes('tinsae') || q.includes('ፋሲካ')) {
    const r = bahireHasab(eth.year);
    const f = r.feasts.find(x => x.key==='fasika');
    addBot(`Fasika for ${eth.year} E.C. ≈ ${ETH_MONTHS_EN[f.month]} ${f.day}. See Feasts tab for full list.`);
    return;
  }
  if (q.includes('wudase') || q.includes('mary') || q.includes('ውዳሴ')) {
    addBot('Open the Wudase tab → pick day + language (English / Amharic / Ge’ez).');
    return;
  }
  if (q.includes('help')) {
    addBot('I can show today’s readings, calculate Fasika & movable feasts, guide you to Wudase Mariam, or look up Bible verses.');
    return;
  }
  if (/\d+:\d+/.test(q) || /psalm|john|genesis|matthew|ps\s/i.test(q)) {
    document.getElementById('bibleRef_removed').value = q;
    document.querySelector('[data-panel="bible"]').click();
    doBibleSearch();
    addBot('Opened Bible tab with your reference.');
    return;
  }
  addBot('Try “today’s readings”, “when is Fasika?”, “Wudase Mariam”, or a verse like “John 3:16”.');
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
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
let bibleState = { view: 'books', book: null, chapter: 1, data: null, file: null };

async function loadBibleIndex() {
  if (bibleBooks.length) return bibleBooks;
  const view = document.getElementById('bibleView');
  if (view) view.innerHTML = '<div class="loading"><div class="spinner"></div><span>Loading books… መጻሕፍት በመጫን ላይ…</span></div>';
  try {
    const res = await fetch('./bible/all_books.json');
    if (!res.ok) throw new Error('HTTP ' + res.status + ' – is the bible folder uploaded?');
    bibleBooks = await res.json();
    if (!Array.isArray(bibleBooks) || !bibleBooks.length) throw new Error('Empty book list');
  } catch (e) {
    console.error('Bible index load failed', e);
    if (view) {
      view.innerHTML = '<div style="padding:1rem;color:#e74c3c;">'
        + '<p><strong>Could not load Bible.</strong></p>'
        + '<p style="color:var(--muted);font-size:0.9rem;">Make sure the whole <code>bible</code> folder (with all_books.json and am2000/) was uploaded to GitHub.</p>'
        + '<p style="color:var(--muted);font-size:0.8rem;">' + esc(String(e.message || e)) + '</p>'
        + '<button onclick="bibleBooks=[];loadBibleIndex().then(()=>renderBibleBooks())" style="margin-top:0.75rem;background:var(--accent);color:#0f1419;border:none;padding:0.5rem 1rem;border-radius:8px;cursor:pointer;">Retry</button>'
        + '</div>';
    }
    bibleBooks = [];
  }
  return bibleBooks;
}

async function loadBibleBook(file) {
  try {
    const res = await fetch('./bible/' + file);
    if (!res.ok) throw new Error('HTTP ' + res.status);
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

  if (!bibleBooks.length) {
    loadBibleIndex().then(function() { renderBibleBooks(filter); });
    return;
  }

  const q = filter.trim().toLowerCase();
  let list = bibleBooks;
  if (q) {
    list = bibleBooks.filter(function(b) {
      return (b.name || '').toLowerCase().indexOf(q) >= 0
        || (b.amharic_name || '').indexOf(filter) >= 0
        || (b.usfm || '').toLowerCase().indexOf(q) >= 0
        || (b.id || '').toLowerCase().indexOf(q) >= 0;
    });
  }

  const ot = list.filter(function(b) { return b.testament === 'old'; });
  const nt = list.filter(function(b) { return b.testament === 'new'; });
  const other = list.filter(function(b) { return b.testament !== 'old' && b.testament !== 'new'; });

  function bookBtn(b) {
    return '<button class="bible-book-btn" data-id="' + esc(b.id) + '" data-file="' + esc(b.file) + '" style="text-align:left;background:var(--surface2);border:1px solid var(--border);color:var(--text);padding:0.55rem 0.7rem;border-radius:8px;cursor:pointer;font-size:0.85rem;">'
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
  if (!list.length) html = '<p style="color:var(--muted);">No books found.</p>';

  view.innerHTML = html;
  view.querySelectorAll('.bible-book-btn').forEach(function(btn) {
    btn.onclick = function() { openBibleBook(btn.dataset.id, btn.dataset.file); };
  });
}

async function openBibleBook(id, file) {
  const view = document.getElementById('bibleView');
  const back = document.getElementById('bibleBack');
  if (!view) return;
  view.innerHTML = '<div class="loading"><div class="spinner"></div><span>Loading…</span></div>';
  const data = await loadBibleBook(file);
  if (!data) {
    view.innerHTML = '<p style="color:#e74c3c;">Could not load this book. File may be missing on the server.</p>'
      + '<button onclick="renderBibleBooks()" style="margin-top:0.5rem;background:var(--surface2);border:1px solid var(--border);color:var(--text);padding:0.5rem 1rem;border-radius:8px;cursor:pointer;">← Back to books</button>';
    return;
  }
  bibleState = { view: 'chapters', book: id, file: file, data: data, chapter: 1 };
  if (back) back.style.display = 'inline-block';
  const meta = bibleBooks.find(function(b) { return b.id === id; }) || {};
  const chapters = data.chapters || [];
  let html = '<div style="margin-bottom:0.75rem;">'
    + '<div class="geez" style="font-size:1.15rem;font-weight:700;color:var(--accent);">' + esc(meta.amharic_name || data.book || id) + '</div>'
    + '<div style="font-size:0.85rem;color:var(--muted);">' + esc(meta.name || data.book || '') + ' · ' + chapters.length + ' chapters</div></div>';
  html += '<div style="display:flex;flex-wrap:wrap;gap:0.35rem;">';
  chapters.forEach(function(ch, i) {
    const num = ch.chapter || (i + 1);
    html += '<button class="ch-btn" data-ch="' + num + '" style="width:42px;height:42px;background:var(--surface2);border:1px solid var(--border);color:var(--text);border-radius:8px;cursor:pointer;font-weight:600;">' + num + '</button>';
  });
  html += '</div>';
  view.innerHTML = html;
  view.querySelectorAll('.ch-btn').forEach(function(btn) {
    btn.onclick = function() { openBibleChapter(parseInt(btn.dataset.ch, 10)); };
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
  const ch = (data.chapters || []).find(function(c) { return (c.chapter || 0) == chNum; }) || data.chapters[chNum - 1];
  if (!ch) {
    view.innerHTML = '<p>Chapter not found.</p>';
    return;
  }
  const meta = bibleBooks.find(function(b) { return b.id === book; }) || {};
  const verses = ch.verses || {};
  const keys = Object.keys(verses).sort(function(a, b) { return parseInt(a, 10) - parseInt(b, 10); });
  let html = '<div style="margin-bottom:0.75rem;">'
    + '<div class="geez" style="font-size:1.05rem;font-weight:700;color:var(--accent);">' + esc(meta.amharic_name || book) + ' ' + chNum + '</div></div>';
  keys.forEach(function(v) {
    html += '<div style="margin-bottom:0.85rem;line-height:1.75;">'
      + '<span style="color:var(--accent);font-weight:700;font-size:0.8rem;margin-right:0.35rem;">' + v + '</span>'
      + '<span class="geez" style="font-size:1.05rem;">' + esc(verses[v]) + '</span></div>';
  });
  const maxCh = (data.chapters || []).length;
  html += '<div style="display:flex;gap:0.5rem;margin-top:1.25rem;">'
    + '<button id="prevCh" ' + (chNum <= 1 ? 'disabled' : '') + ' style="flex:1;padding:0.6rem;background:var(--surface2);border:1px solid var(--border);color:var(--text);border-radius:8px;cursor:pointer;">← Prev</button>'
    + '<button id="nextCh" ' + (chNum >= maxCh ? 'disabled' : '') + ' style="flex:1;padding:0.6rem;background:var(--surface2);border:1px solid var(--border);color:var(--text);border-radius:8px;cursor:pointer;">Next →</button></div>';
  view.innerHTML = html;
  const prev = document.getElementById('prevCh');
  const next = document.getElementById('nextCh');
  if (prev) prev.onclick = function() { openBibleChapter(chNum - 1); };
  if (next) next.onclick = function() { openBibleChapter(chNum + 1); };
}

function initBible() {
  const back = document.getElementById('bibleBack');
  const search = document.getElementById('bibleSearchBox');
  if (back) {
    back.onclick = function() {
      if (bibleState.view === 'verses') openBibleBook(bibleState.book, bibleState.file);
      else renderBibleBooks(search ? search.value : '');
    };
  }
  if (search) {
    search.addEventListener('input', function() {
      if (bibleState.view === 'books') renderBibleBooks(search.value);
    });
    search.addEventListener('keydown', function(e) {
      if (e.key !== 'Enter') return;
      const q = search.value.trim();
      const m = q.match(/^(.+?)\s+(\d+)(?::(\d+))?$/);
      if (!m) return;
      const name = m[1].toLowerCase();
      const book = bibleBooks.find(function(b) {
        return (b.name || '').toLowerCase() === name
          || (b.name || '').toLowerCase().indexOf(name) === 0
          || (b.amharic_name || '') === m[1]
          || (b.usfm || '').toLowerCase() === name;
      });
      if (book) {
        openBibleBook(book.id, book.file).then(function() {
          openBibleChapter(parseInt(m[2], 10));
        });
      }
    });
  }
  // Preload index so first open is fast
  loadBibleIndex().then(function() {
    const view = document.getElementById('bibleView');
    if (view && !view.innerHTML.trim()) renderBibleBooks();
  });
}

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
    const res = await fetch('./kidase-data.json');
    kidaseData = await res.json();
  } catch (e) {
    kidaseData = { anaphoras: [] };
  }
  return kidaseData;
}

function renderKidase() {
  const listEl = document.getElementById('kidaseList');
  const todayEl = document.getElementById('todayKidase');
  if (!listEl) return;
  loadKidase().then(data => {
    const anas = data.anaphoras || [];
    // Today's appointed from gitsawe if available
    let todayText = '<div style="font-size:0.8rem;color:var(--muted);margin-bottom:0.35rem;">Today\'s appointed Anaphora</div>';
    try {
      if (typeof currentDayData !== 'undefined' && currentDayData && currentDayData.kidassie && currentDayData.kidassie.anaphora) {
        const a = currentDayData.kidassie.anaphora;
        const name = (a[0] && (a[0].text?.geez || a[0].text?.amharic || a[0].verse)) || JSON.stringify(a).slice(0, 80);
        todayText += `<div class="geez" style="font-size:1.1rem;font-weight:700;color:var(--accent);">${esc(String(name))}</div>`;
      } else {
        todayText += '<div style="color:var(--muted);">Open the Today tab first to see today’s appointed Kidase from Gitsawe.</div>';
      }
    } catch (_) {
      todayText += '<div style="color:var(--muted);">See Today tab for the appointed Anaphora of the day.</div>';
    }
    if (todayEl) todayEl.innerHTML = todayText;

    listEl.innerHTML = anas.map((a, i) => `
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
  });
}

// Hook panel switching
const origNavHandler = (function() {
  const nav = document.getElementById('bottomNav');
  if (!nav) return;
  nav.addEventListener('click', e => {
    const btn = e.target.closest('button[data-panel]');
    if (!btn) return;
    const panel = btn.dataset.panel;
    if (panel === 'bible') {
      loadBibleIndex().then(() => {
        if (bibleState.view === 'books') renderBibleBooks(document.getElementById('bibleSearchBox')?.value || '');
      });
    }
    if (panel === 'kidase') renderKidase();
  });
})();

// Initialize when DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { initBible(); });
} else {
  initBible();
}



/* ========== BIBLE QUIZ ========== */
let quizData = null;
let quizState = { quizId: null, index: 0, score: 0, answered: false };

async function loadQuizData() {
  if (quizData) return quizData;
  try {
    const res = await fetch('./quiz-data.json');
    quizData = await res.json();
  } catch (e) {
    quizData = { quizzes: [] };
  }
  return quizData;
}

function renderQuizMenu() {
  const menu = document.getElementById('quizMenu');
  const play = document.getElementById('quizPlay');
  if (!menu) return;
  play.style.display = 'none';
  menu.style.display = 'block';
  loadQuizData().then(data => {
    const quizzes = data.quizzes || [];
    menu.innerHTML = '<p style="color:var(--muted);margin-bottom:0.85rem;font-size:0.9rem;">Choose a topic · ርዕስ ምረጥ</p>' +
      quizzes.map(q => {
        const n = (q.questions || []).length;
        return `<button class="quiz-topic-btn" data-id="${esc(q.id)}" style="display:block;width:100%;text-align:left;background:var(--surface2);border:1px solid var(--border);color:var(--text);padding:0.85rem 1rem;border-radius:10px;margin-bottom:0.5rem;cursor:pointer;">
          <span class="geez" style="font-weight:700;color:var(--accent);">${esc(q.title_am)}</span>
          <span style="color:var(--muted);"> · ${esc(q.title_en)}</span>
          <span style="float:right;font-size:0.8rem;color:var(--muted);">${n} Q</span>
        </button>`;
      }).join('');
    menu.querySelectorAll('.quiz-topic-btn').forEach(btn => {
      btn.onclick = () => startQuiz(btn.dataset.id);
    });
  });
}

function startQuiz(id) {
  loadQuizData().then(data => {
    const quiz = (data.quizzes || []).find(q => q.id === id);
    if (!quiz) return;
    quizState = { quizId: id, quiz, index: 0, score: 0, answered: false };
    document.getElementById('quizMenu').style.display = 'none';
    document.getElementById('quizPlay').style.display = 'block';
    showQuizQuestion();
  });
}

function showQuizQuestion() {
  const play = document.getElementById('quizPlay');
  const { quiz, index, score } = quizState;
  const questions = quiz.questions || [];
  if (index >= questions.length) {
    play.innerHTML = `<div style="text-align:center;padding:1.5rem 0;">
      <div style="font-size:2rem;margin-bottom:0.5rem;">🎉</div>
      <div class="geez" style="font-size:1.2rem;font-weight:700;color:var(--accent);">ውጤት · Result</div>
      <div style="font-size:1.5rem;margin:0.75rem 0;font-weight:700;">${score} / ${questions.length}</div>
      <p style="color:var(--muted);margin-bottom:1.25rem;">${score === questions.length ? 'Perfect! እግዚአብሔር ይመስገን!' : score >= questions.length/2 ? 'Good job! ደህና ሠራህ!' : 'Keep studying Scripture. መጽሐፍ ቅዱስን ተማር!'}</p>
      <button id="quizAgain" style="background:var(--accent);color:#0f1419;border:none;padding:0.65rem 1.2rem;border-radius:8px;font-weight:600;cursor:pointer;margin-right:0.5rem;">Try again</button>
      <button id="quizBackMenu" style="background:var(--surface2);border:1px solid var(--border);color:var(--text);padding:0.65rem 1.2rem;border-radius:8px;cursor:pointer;">All topics</button>
    </div>`;
    document.getElementById('quizAgain').onclick = () => startQuiz(quizState.quizId);
    document.getElementById('quizBackMenu').onclick = renderQuizMenu;
    return;
  }
  const q = questions[index];
  const langIsAm = (localStorage.getItem('tewahedo-lang') === 'am') || false;
  // Use both languages for clarity
  const qText = `<div class="geez" style="font-size:1.1rem;font-weight:600;margin-bottom:0.35rem;">${esc(q.q_am)}</div>
    <div style="color:var(--muted);font-size:0.9rem;margin-bottom:1rem;">${esc(q.q_en)}</div>`;
  const opts = (q.options_am || q.options_en).map((opt, i) => {
    const en = (q.options_en || [])[i] || '';
    return `<button class="quiz-opt" data-i="${i}" style="display:block;width:100%;text-align:left;background:var(--surface2);border:1px solid var(--border);color:var(--text);padding:0.75rem 1rem;border-radius:10px;margin-bottom:0.45rem;cursor:pointer;font-size:0.95rem;">
      <span class="geez">${esc(opt)}</span>${en && en !== opt ? ` <span style="color:var(--muted);font-size:0.85rem;">(${esc(en)})</span>` : ''}
    </button>`;
  }).join('');
  play.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">
      <button id="quizExit" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:0.85rem;">← Topics</button>
      <span style="font-size:0.8rem;color:var(--muted);">${index + 1} / ${questions.length} · Score: ${score}</span>
    </div>
    ${qText}
    <div id="quizOptions">${opts}</div>
    <div id="quizFeedback" style="margin-top:0.85rem;display:none;"></div>
  `;
  document.getElementById('quizExit').onclick = renderQuizMenu;
  play.querySelectorAll('.quiz-opt').forEach(btn => {
    btn.onclick = () => selectQuizAnswer(parseInt(btn.dataset.i, 10));
  });
  quizState.answered = false;
}

function selectQuizAnswer(chosen) {
  if (quizState.answered) return;
  quizState.answered = true;
  const { quiz, index } = quizState;
  const q = quiz.questions[index];
  const correct = q.answer;
  const opts = document.querySelectorAll('.quiz-opt');
  opts.forEach((btn, i) => {
    btn.style.pointerEvents = 'none';
    if (i === correct) {
      btn.style.borderColor = '#2ecc71';
      btn.style.background = 'rgba(46,204,113,0.15)';
    } else if (i === chosen && chosen !== correct) {
      btn.style.borderColor = '#e74c3c';
      btn.style.background = 'rgba(231,76,60,0.15)';
    }
  });
  const fb = document.getElementById('quizFeedback');
  if (chosen === correct) {
    quizState.score += 1;
    fb.innerHTML = '<div style="color:#2ecc71;font-weight:600;">✓ Correct! ትክክል!</div>';
  } else {
    const rightAm = (q.options_am || q.options_en)[correct];
    const rightEn = (q.options_en || [])[correct] || '';
    fb.innerHTML = `<div style="color:#e74c3c;font-weight:600;">✗ Wrong. ትክክለኛው መልስ:</div>
      <div class="geez" style="margin-top:0.25rem;">${esc(rightAm)}${rightEn ? ' (' + esc(rightEn) + ')' : ''}</div>`;
  }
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

// Hook into nav
(function() {
  const nav = document.getElementById('bottomNav');
  if (!nav) return;
  nav.addEventListener('click', e => {
    const btn = e.target.closest('button[data-panel]');
    if (btn && btn.dataset.panel === 'quiz') renderQuizMenu();
  });
})();
