# 元素教室｜GitHub Pages 發佈包

可安裝並離線使用的 3D 化學教室，包含可搜尋的 118 元素週期表。首頁 `index.html` 已建置完成，頂層的 `assets/` 包含網頁樣式、字型與 Three.js 程式。

## 更新 GitHub Pages

1. 將新版 `element-lab-github.zip` 解壓到新的資料夾。
2. 在 GitHub 開啟 `main` 分支的 **Add file → Upload files**，將解壓後最外層的檔案與資料夾一起上傳。確認新 `index.html` 覆蓋儲存庫根目錄的同名檔案，且 `assets/` 和 `icons/` 與首頁同層。
3. 在 **Settings → Pages** 使用 **Deploy from a branch → main → /(root)**。上傳提交後，等 **Actions** 內的 `pages build and deployment` 完成，再開啟網站。[GitHub Pages 分支發佈說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

發佈後若要核對版本，可查看首頁原始碼。已建置的首頁會從 `./assets/` 載入 JavaScript 與 CSS，並使用 `./manifest.webmanifest`。首次連線開啟時，等頁面顯示「可離線使用」即可離線重開教室。

## 編輯與重新建置

`source/` 內有完整 Vite 原始碼。在 `source/` 中使用 Node.js 22.12 以上版本。

```sh
cd source
npm ci
npm run build
npm run preview
```

更新網站時，將 `source/dist/` 內的新版 `index.html`、`assets/`、`icons/`、`manifest.webmanifest` 和 `sw.js` 放到發佈根目錄。其他開發步驟見 [開發說明](source/README.md)。

## 檔案架構

```text
.
├── index.html                已建置的首頁
├── assets/                   JavaScript、CSS、字型
├── icons/                    網站與 PWA 圖示
├── manifest.webmanifest      PWA 安裝資訊
├── sw.js                     離線快取
├── .nojekyll                 靜態網站發佈設定
├── README.md
├── licenses/                 隨網站分發的第三方授權
└── source/                   完整可編輯原始碼、建置設定與開發說明
```
