[**中文**](README.md) ｜ [Vahcuengh](README.za.md) ｜ [English](README.en.md) ｜ [日本語](README.ja.md)

# 壯語國際音標轉寫器 · zhuang-ipa

> 輸入拉丁壯文，點擊「轉寫」，即得對應的國際音標（IPA）。聲調以調值標於右上角；無法對應正字法的音節會標紅，並提示「可能書寫有誤」。介面備有中文、Vahcuengh（壯語）、English、日本語四版，依系統語言與 IP 地區自動判定，亦可於右上角手動切換。

- **線上網址**：<https://siqyin.github.io/zhuang-ipa/>
- **介面語言**：中文 · Vahcuengh · English · 日本語
- **設計**：Material You 氣泡風格，配色取壯錦與五色糯米飯意象——壯錦玫紅 `#9B3A58`、藍靛 `#2F5E8E`、薑黃 `#8A5A00`、紫蕃 `#6B4C8C`、柊葉綠 `#2E6B4F`，米白底 `#FFF8F5`；按鈕與切換帶有漣漪、滑動氣泡與彈性動畫，並跟隨系統深色主題
- **音系依據**：《壯語文》（1.8）所載通用音系與國際音標對照
- **輸入相容**：拉丁壯文大小寫皆可；連寫詞自動切分為音節

---

## 目錄

1. [線上功能](#s1)
2. [轉寫規則](#s2)
3. [音節判定與書寫錯誤](#s3)
4. [介面語言判定](#s4)
5. [目錄結構與本機預覽](#s5)
6. [回歸測試](#s6)
7. [部署](#s7)
8. [音系依據與附註](#s8)

---

<a id="s1"></a>

## 一、線上功能

本站為純靜態單頁網站，無後端服務，可直接部署於 GitHub Pages。

- **壯文轉寫**：在輸入框輸入拉丁壯文，點擊「轉寫」或按 Enter，即輸出對應的國際音標；每個音節的調值以頂標數字標示，例如 `Gou` → `[kou²⁴]`。
- **音節對照**：結果卡片逐音節列出壯文原文、IPA、調類與調值，以及聲母與韻母的拆解。
- **書寫檢查**：無法對應正字法的音節（例如 `gouxx`）會在結果行標紅，並於該處及音節對照中提示「可能書寫有誤」；其餘合法音節仍正常轉寫。
- **大小寫相容**：`Gou`、`GOU`、`gou` 均轉寫為 `kou²⁴`；連寫詞（如 `Bouxcuengh`、`Vahcuengh`）會自動切分為音節。
- **範例一鍵填入**：點擊範例即可帶入輸入框並轉寫。
- **音系對照表**：點擊「壯語正字法與國際音標對照表」，可以氣泡分頁切換檢視完整聲母、韻母與聲調表。
- **複製結果**：可一鍵複製純文字 IPA 結果。

---

<a id="s2"></a>

## 二、轉寫規則

### 聲母

| 壯文 | IPA | 壯文 | IPA | 壯文 | IPA | 壯文 | IPA | 壯文 | IPA | 壯文 | IPA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| b | p | mb | ɓ | m | m | f | f | v | v | qv | ʔv |
| d | t | nd | ɗ | n | n | s | θ | l | l | r | ɣ |
| c | ɕ | y | j | ny | ɲ | qy | ʄ | h | h | g | k |
| ng | ŋ | by | pj | gy | kj | my | mj | gv | kw | ngv | ŋw |

音節以元音開頭時無聲母（零聲母），轉寫時不加符號，例如 `ok` → `[ɔːk³⁵]`、`iq` → `[i³⁵]`。

### 韻母

**單元音**

| 壯文 | a | o | e | i | u | w |
|---|---|---|---|---|---|---|
| IPA | a | ɔ | ɛ | i | u | ɯ |

**雙元音**

| 壯文 | ai | oi | ei | ae | ui | wi | aw | ew | au | aeu | eu | iu | ou |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| IPA | aːi | ɔːi | ei | ai | uːi | ɯːi | aɯ | əɯ | aːu | au | ɛːu | iːu | ou |

**鼻音韻尾**

| 壯文 | am | aem | om | oem | em | iem | im | uem | um |
|---|---|---|---|---|---|---|---|---|---|
| IPA | aːm | am | ɔːm | ɔm | ɛːm | iːm | im | uːm | um |

| 壯文 | an | aen | on | oen | en | ien | in | uen | un | wen | wn |
|---|---|---|---|---|---|---|---|---|---|---|---|
| IPA | aːn | an | ɔːn | ɔn | ɛːn | iːn | in | uːn | un | ɯːn | ɯn |

| 壯文 | ang | aeng | ong | oeng | eng | ieng | ing | ueng | ung | weng | wng |
|---|---|---|---|---|---|---|---|---|---|---|---|
| IPA | aːŋ | aŋ | ɔːŋ | ɔŋ | ɛːŋ | iːŋ | iŋ | uːŋ | uŋ | ɯːŋ | ɯŋ |

**塞音韻尾**（韻尾不爆破；p、t、k 為陰入，b、d、g 為陽入）

| 類別 | 壯文（-p / -b） | IPA | 壯文（-t / -d） | IPA | 壯文（-k / -g） | IPA |
|---|---|---|---|---|---|---|
| 長陰入 35 | ap / op / ep / iep / uep | aːp ɔːp ɛːp iːp uːp | at / ot / et / iet / uet / wet | aːt ɔːt ɛːt iːt uːt ɯːt | ak / ok / ek / iek / uek / wek | aːk ɔːk ɛːk iːk uːk ɯːk |
| 短陰入 55 | aep / oep / ip / up | ap ɔp ip up | aet / oet / eet / it / ut / wt | at ɔt ɛt it ut ɯt | aek / oek / eek / ik / uk / wk | ak ɔk ɛk ik uk ɯk |
| 長陽入 33 | ab / ob / eb / ieb / ueb | aːp ɔːp ɛːp iːp uːp | ad / od / ed / ied / ued / wed | aːt ɔːt ɛːt iːt uːt ɯːt | ag / og / eg / ieg / ueg / weg | aːk ɔːk ɛːk iːk uːk ɯːk |
| 短陽入 33（或 21） | aeb / oeb / ib / ub | ap ɔp ip up | aed / oed / eed / id / ud / wd | at ɔt ɛt it ut ɯt | aeg / oeg / eeg / ig / ug / wg | ak ɔk ɛk ik uk ɯk |

### 聲調

| 調類 | 調號 | 調值 | 範例 |
|---|---|---|---|
| 陰平 | 不標 | 24 | ma 狗 [ma²⁴] |
| 陽平 | z | 31 | mwngz 你 [mɯŋ³¹] |
| 陰上 | j | 55 | hwnj 上 [hɯn⁵⁵] |
| 陽上 | x | 42 | max 馬 [ma⁴²] |
| 陰去 | q | 35 | vaq 褲 [va³⁵] |
| 陽去 | h | 33 | dah 河 [ta³³] |
| 陰入（長） | p / t / k | 35 | bak 嘴 [paːk³⁵] |
| 陰入（短） | p / t / k | 55 | bit 鴨 [pit⁵⁵] |
| 陽入（長） | b / d / g | 33 | rag 拖 [ɣaːk³³] |
| 陽入（短） | b / d / g | 33（或 21） | dwg 是 [tɯk³³] |

---

<a id="s3"></a>

## 三、音節判定與書寫錯誤

1. 以最長匹配解析聲母（`ngv`、`mb`、`nd`、`ny`、`ng`、`by`、`gy`、`my`、`gv`、`qv`、`qy` 優先於單字母聲母）。
2. 其餘部分先檢查是否為塞音韻尾（`-p/-t/-k/-b/-d/-g`）；塞音韻尾不另帶調號，`p/t/k` 為陰入，`b/d/g` 為陽入。
3. 若非塞音韻尾，則末尾 `z/j/x/q/h` 為聲調字母，去之得韻母；無調號者為陰平（調值 24）。
4. 聲母與韻母均須在表中；否則該音節視為書寫有誤，標紅並提示「可能書寫有誤」。
5. 整段輸入以連續拉丁字母切分為詞；若整個詞不是單一合法音節，會以動態規劃切分為多個合法音節（如 `Vahcuengh` → `vah` + `cuengh`）。若無法完全切分，該詞標紅。
6. 空白、標點與其他非拉丁字母字元原樣保留。

---

<a id="s4"></a>

## 四、介面語言判定

介面支援四種語言：**中文**、**Vahcuengh（壯語）**、**English**、**日本語**。判定順序如下：

1. 網址參數 `?lang=zh|en|ja|za` 可強制指定；`?lang=auto` 清除手動設定；`?lang=debug` 於頁面顯示判定過程。
2. 本機儲存之手動選擇（右上角切換後寫入 `localStorage`）。
3. **系統語言**：`navigator.languages` 中凡壯語（`za`、`za-CN` 等）接壯語；簡體中文、繁體中文及其各地變體（`zh`、`zh-CN`、`zh-TW`、`zh-HK`、`zh-MO`、`zh-Hans`、`zh-Hant` 等）接中文；日語（`ja`）接日本語。
4. **IP 地區**（僅於系統語言非壯語、非中文、非日語時啟用）：中國大陸、香港、澳門、臺灣 → 中文；日本 → 日本語；其餘 → English。IP 查詢先試 `api.country.is`，失敗時改試 Cloudflare `cdn-cgi/trace`。
5. **VPN 偵測**：若 IP 地區不在中港臺澳，但瀏覽器時區仍屬大中華區（`Asia/Shanghai`、`Asia/Chongqing`、`Asia/Harbin`、`Asia/Urumqi`、`Asia/Kashgar`、`Asia/Hong_Kong`、`Asia/Macau`、`Asia/Taipei`），視為使用 VPN，預設中文。
6. 以上皆無法判定時，以 English 兜底。

壯語通常不會出現在系統語言清單中，多數時候需由使用者於右上角手動切換至壯語。

---

<a id="s5"></a>

## 五、目錄結構與本機預覽

```text
.
├── index.html            # 單頁介面
├── assets/
│   ├── style.css         # 介面樣式
│   ├── app.js            # 語言判定、渲染與互動
│   ├── zhuang-ipa.js     # 壯文 → IPA 轉寫核心（瀏覽器／Node 共用）
│   ├── logo.svg          # 八角花標誌
│   └── favicon.svg
├── data/
│   └── i18n.js           # 四語介面文字
├── tests/
│   └── test.cjs          # 回歸測試
├── README.md             # 中文
├── README.za.md          # Vahcuengh
├── README.en.md          # English
├── README.ja.md          # 日本語
└── .nojekyll
```

本機預覽（無需建置）：

```bash
python -m http.server 8080
# 開啟 http://localhost:8080/?lang=zh
```

> 本機或離線環境下，系統語言若未命中壯語／中文／日語，會直接以 English 兜底；可用 `?lang=zh` 等方式指定語言。

---

<a id="s6"></a>

## 六、回歸測試

轉寫核心同時支援 Node.js 載入，測試涵蓋全部聲母、全部韻母、十個調類、大小寫、連寫詞切分與無效音節判定：

```bash
node tests/test.cjs
# All tests passed (306 checks).
```

---

<a id="s7"></a>

## 七、部署

本站為純靜態網站，直接由 GitHub Pages 自 `main` 分支根目錄發布，網址為 <https://siqyin.github.io/zhuang-ipa/>。

---

<a id="s8"></a>

## 八、音系依據與附註

- 音系與國際音標對照依據《壯語文》（1.8）所載通用音系整理；聲調調值依書中「壯語調值豎標圖」：陰平 24、陽平 31、陰上 55、陽上 42、陰去 35、陽去 33；陰入長 35、短 55；陽入長 33、短 33（書中並註短陽入亦可讀 21）。
- 書中保留部分與官方壯文不同的區分，本轉寫器一併支援：例如 `qv` 讀 [ʔv]（官方併入 `v`）、`qy` 讀 [ʄ]（官方併入 `y`）、`weng` 讀 [ɯːŋ]（官方併入 `ieng`）、`wek/weg` 讀 [ɯːk]（官方併入 `iek/ieg`）、`eet/eed` 讀 [ɛt]、`eek/eeg` 讀 [ɛk]（官方多併入 `aet/aed`、`aek/aeg`）。因此 `qvax` 轉寫為 `[ʔva⁴²]`，`bwengz` 轉寫為 `[pɯːŋ³¹]`，而官方拼法 `vax`、`biengz` 亦可正常轉寫。
- `s` 依書中記為 [θ]（書中並註部分方言讀 [ɬ] 或 [s]）；`r` 記為 [ɣ]；`c` 記為 [ɕ]；`v` 記為 [v]（部分方言讀 [w]）；`h` 記為 [h]。
- 範例詞彙取自《壯語文》各部分例字，如 `ma`（狗）、`mwngz`（你）、`hwnj`（上）、`max`（馬）、`vaq`（褲）、`dah`（河）、`bak`（嘴）、`bit`（鴨）、`rag`（拖）、`dwg`（是）。
