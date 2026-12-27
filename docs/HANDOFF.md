# pt-imi-calc 接手紀錄

## 專案定位與發布狀態

- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 `data-region="PT"`（Portugal）。
- **版本狀態**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字 `v001 · Beta by TaiOne`）。
- **GH 單線發布狀態（R162 / R181）**：已完成全套硬防線驗收、評審團 2.1 閉環、Local 清單登記與乾淨本機 `git commit`，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。

## 法規常數與適用範圍（`LAW_META` / R130）

- `calc.js` 匯出標準 `LAW_META`：`{ region: 'PT', taxYear: '2025-2026', effectiveFrom: '2025-01-01', reviewDue: '2027-01-01', authority: 'Autoridade Tributária e Aduaneira (AT) — CIMI & EBF', officialUrl: 'https://info.portaldasfinancas.gov.pt/' }`。
- 超過 `reviewDue`（2027-01-01）時自動於頁首下方顯示低調黃色警示條 `#lawAlertBanner`，同時保持開放試算。
- 介面結果區與「？」彈窗皆具備免責三要素；純個人試算工具依 `R053` 將 `#share` 置於「？」彈窗頂端，依 `R127` 將 `#language`（`[pt, en]`）收折於「？」彈窗頂端，`#moreApps` 依 `R110` 只放「？」彈窗底部。

## 自動化硬防線與獨立「評審團 2.1」驗收紀錄

- **單元與架構測試**：`node --test tools/verify.mjs` **21/21 pass**（含 `LAW_META`、`isLawReviewDue` 跨年測試、IMI 0.30%–0.45%、IMI Familiar €30/€70/€140 與 €0 下限、3 年自住免稅 VPT ≤ €125k / 所得 ≤ €153.3k 邊界、AIMI 累進級距與企業 0.40%、CIMI Art. 120.º 分期整數歐分餘數守恆、CSV BOM＋公式跳脫、`[pt, en]` 回退與 18 語公開名稱檢查）。
- **靜態規範掃描**：`node ../webapp-kit/tools/stability-lint.mjs pt-imi-calc --strict` **0 error(s), 0 warn(s)**。
- **混沌煙霧測試**：`node ../webapp-kit/tools/stability-smoke.mjs pt-imi-calc` **8/8 gates PASS**。
- **獨立唯讀評審團 2.1（Round 2）**：**94 / 100**（0 P0 / 0 P1；7/7 合規底線 PASS）。
  - 桌機 `1280×800`：`scrollWidth=1280`, `scrollHeight=800`, `shRatio=1.00`, `rightColScrollHeight=612 === rightColClientHeight=612`（零外層與內層捲軸）, `headerHeight=44px`。
  - 手機 `390×844`（Inputs / Results）：`scrollWidth=390`, `shRatio=1.22 / 1.35`, `headerHeight=44px`。
  - Round 2 後補齊 1 行非阻塞 P2 微調（`.schedule-list li` 加 `justify-content: space-between;` 使 3 張分期卡片金額水平齊底），並已重新執行 `prepare-preview.mjs`、`verify.mjs`、`stability-lint.mjs --strict` 與 `stability-smoke.mjs` 複驗全綠。

## 公開清單 18 語系一句話自然簡介草稿（R040）

- `en`: Calculate Portugal annual IMI property tax, IMI Familiar child deductions, 3-year primary home exemption, and AIMI surcharge locally.
- `zh-TW`: 在本機試算葡萄牙年度房產稅 IMI、子女減免、3 年自住免稅門檻與 AIMI 附加稅。
- `zh-CN`: 在本机试算葡萄牙年度房产税 IMI、子女减免、3 年自住免税门槛与 AIMI 附加税。
- `ja`: ポルトガルの年間不動産税 IMI、扶養控除、3年免税枠、AIMI 付加税をローカルで試算します。
- `ko`: 포르투갈 연간 부동산세 IMI, 자녀 공제, 3년 거주 면세 및 AIMI 추가세를 기기에서 계산합니다.
- `es`: Calcula el IMI anual en Portugal, deducción familiar, exención de 3 años y recargo AIMI sin subir datos.
- `pt`: Simule localmente o IMI anual em Portugal, IMI Familiar, isenção de 3 anos para HPP e AIMI.
- `fr`: Calculez localement l'IMI annuel au Portugal, la déduction familiale, l'exonération de 3 ans et l'AIMI.
- `de`: Berechnet die jährliche portugiesische Grundsteuer IMI samt Familienabzug, 3-Jahres-Befreiung und AIMI lokal.
- `it`: Calcola localmente l'IMI annuale in Portogallo, la detrazione familiare, l'esenzione triennale e l'AIMI.
- `ru`: Локальный расчёт налога IMI в Португалии, семейного вычета, 3-летней льготы и надбавки AIMI.
- `tr`: Portekiz yıllık IMI emlak vergisi, aile indirimi, 3 yıllık muafiyet ve AIMI ek vergisini yerel hesaplayın.
- `ar`: احسب ضريبة العقار السنوية IMI في البرتغال والخصم العائلي وإعفاء 3 سنوات ورسوم AIMI محلياً.
- `hi`: पुर्तगाल के वार्षिक IMI संपत्ति कर, पारिवारिक छूट, 3-वर्षीय छूट और AIMI अधिभार की स्थानीय गणना करें।
- `bn`: পর্তুগালের বার্ষিক IMI সম্পত্তি কর, পারিবারিক ছাড়, ৩ বছরের অব্যাহতি ও AIMI সারচার্জ স্থানীয়ভাবে হিসাব করুন।
- `id`: Hitung pajak properti tahunan IMI Portugal, potongan keluarga, bebas pajak 3 tahun, dan AIMI secara lokal.
- `vi`: Tính thuế bất động sản IMI hằng năm tại Bồ Đào Nha, giảm trừ gia đình, miễn 3 năm và phụ thu AIMI ngoại tuyến.
- `th`: คำนวณภาษีอสังหาริมทรัพย์ IMI ประจำปีของโปรตุเกส ลดหย่อนบุตร ยกเว้น 3 ปี และภาษี AIMI แบบออฟไลน์

## 待辦（轉正前）

- 摘除 `Beta` 轉正式版前，依 `languages.md` 補齊 `locales.js` 全 18 語系 UI 並通過 `PERSONA-QA.md` 五角色黑盒驗貨。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T19:06:20.800Z
- **GitHub 儲存庫**：https://github.com/peterkuo/pt-imi-calc（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/pt-imi-calc/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs pt-imi-calc --sync --queue` 投遞至 `webApps` 待合批收錄。
