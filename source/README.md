# 元素教室

在瀏覽器中探索 3D 化學教室、操作實驗台並查詢全部 118 種元素。場景、光源、陰影與原子示意模型由 Three.js 即時繪製，提示音與掃描器運轉音由 Web Audio API 合成。

## 本機開發

使用 Node.js 22.12 以上版本。在專案根目錄執行以下指令，再開啟終端機顯示的 `Local` 網址。

```sh
npm ci
npm run dev
```

同一區網的手機可用來檢查版面與觸控。執行 `npm run dev -- --host 0.0.0.0`，再於手機開啟終端機顯示的 `Network` 網址。

## 安裝與離線使用

以正式建置預覽 PWA，或使用 GitHub Pages 的 HTTPS 網址。瀏覽器允許 Service Worker 在 HTTPS 與本機 `localhost` 環境運作。

```sh
npm run build
npm run preview
```

1. 首次開啟頁面時保持連線，等頁首顯示「可離線使用」。Service Worker 會快取 `index.html`、3D 程式、週期表資料、圖示與字型。
2. 在支援安裝的瀏覽器點「安裝教室」，或從瀏覽器選單安裝。在 iPhone 或 iPad 的 Safari 中點「分享」→「加入主畫面」。安裝後首次從主畫面開啟時，也請確認已顯示「可離線使用」。
3. 關閉網路後重新開啟教室。場景、元素搜尋與操作音效可離線使用。原子量參考連結需連線開啟。

每次建置會依檔案內容建立快取版本。發佈新版後，關閉所有仍開著的教室分頁與已安裝的教室視窗，再重新開啟，即可讓已下載的更新接手。

## 操作

- 桌面並排顯示教室與元素資料，手機將操作面板移到場景下方。較窄的螢幕可在週期表區域內橫向滑動。
- 桌面拖曳旋轉，滾輪縮放。手機單指旋轉、雙指捏合縮放。按「全景」可回到起始視角。
- 教室模型上的標記對應老師、元素展示牆和原子實驗台。可切換老師講解、在牆面上選元素，或移動燒瓶並啟動掃描器。
- 聚焦場景後可用方向鍵旋轉，`+`／`-` 縮放，`Home` 回全景。按 `/` 快速進入搜尋框。
- 音效預設關閉。按頁首音效按鈕後，瀏覽器會播放互動提示音與掃描器運轉音。

3D 場景需要 WebGL 2。週期表與老師的文字導覽也可獨立使用。畫面中的原子軌跡和掃描訊號為教學示意。原子量採用簡表數值，沒有標準原子量的元素以「—」標示。[CIAAW 簡表](https://www.ciaaw.org/abridged-atomic-weights.htm)

## 上傳 GitHub 與部署 Pages

`element-lab-github.zip` 的外層是可直接發佈的網站，`source/` 是可編輯的專案。若使用 ZIP，請依解壓後最外層的 README 發佈。下列 GitHub Actions 步驟適用於獨立上傳這份原始碼的情況。

1. 建立 GitHub 儲存庫。將本原始碼目錄內的檔案放在儲存庫根目錄，保留 `.github/workflows/pages.yml` 和 `.gitignore`。
2. 將專案提交並推送至 `main` 分支。已包含 `package-lock.json`，供 GitHub Actions 使用 `npm ci` 安裝相同版本的套件。
3. 在儲存庫開啟 **Settings → Pages**，將 **Build and deployment → Source** 設為 **GitHub Actions**。
4. 在 **Actions** 開啟 **Deploy Element Lab to GitHub Pages**，點 **Run workflow** 進行首次部署。之後推送至 `main` 會自動建置與部署。
5. 從 **Settings → Pages** 開啟網站。工作流程發佈 `dist/`，以其中的 `index.html` 供應首頁。相對路徑適用於網站根目錄與 `/儲存庫名稱/` 子路徑。[GitHub Pages 工作流程說明](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

如使用 Git 命令，可在解壓後的專案根目錄執行，並以自己的 GitHub 帳號與儲存庫名稱替換網址。

```sh
git init -b main
git add .
git commit -m "Add Element Lab"
git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
git push -u origin main
```

### 頁面只顯示文字或停在「載入場景」

如果上線首頁的原始碼仍含有 `/src/main.js` 或 `%BASE_URL%`，表示 GitHub Pages 發佈了 Vite 的原始首頁。請在 GitHub 確認 `main` 分支內看得到 `.github/workflows/pages.yml`。用瀏覽器上傳時，可透過 **Add file → Create new file**，輸入完整路徑 `.github/workflows/pages.yml`，貼上專案內該檔的內容並提交。接著選擇 **Settings → Pages → Source → GitHub Actions**，執行部署工作流程。

### 從分支直接發佈靜態版本

使用已建置的 `element-lab-github-pages.zip`。解壓後，將 `index.html`、`assets/`、`icons/`、`manifest.webmanifest`、`sw.js` 與空白檔 `.nojekyll` 放在 `gh-pages` 分支根目錄。再到 **Settings → Pages** 選擇 **Deploy from a branch → gh-pages → /(root)**。原始碼可在 `main` 繼續維護。自行重建靜態版時，執行 `npm run build`，取用 `dist/` 內的檔案並加上 `.nojekyll`。[GitHub Pages 分支發佈說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 檔案架構

```text
.
├── index.html                    首頁與操作介面
├── README.md
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
├── .github/
│   └── workflows/
│       └── pages.yml              GitHub Pages 建置與部署
├── public/
│   ├── manifest.webmanifest       安裝名稱、圖示與啟動範圍
│   └── icons/
│       ├── icon-180.png
│       ├── icon-192.png
│       ├── icon-512.png
│       └── icon-maskable-512.png
├── scripts/
│   ├── build-sw.mjs               建立離線檔案清單與快取版本
│   └── classroom-fonts.mjs        選取教室所需的字型資源
└── src/
    ├── main.js                    介面與互動
    ├── style.css                  桌面、平板及手機版面
    ├── data.js                    118 種元素資料
    ├── room.js                    教室模型
    ├── scene.js                   3D 鏡頭、手勢與動畫
    ├── audio.js                   音效
    ├── pwa.js                     安裝提示與離線狀態
    └── sw.js                      Service Worker 範本
```
