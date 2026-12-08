const CACHE_NAME = 'tewahedo-v57.2';
const ASSETS = [
  "./",
  "./index.html",
  "./assistant.js?v=57",
  "./courses.js?v=57",
  "./feedback.js?v=57",
  "./content/courses/pillars.json",
  "./content/courses/sacraments.json",
  "./content/courses/pillars-assessments.json",
  "./content/quizzes/sacrament-course.json",
  "./content/quizzes/pillars-course.json",
  "./daily-welcome.js?v=57",
  "./content/bible/daily-bread.json",
  "./content/calendar/assistant-feasts.json",
  "./daily-reader.js?v=57",
  "./content/prayers/daily.json",
  "./heritage-pdf.js?v=57.1",
  "./content/mahlet/catalog.json?v=57",
  "./content/references/publication.json",
  "./content/references/pdf/ref-98596111d88c.pdf",
  "./content/references/pdf/ref-762b34469502.pdf",
  "./content/references/pdf/ref-0a65ced10b4d.pdf",
  "./content/mahlet/pdf/mahelet-zeledet.pdf",
  "./content/mahlet/pdf/gabriel-hamle.pdf",
  "./content/mahlet/pdf/gabriel-tahsas.pdf",
  "./content/mahlet/ppt/Tekle_Haymanot_Mahlet_Tahsas_24.pptx",
  "./theology-reader.js?v=57",
  "./content/heritage/theology.json",
  "./synax-reader.js?v=57",
  "./content/heritage/synaxarium.json",
  "./seatat-reader.js?v=57",
  "./content/heritage/seatat.json",
  "./architecture.js?v=57",
  "./content/prayers/melkiat/mariam.json",
  "./content/prayers/melkiat/eyesus.json",
  "./content/prayers/melkiat/catalog.json",
  "./content/prayers/melkiat/open-excerpts.json",
  "./content/prayers/melkiat/open-collection.json",
  "./content/prayers/melkiat/source-index.json",
  "./melkiat-reader.js?v=57",
  "./ui.css?v=57",
  "./ui.js?v=57",
  "./content/textbooks/catalog.json",
  "./content/references/catalog.json",
  "./content/references/eotc-sources.json",
  "./app.js?v=57",
  "./quiz-bank.js?v=57",
  "./reference-quiz.js?v=57",
  "./content/quizzes/doctrine.json",
  "./content/quizzes/reference-quizzes.json",
  "./content/quizzes/open-bible-quizzes.json",
  "./library.js?v=57",
  "./kidase-reader.js?v=57",
  "./content/kidase/catalog.json",
  "./content/kidase/divisions/d01.json",
  "./content/kidase/divisions/d02.json",
  "./content/kidase/divisions/d03.json",
  "./content/kidase/divisions/d04.json",
  "./content/kidase/divisions/d05.json",
  "./content/kidase/divisions/d06.json",
  "./content/kidase/divisions/d07.json",
  "./content/kidase/divisions/d08.json",
  "./content/kidase/divisions/d09.json",
  "./content/kidase/divisions/d10.json",
  "./content/kidase/divisions/d11.json",
  "./content/kidase/divisions/d12.json",
  "./content/kidase/divisions/d13.json",
  "./content/kidase/divisions/d14.json",
  "./content/kidase/divisions/d15.json",
  "./content/kidase/divisions/d16.json",
  "./content/kidase/divisions/d17.json",
  "./manifest.json",
  "./content/gitsawe/daily-gitsawe.json",
  "./content/kidase/kidase-data.json",
  "./content/bible/all_books.json",
  "./content/quizzes/quiz-data.json",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./content/prayers/wudase-monday-en.json",
  "./content/prayers/08-yiwedswea-geez.json",
  "./content/prayers/08-yiwedswea-am.json",
  "./content/prayers/09-anqetse-birhan-geez.json",
  "./content/prayers/09-anqetse-birhan-am.json",
  "./content/bible/books/Genesis.json",
  "./content/bible/books/Exodus.json",
  "./content/bible/books/Leviticus.json",
  "./content/bible/books/Numbers.json",
  "./content/bible/books/Deuteronomy.json",
  "./content/bible/books/Joshua.json",
  "./content/bible/books/Judges.json",
  "./content/bible/books/Ruth.json",
  "./content/bible/books/1_Samuel.json",
  "./content/bible/books/2_Samuel.json",
  "./content/bible/books/1_Kings.json",
  "./content/bible/books/2_Kings.json",
  "./content/bible/books/1_Chronicles.json",
  "./content/bible/books/2_Chronicles.json",
  "./content/bible/books/Ezra.json",
  "./content/bible/books/Nehemiah.json",
  "./content/bible/books/Esther.json",
  "./content/bible/books/Job.json",
  "./content/bible/books/Psalms.json",
  "./content/bible/books/Proverbs.json",
  "./content/bible/books/Ecclesiastes.json",
  "./content/bible/books/Song_of_Solomon.json",
  "./content/bible/books/Isaiah.json",
  "./content/bible/books/Jeremiah.json",
  "./content/bible/books/Lamentations.json",
  "./content/bible/books/Ezekiel.json",
  "./content/bible/books/Daniel.json",
  "./content/bible/books/Hosea.json",
  "./content/bible/books/Joel.json",
  "./content/bible/books/Amos.json",
  "./content/bible/books/Obadiah.json",
  "./content/bible/books/Jonah.json",
  "./content/bible/books/Micah.json",
  "./content/bible/books/Nahum.json",
  "./content/bible/books/Habakkuk.json",
  "./content/bible/books/Zephaniah.json",
  "./content/bible/books/Haggai.json",
  "./content/bible/books/Zechariah.json",
  "./content/bible/books/Malachi.json",
  "./content/bible/books/Matthew.json",
  "./content/bible/books/Mark.json",
  "./content/bible/books/Luke.json",
  "./content/bible/books/John.json",
  "./content/bible/books/Acts.json",
  "./content/bible/books/Romans.json",
  "./content/bible/books/1_Corinthians.json",
  "./content/bible/books/2_Corinthians.json",
  "./content/bible/books/Galatians.json",
  "./content/bible/books/Ephesians.json",
  "./content/bible/books/Philippians.json",
  "./content/bible/books/Colossians.json",
  "./content/bible/books/1_Thessalonians.json",
  "./content/bible/books/2_Thessalonians.json",
  "./content/bible/books/1_Timothy.json",
  "./content/bible/books/2_Timothy.json",
  "./content/bible/books/Titus.json",
  "./content/bible/books/Philemon.json",
  "./content/bible/books/Hebrews.json",
  "./content/bible/books/James.json",
  "./content/bible/books/1_Peter.json",
  "./content/bible/books/2_Peter.json",
  "./content/bible/books/1_John.json",
  "./content/bible/books/2_John.json",
  "./content/bible/books/3_John.json",
  "./content/bible/books/Jude.json",
  "./content/bible/books/Revelation.json",
  "./content/bible/books/1_Esdras.json",
  "./content/bible/books/2_Esdras.json",
  "./content/bible/books/Tobit.json",
  "./content/bible/books/Judith.json",
  "./content/bible/books/Jubilees.json",
  "./content/bible/books/Enoch.json",
  "./content/bible/books/1_Maccabees.json",
  "./content/bible/books/2_Maccabees.json",
  "./content/bible/books/3_Maccabees.json",
  "./content/bible/books/Book_of_Admonition.json",
  "./content/bible/books/Wisdom_of_Solomon.json",
  "./content/bible/books/Sirach.json",
  "./content/bible/books/Baruch.json",
  "./content/bible/books/Letter_of_Jeremiah.json",
  "./content/bible/books/Rest_of_Baruch.json"
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(async cache => {
    await cache.addAll(["./index.html","./assistant.js?v=57","./app.js?v=57","./architecture.js?v=57","./ui.css?v=57"]);
    await Promise.allSettled(ASSETS.map(async path=>{if(!await cache.match(path))await cache.add(path);}));
  }).then(() => self.skipWaiting()));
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
  const seatat = url.origin === 'https://raw.githubusercontent.com' && url.pathname.startsWith('/abraham-sisay/Tewahedo-One-OCR-Dataset/516cc26298736e9205a260c67cd276d1b1beeae3/Seatat/app_json_plain/');
  const synax = url.origin === 'https://raw.githubusercontent.com' && url.pathname.startsWith('/abraham-sisay/Tewahedo-One-OCR-Dataset/516cc26298736e9205a260c67cd276d1b1beeae3/Sinkisar/');
  const theology = url.origin === 'https://raw.githubusercontent.com' && url.pathname.startsWith('/abraham-sisay/Tewahedo-One-OCR-Dataset/516cc26298736e9205a260c67cd276d1b1beeae3/') && (url.pathname.includes('/Haymanote_Abew/') || url.pathname.includes('/Andimita_JSON/'));
  const melkiat = url.origin === 'https://raw.githubusercontent.com' && url.pathname.startsWith('/smaugustine/Malkea-Gubae/51f24af38930580bb13aebff2f6c0fb6de4ca45f/_works/');
  if (!local && !prayers && !seatat && !synax && !theology && !melkiat) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req);
    if (cached && !local) return cached;
    try {
      const response = await fetch(req);
      if (response.ok && response.status===200) await cache.put(req, response.clone());
      if (!response.ok && cached) return cached;
      return response;
    } catch (_) {
      if (cached) return cached;
      if (local && req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
      return new Response('Resource unavailable offline', {status:503});
    }
  })());
});
