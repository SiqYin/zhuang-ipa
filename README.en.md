[中文](README.md) ｜ [Vahcuengh](README.za.md) ｜ [**English**](README.en.md) ｜ [日本語](README.ja.md)

# Zhuang Reading & IPA Lookup · zhuang-ipa

> The site is split into two large interfaces: **IPA Lookup** takes long Latin Zhuang passages and transcribes them into the International Phonetic Alphabet (IPA); **Character Lookup** converts Chinese characters and Sawndip into Zhuang readings (Latin Zhuang and IPA) and reverse-looks up Latin Zhuang to find matching Han and Sawndip characters. Tone values are shown as superscripts; syllables that do not match the orthography are marked in red as “Possibly misspelled”, and missing characters are marked “Not found”. Four interface languages are available, and the last used view and language are remembered automatically.

- **Live site**: <https://siqyin.github.io/zhuang-ipa/>
- **Languages**: 中文 · Vahcuengh · English · 日本語
- **Design**: Material You bubble style inspired by Zhuang brocade and five-colour glutinous rice — brocade rose `#9B3A58`, indigo `#2F5E8E`, turmeric gold `#8A5A00`, purple `#6B4C8C`, betel-leaf green `#2E6B4F` on rice white `#FFF8F5`; ripples, sliding bubbles and springy transitions on presses and switches, with automatic dark theme
- **Phonology**: based on the general phonology and IPA correspondences presented in *Zhuang Yuwen* (《壯語文》, 1.8)
- **Lookup views**: IPA Lookup (large input area for long Latin Zhuang passages) / Character Lookup (compact search bar, Han & Sawndip ⇄ Latin Zhuang in both directions)
- **Memory**: remembers the last used lookup view and interface language

---

## Contents

1. [Features](#s1)
2. [Transcription rules](#s2)
3. [Syllable parsing and spelling errors](#s3)
4. [Interface language and memory](#s4)
5. [Layout and local preview](#s5)
6. [Regression tests](#s6)
7. [Deployment](#s7)
8. [Han & Sawndip readings and reverse lookup](#s8)
9. [Source notes](#s9)

---

<a id="s1"></a>

## 1. Features

The site is a purely static single-page application with no backend, ready to be served from GitHub Pages. It is split into two large interfaces controlled by a bubble switch at the top: the default left side is **IPA Lookup**, and the right side is **Character Lookup**.

- **Two-view switch**: IPA Lookup is shown by default on the left; clicking the switch slides to Character Lookup on the right. Each view keeps its own input and result, with a directional slide animation when switching.
- **IPA Lookup (large input area)**: enter or paste long Latin Zhuang passages (Enter to transcribe, Shift+Enter for a newline) to get IPA; tone values are shown as superscript digits, e.g. `Gou` → `[kou²⁴]`. The result card lists each syllable's spelling, IPA, tone category/value, and onset + final split.
- **Spelling check**: syllables that cannot be parsed under the orthography (e.g. `gouxx`) are marked in red with “Possibly misspelled”; all other valid syllables are still transcribed. Upper and lower case are both accepted, and joined compounds (`Bouxcuengh`, `Vahcuengh`) are segmented automatically.
- **Character Lookup (compact search bar)**: bidirectional lookup in one view — enter Chinese characters or Sawndip to list their Zhuang readings in Latin Zhuang and IPA (all readings shown); or enter Latin Zhuang (single syllable, compound or sentence) to reverse-look up every matching Han and Sawndip character syllable by syllable, with IPA and tone values. Clicking any resulting character immediately looks up its readings.
- **Simplified, traditional and variant support**: Han lookup accepts simplified, traditional, Hong Kong/Taiwan and common variant characters (e.g. `写`/`寫` → `sij`, `說`/`说` → `coh`, `羣`/`群` → `gwnz`), and normalises Unicode compatibility ideographs; characters missing from the dictionary or readings with no matching characters are marked in red.
- **Sawndip and PUA**: Sawndip (including private-use-area code points) works in both directions; PUA glyphs show their `U+XXXXX` code point.
- **Examples and copy**: click an example chip to fill and search; copy plain-text IPA, character readings or reverse-lookup results with one click.
- **Phonology chart**: the bar “Zhuang orthography ↔ IPA chart” opens a modal with bubble tabs for the full onset, final and tone tables.
- **Interface and language memory**: switching the view or choosing a language is stored in `localStorage` and restored on the next visit.

---

<a id="s2"></a>

## 2. Transcription rules

### Initials

| Zhuang | IPA | Zhuang | IPA | Zhuang | IPA | Zhuang | IPA | Zhuang | IPA | Zhuang | IPA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| b | p | mb | ɓ | m | m | f | f | v | v | qv | ʔv |
| d | t | nd | ɗ | n | n | s | θ | l | l | r | ɣ |
| c | ɕ | y | j | ny | ɲ | qy | ʄ | h | h | g | k |
| ng | ŋ | by | pj | gy | kj | my | mj | gv | kw | ngv | ŋw |

Syllables beginning with a vowel have no initial consonant (zero onset); no symbol is added, e.g. `ok` → `[ɔːk³⁵]`, `iq` → `[i³⁵]`.

### Finals

**Monophthongs**

| Zhuang | a | o | e | i | u | w |
|---|---|---|---|---|---|---|
| IPA | a | ɔ | ɛ | i | u | ɯ |

**Diphthongs**

| Zhuang | ai | oi | ei | ae | ui | wi | aw | ew | au | aeu | eu | iu | ou |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| IPA | aːi | ɔːi | ei | ai | uːi | ɯːi | aɯ | əɯ | aːu | au | ɛːu | iːu | ou |

**Nasal codas**

| Zhuang | am | aem | om | oem | em | iem | im | uem | um |
|---|---|---|---|---|---|---|---|---|---|
| IPA | aːm | am | ɔːm | ɔm | ɛːm | iːm | im | uːm | um |

| Zhuang | an | aen | on | oen | en | ien | in | uen | un | wen | wn |
|---|---|---|---|---|---|---|---|---|---|---|---|
| IPA | aːn | an | ɔːn | ɔn | ɛːn | iːn | in | uːn | un | ɯːn | ɯn |

| Zhuang | ang | aeng | ong | oeng | eng | ieng | ing | ueng | ung | weng | wng |
|---|---|---|---|---|---|---|---|---|---|---|---|
| IPA | aːŋ | aŋ | ɔːŋ | ɔŋ | ɛːŋ | iːŋ | iŋ | uːŋ | uŋ | ɯːŋ | ɯŋ |

**Stop codas** (unreleased; p, t, k mark the yin checked tone, b, d, g the yang checked tone)

| Category | Zhuang (-p / -b) | IPA | Zhuang (-t / -d) | IPA | Zhuang (-k / -g) | IPA |
|---|---|---|---|---|---|---|
| Long yin checked 35 | ap / op / ep / iep / uep | aːp ɔːp ɛːp iːp uːp | at / ot / et / iet / uet / wet | aːt ɔːt ɛːt iːt uːt ɯːt | ak / ok / ek / iek / uek / wek | aːk ɔːk ɛːk iːk uːk ɯːk |
| Short yin checked 55 | aep / oep / ip / up | ap ɔp ip up | aet / oet / eet / it / ut / wt | at ɔt ɛt it ut ɯt | aek / oek / eek / ik / uk / wk | ak ɔk ɛk ik uk ɯk |
| Long yang checked 33 | ab / ob / eb / ieb / ueb | aːp ɔːp ɛːp iːp uːp | ad / od / ed / ied / ued / wed | aːt ɔːt ɛːt iːt uːt ɯːt | ag / og / eg / ieg / ueg / weg | aːk ɔːk ɛːk iːk uːk ɯːk |
| Short yang checked 33 (or 21) | aeb / oeb / ib / ub | ap ɔp ip up | aed / oed / eed / id / ud / wd | at ɔt ɛt it ut ɯt | aeg / oeg / eeg / ig / ug / wg | ak ɔk ɛk ik uk ɯk |

### Tones

| Tone category | Spelling | Value | Example |
|---|---|---|---|
| Yin ping | unmarked | 24 | ma ‘dog’ [ma²⁴] |
| Yang ping | z | 31 | mwngz ‘you’ [mɯŋ³¹] |
| Yin shang | j | 55 | hwnj ‘ascend’ [hɯn⁵⁵] |
| Yang shang | x | 42 | max ‘horse’ [ma⁴²] |
| Yin qu | q | 35 | vaq ‘trousers’ [va³⁵] |
| Yang qu | h | 33 | dah ‘river’ [ta³³] |
| Yin ru (long) | p / t / k | 35 | bak ‘mouth’ [paːk³⁵] |
| Yin ru (short) | p / t / k | 55 | bit ‘duck’ [pit⁵⁵] |
| Yang ru (long) | b / d / g | 33 | rag ‘drag’ [ɣaːk³³] |
| Yang ru (short) | b / d / g | 33 (or 21) | dwg ‘be’ [tɯk³³] |

---

<a id="s3"></a>

## 3. Syllable parsing and spelling errors

1. Parse the onset by longest match (`ngv`, `mb`, `nd`, `ny`, `ng`, `by`, `gy`, `my`, `gv`, `qv`, `qy` take precedence over single-letter onsets).
2. The remainder is first checked as a stop final (`-p/-t/-k/-b/-d/-g`); stop finals take no tone letter, and `p/t/k` mark the yin checked tone while `b/d/g` mark the yang checked tone.
3. Otherwise, a final `z/j/x/q/h` is the tone letter and is stripped to obtain the final; no tone letter means Yin ping (value 24).
4. Both onset and final must exist in the tables; otherwise the syllable is treated as misspelled, highlighted in red with “Possibly misspelled”.
5. The input is split into words by runs of Latin letters. If a word is not a single valid syllable, dynamic programming segments it into multiple valid syllables (e.g. `Vahcuengh` → `vah` + `cuengh`). If no complete segmentation exists, the word is marked in red.
6. Spaces, punctuation and other non-Latin characters are preserved as-is.

---

<a id="s4"></a>

## 4. Interface language and memory

The interface supports four languages: **Chinese**, **Zhuang (Vahcuengh)**, **English** and **Japanese**. The order of selection is:

1. The URL parameter `?lang=zh|en|ja|za` forces a language; `?lang=auto` clears the manual choice; `?lang=debug` displays the detection trace on the page.
2. **Language memory**: a manual choice stored locally (set by the top-right switcher in `localStorage`, key `zhuang-ipa-lang`) is reused on the next visit.
3. **System language**: `navigator.languages` — Zhuang (`za`, `za-CN`, etc.) → Zhuang; Simplified Chinese, Traditional Chinese and their regional variants (`zh`, `zh-CN`, `zh-TW`, `zh-HK`, `zh-MO`, `zh-Hans`, `zh-Hant`, etc.) → Chinese; Japanese (`ja`) → Japanese.
4. **IP region** (only when the system language is not Zhuang, Chinese or Japanese): mainland China, Hong Kong, Macao, Taiwan → Chinese; Japan → Japanese; elsewhere → English. The IP lookup tries `api.country.is` first and falls back to Cloudflare `cdn-cgi/trace`.
5. **VPN detection**: if the IP region is outside Greater China but the browser timezone is still in Greater China (`Asia/Shanghai`, `Asia/Chongqing`, `Asia/Harbin`, `Asia/Urumqi`, `Asia/Kashgar`, `Asia/Hong_Kong`, `Asia/Macau`, `Asia/Taipei`), a VPN is assumed and Chinese is used as the default.
6. If nothing matches, English is the final fallback.

**Interface-state memory**: the top switch stores the current view (`ipa` or `char`) in `localStorage` under `zhuang-ipa-view`; the next visit restores that view, and the first visit defaults to the left-hand IPA Lookup. Zhuang is rarely present in system language lists, so users will usually switch to Zhuang manually from the top right.

---

<a id="s5"></a>

## 5. Layout and local preview

```text
.
├── index.html              # single-page interface
├── assets/
│   ├── style.css           # styles
│   ├── app.js              # language detection, view switch, memory, rendering and interaction
│   ├── zhuang-ipa.js       # Zhuang → IPA core (browser / Node shared)
│   └── hanzi.js            # Han / Sawndip character reading lookup core
├── data/
│   ├── i18n.js             # interface strings in four languages
│   ├── hanzi.js            # Han / Sawndip readings (~17,900 characters)
│   ├── NOTICE.txt          # data sources and licenses
│   └── LICENSE-GPL-3.0.txt # GPL-3.0 text for the upstream character table
├── tools/
│   └── build_hanzi_data.py # builds the reading data from pinned upstream tables
├── tests/
│   ├── test.cjs            # Latin Zhuang transcription regression tests
│   └── hanzi.test.cjs      # Han / Sawndip readings and reverse lookup tests
├── README.md               # Chinese
├── README.za.md            # Vahcuengh
├── README.en.md            # English
├── README.ja.md            # Japanese
└── .nojekyll
```

Local preview (no build step):

```bash
python -m http.server 8080
# open http://localhost:8080/?lang=en
```

> Locally or offline, if the system language is not Zhuang, Chinese or Japanese, the page falls back to English; use `?lang=zh`, `?lang=ja` or `?lang=za` to force a language.

---

<a id="s6"></a>

## 6. Regression tests

The transcription core and the character lookup core both load under Node.js. The Latin tests cover every initial, every final, all ten tone categories, case-insensitivity, compound segmentation and invalid-syllable detection; the Han & Sawndip tests cover reading lookup, Latin-to-character reverse lookup, simplified/traditional/variant fallback, PUA characters, unlisted characters, and that every dictionary reading parses as IPA:

```bash
node tests/test.cjs
# All tests passed (306 checks).
node tests/hanzi.test.cjs
# All Hanzi tests passed (45 checks).
```

To rebuild the reading data (requires Node.js; downloads pinned upstream tables and drops non-standard readings):

```bash
python tools/build_hanzi_data.py
```

---

<a id="s7"></a>

## 7. Deployment

The site is purely static and is published directly from the root of the `main` branch via GitHub Pages at <https://siqyin.github.io/zhuang-ipa/>.

---

<a id="s8"></a>

## 8. Han & Sawndip readings and reverse lookup

The **Character Lookup** view works in both directions:

- **Han / Sawndip → Zhuang readings**: enter Chinese characters or Sawndip (ancient Zhuang square characters) to list, character by character, the Zhuang readings recorded in the dictionary, each with Latin Zhuang and IPA (tone value as a superscript). All readings are shown when a character has more than one (e.g. `眉` → `meiz`/`miz`).
- **Latin Zhuang → Han / Sawndip (reverse lookup)**: enter Latin Zhuang (a single syllable, joined compound or full sentence); the input is segmented into syllables and every Han or Sawndip character with a matching reading is listed, with IPA and tone values for each syllable. Clicking a resulting character immediately switches to its forward reading lookup. Syllables with no matching characters or invalid spelling are marked “Not found” or “Possibly misspelled”.
- **Coverage**: 17,901 character entries and 23,904 readings; the reverse index covers every character-reading pair, and 598 additional variant fallbacks are precomputed for characters not directly listed.
- **Simplified, traditional and variants**: OpenCC simplified/traditional, Hong Kong and Taiwan variant pairs form equivalence classes, so simplified, traditional and variant inputs all resolve (e.g. `写`→`寫`→`sij`, `說`→`说`→`coh`, `裡`→`裏`/`里`, `羣`→`群`→`gwnz`); Unicode compatibility ideographs are normalised with NFKC.
- **Sawndip and PUA**: some Sawndip glyphs are encoded in the Unicode Private Use Area (PUA) by fonts; the table includes those PUA code points. Result cards show their code point as `U+XXXXX` and the tag “Private-use character”. Characters not in the table are marked in red as “Not found”.
- **Sources and licenses** (see `data/NOTICE.txt`):
  - [DracoLoong/sawndip-tables](https://github.com/DracoLoong/sawndip-tables): Sawndip character table (GPL-3.0), compiled mainly from the *Sawndip Sawdenj* (《古壯字字典》);
  - [laubonghaudoi/Chinese_Rime](https://github.com/laubonghaudoi/Chinese_Rime) `sawndip.dict.yaml`: Sawndip pinyin input table (CC-BY-4.0, Jerry You / CCAMC);
  - [BYVoid/OpenCC](https://github.com/BYVoid/OpenCC): simplified/traditional and regional variant tables (Apache-2.0).
- `tools/build_hanzi_data.py` downloads the pinned commits of these sources, merges and deduplicates the readings, validates them, and writes `data/hanzi.js`; `assets/hanzi.js` builds the reverse index at load time. This project is not affiliated with the upstream sources.

---

<a id="s9"></a>

## 9. Source notes

- The phonology and IPA correspondences follow the general phonology in *Zhuang Yuwen* (《壯語文》, 1.8). Tone values follow the book's tone chart: Yin ping 24, Yang ping 31, Yin shang 55, Yang shang 42, Yin qu 35, Yang qu 33; long yin checked 35, short yin checked 55; long yang checked 33, short yang checked 33 (the book also notes 21 as a variant for short yang checked).
- The book keeps some distinctions that official Zhuang merges; this transcriber supports them as well: `qv` = [ʔv] (officially `v`), `qy` = [ʄ] (officially `y`), `weng` = [ɯːŋ] (officially `ieng`), `wek/weg` = [ɯːk] (officially `iek/ieg`), `eet/eed` = [ɛt] and `eek/eeg` = [ɛk] (officially mostly merged into `aet/aed`, `aek/aeg`). Thus `qvax` transcribes to `[ʔva⁴²]` and `bwengz` to `[pɯːŋ³¹]`, while the official spellings `vax` and `biengz` also work.
- `s` is recorded as [θ] (the book notes some dialects use [ɬ] or [s]); `r` as [ɣ]; `c` as [ɕ]; `v` as [v] (some dialects [w]); `h` as [h].
- Example words are taken from the book's illustrations: `ma` (dog), `mwngz` (you), `hwnj` (ascend), `max` (horse), `vaq` (trousers), `dah` (river), `bak` (mouth), `bit` (duck), `rag` (drag), `dwg` (be).
