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
  document.getElementById('panel-' + btn.dataset.panel).classList.add('active');
  if (btn.dataset.panel === 'wudase') loadWudase();
  if (btn.dataset.panel === 'feasts') {
    document.getElementById('ethYearInput').value = toEth(new Date()).year;
    calcFeasts();
  }
  if (btn.dataset.panel === 'chat') initChat();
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

document.getElementById('bibleSearch').onclick = doBibleSearch;
document.getElementById('bibleRef').addEventListener('keydown', e => { if (e.key==='Enter') doBibleSearch(); });
async function doBibleSearch() {
  const raw = document.getElementById('bibleRef').value.trim();
  const el = document.getElementById('bibleResult');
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
  document.getElementById('chatMessages').appendChild(div); div.scrollIntoView({behavior:'smooth'});
}
function addUser(text) {
  const div = document.createElement('div'); div.className = 'msg user'; div.textContent = text;
  document.getElementById('chatMessages').appendChild(div); div.scrollIntoView({behavior:'smooth'});
}
document.getElementById('chatSend').onclick = sendChat;
document.getElementById('chatInput').addEventListener('keydown', e => { if (e.key==='Enter') sendChat(); });
document.getElementById('quickChips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.getElementById('chatInput').value = b.textContent; sendChat();
});
function sendChat() {
  const input = document.getElementById('chatInput');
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
    document.getElementById('bibleRef').value = q;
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
