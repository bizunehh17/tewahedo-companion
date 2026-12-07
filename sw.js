const CACHE_NAME = 'tewahedo-v8';
const ASSETS = [
  "./",
  "./index.html",
  "./app.js",
  "./manifest.json",
  "./daily-gitsawe.json",
  "./kidase-data.json",
  "./all_books.json",
  "./quiz-data.json",
  "./icon-192.png",
  "./icon-512.png",
  "./wudase-monday-en.json",
  "./Genesis.json",
  "./Exodus.json",
  "./Leviticus.json",
  "./Numbers.json",
  "./Deuteronomy.json",
  "./Joshua.json",
  "./Judges.json",
  "./Ruth.json",
  "./1_Samuel.json",
  "./2_Samuel.json",
  "./1_Kings.json",
  "./2_Kings.json",
  "./1_Chronicles.json",
  "./2_Chronicles.json",
  "./Ezra.json",
  "./Nehemiah.json",
  "./Esther.json",
  "./Job.json",
  "./Psalms.json",
  "./Proverbs.json",
  "./Ecclesiastes.json",
  "./Song_of_Solomon.json",
  "./Isaiah.json",
  "./Jeremiah.json",
  "./Lamentations.json",
  "./Ezekiel.json",
  "./Daniel.json",
  "./Hosea.json",
  "./Joel.json",
  "./Amos.json",
  "./Obadiah.json",
  "./Jonah.json",
  "./Micah.json",
  "./Nahum.json",
  "./Habakkuk.json",
  "./Zephaniah.json",
  "./Haggai.json",
  "./Zechariah.json",
  "./Malachi.json",
  "./Matthew.json",
  "./Mark.json",
  "./Luke.json",
  "./John.json",
  "./Acts.json",
  "./Romans.json",
  "./1_Corinthians.json",
  "./2_Corinthians.json",
  "./Galatians.json",
  "./Ephesians.json",
  "./Philippians.json",
  "./Colossians.json",
  "./1_Thessalonians.json",
  "./2_Thessalonians.json",
  "./1_Timothy.json",
  "./2_Timothy.json",
  "./Titus.json",
  "./Philemon.json",
  "./Hebrews.json",
  "./James.json",
  "./1_Peter.json",
  "./2_Peter.json",
  "./1_John.json",
  "./2_John.json",
  "./3_John.json",
  "./Jude.json",
  "./Revelation.json",
  "./1_Esdras.json",
  "./2_Esdras.json",
  "./Tobit.json",
  "./Judith.json",
  "./Jubilees.json",
  "./Enoch.json",
  "./1_Maccabees.json",
  "./2_Maccabees.json",
  "./3_Maccabees.json",
  "./Book_of_Admonition.json",
  "./Wisdom_of_Solomon.json",
  "./Sirach.json",
  "./Baruch.json",
  "./Letter_of_Jeremiah.json",
  "./Rest_of_Baruch.json"
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('tewahedo-') && k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET') return;
  const local = url.origin === self.location.origin && url.href.startsWith(self.registration.scope);
  const prayers = url.origin === 'https://raw.githubusercontent.com' && url.pathname.startsWith('/EOTCOpenSource/store/main/prayers/wudasie-maryam/');
  if (!local && !prayers) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req);
    if (cached) return cached;
    try {
      const response = await fetch(req);
      if (response.ok) await cache.put(req, response.clone());
      return response;
    } catch (_) {
      if (local && req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
      return new Response('Resource unavailable offline', {status:503});
    }
  })());
});
