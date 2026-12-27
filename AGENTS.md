# pt-imi-calc 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes pt-imi-calc`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- App 交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`、`node ../webapp-kit/tools/stability-lint.mjs pt-imi-calc --strict` 與 `node ../webapp-kit/tools/stability-smoke.mjs pt-imi-calc`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。
- 明確同意 Git 與 GH 後才依共用流程存檔並發布。乾淨的 main 依 `R162`／`R181` 走單線發布流程。

## 本專案特有規格與核准例外

- **(A) 類硬法規／硬格式地區限定（`PT`）**：
  - 地區代碼（ISO 3166-1 alpha-2）：`PT`（`index.html` 標註 `data-region="PT"`，公開清單 `webApps` 標記 `data-region="PT"`）。
  - 依據葡萄牙 2025–2026《市政房產稅法》（CIMI Art. 112.º、112.º-A、120.º、135.º-A–135.º-H）與《稅收優惠法規》（EBF Art. 46.º）打造，涵蓋 IMI（0.30%–0.45%）、IMI Familiar 子女減免（€30 / €70 / €140）、3 年自住免稅（VPT ≤ €125,000 且家戶總所得 ≤ €153,300）與 AIMI（> €600,000 / €1,200,000），純邏輯檔 `calc.js` 匯出 `LAW_META` 並具 `reviewDue` 跨年度黃條機制與免責三要素。
- **介面語系豁免（Beta／(A) 類地區限定）**：
  - 依 `webapp-kit/languages.md`「(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款」，Beta 期內文 UI 僅提供葡萄牙文（`pt`）與英文（`en`），其餘語系自動回退至 `en`（`pt-*` 回退至 `pt`），`#language` 依 `R127` 收折於「？」說明彈窗頂端。
  - `tools/directory-names.json` 已完整維護全部 18 語系簡短公開名稱，轉正摘除 `Beta` 前須補齊全 18 語系 UI 並通過 Persona QA。
- **Beta 發表標記**：目前為 `v001 · Beta`（`version.js` 維持嚴格三位數 `const RELEASE = 'v001';`，頁首純文字顯示 `v001 · Beta by TaiOne`）。
