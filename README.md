# Tewahedo One

**ተዋሕዶ ዋን · Ethiopian Orthodox Digital Library**

A free, offline-capable spiritual companion for the Ethiopian Orthodox Tewahedo Church (EOTC): daily readings, Bible, liturgy, prayers, courses, and study tools — with seven-language prayer and vocabulary resources.

**Live app:** [https://bizunehh17.github.io/tewahedo-companion/](https://bizunehh17.github.io/tewahedo-companion/)

Install from the browser (PWA) for offline use on phone or desktop.

---

## Features

### Daily spiritual life
- **Today / Gitsawe** — daily lectionary and commemorations  
- **Daily prayers** and **Wudase Mariam** (weekday cycle)  
- **Synaxarium** — lives of the saints by day  
- **Bahire Hasab** — movable feast calculator  

### Worship & liturgy
- **Kidase** — anaphoras  
- **Seatat** — Book of Hours  
- **Melkiat** and **Mahlet** — hymns and feast materials  
- Multilingual Wudase drafts (Amharic, Geʽez, Tigrinya, Oromo, and more)

### Scripture & theology
- **Full Bible** — ~81-book EOTC collection (Amharic), book → chapter → verse  
- **Andemta**, Church Fathers, **Gedlat**, Geʽez study materials  
- Beta Maṣāḥǝft manuscript records  

### Language & literature
- Seven-language starter dictionary: Amharic, Geʽez, English, Oromo, Tigrinya, Somali and German.
- Offline word and known-phrase translation; not a general sentence translator.
- Six introductory Qine lessons and links to existing Geʽez learning resources.
- EzraGPT lexical lookup; AI-assisted starter content awaits specialist review.

### Learn & explore
- **Learning Academy** — Five Pillars, Seven Sacraments, Ethiopian letters (ፊደል)  
- **Quizzes** for self-study  
- **EzraGPT** — source-based Q&A (English & Amharic)  
- **Church directory** — hundreds of parish / governance records  
- **Mezmur** library and reference PDFs  

---

## Why this project exists

Many EOTC faithful — especially in the diaspora — need a single place for daily readings, liturgy, and teaching that works offline and respects the Church’s languages and calendar. Tewahedo One is built for that: open content, no account required, core features free.

---

## Support development

This app is maintained by a volunteer developer. Hosting is inexpensive; **time** is the main cost — keeping data accurate, fixing bugs, and adding languages and features.

If Tewahedo One helps you or your parish:

- **GitHub Sponsors** — [Sponsor on GitHub](https://github.com/sponsors/bizunehh17) *(enable this link after you turn on Sponsors)*  
- **One-time tip** — [Ko-fi](https://ko-fi.com/) or [Buy Me a Coffee](https://www.buymeacoffee.com/) *(add your username after you create an account)*  

Funds go toward continued development and maintenance, not ads or paywalls on core scripture and liturgy.

Parish groups and Sebeka Gubae interested in sponsorship or content review: open an issue or use the in-app feedback form.

---

## Quick start (developers)

```bash
git clone https://github.com/bizunehh17/tewahedo-companion.git
cd tewahedo-companion
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).  
Validate navigation, Bible search, and offline install before publishing.

---

## Repository layout

| Path | Purpose |
|------|---------|
| `index.html`, `app.js`, `sw.js`, `manifest.json` | Web app / PWA shell |
| `content/bible/` | Bible index + 81 book files |
| `content/gitsawe/`, `kidase/`, `prayers/`, `quizzes/` | Liturgical & learning data |
| `content/mahlet/`, `heritage/`, `references/` | Mahlet, theology, PDFs |
| `content/churches/`, `mezmur/`, `courses/` | Directory, hymns, academy |
| `backend/ezragpt/` | Assistant-related backend |
| `mobile/` | Future native client |
| `docs/` | Content publishing notes |

---

## Data sources

- [EOTCOpenSource/store](https://github.com/EOTCOpenSource/store) — lectionary, prayers, liturgical JSON  
- [EOTCOpenSource/bible-dataset](https://github.com/EOTCOpenSource/bible-dataset) — Bible data  

Respect upstream licenses when reusing content.

---

## Roadmap (high level)

- [ ] Stronger offline caching for full Bible books  
- [ ] Complete multilingual Wudase review (Tigrinya, Oromo, etc.)  
- [ ] Native mobile client  
- [ ] Textbook reader fully connected  
- [ ] Calendar / Bahire Hasab verification pass  

See [Issues](https://github.com/bizunehh17/tewahedo-companion/issues) for active work.

---

## License & credit

Application code: see repository license file if present; otherwise all rights reserved by the author unless noted.  
Liturgical and scripture datasets follow their upstream licenses (often MIT or similar for EOTCOpenSource materials).

**Glory to God.**
