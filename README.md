# PDF 查詢系統 - 支援標註與分享

一個功能完整的 PDF 閱讀器，支援螢光筆標註、頁面旋轉、縮放、拖曳平移等功能，並可儲存標註與分享。

## 🚀 功能特色

### 📖 PDF 閱讀功能
- **多頁瀏覽**：支援上一頁/下一頁切換
- **頁面跳轉**：直接輸入頁碼快速跳轉
- **縮放控制**：放大/縮小/適合寬度
- **頁面旋轉**：左轉/右轉 90 度
- **拖曳平移**：放大後可用滑鼠拖曳移動畫面

### 🖍️ 標註功能
- **螢光筆標註**：點擊螢光筆按鈕進入標註模式
- **拖曳標註**：在 PDF 上拖曳滑鼠畫出高亮區塊
- **標註列表**：右側側邊欄顯示所有標註
- **清除標註**：一鍵清除當前頁面所有標註

### 💾 資料管理
- **本地儲存**：標註資料自動儲存到 localStorage
- **資料載入**：重新整理頁面自動載入已儲存標註
- **分享功能**：產生包含標註的分享連結

## 🛠️ 技術架構

### 前端技術
- **HTML5**：語義化結構，響應式設計
- **CSS3**：現代化樣式，漸層背景，動畫效果
- **JavaScript ES6+**：模組化程式碼，事件驅動
- **PDF.js**：Mozilla 開源 PDF 渲染引擎

### 核心模組

#### 1. PDF 渲染模組
```javascript
// PDF.js 設定與初始化
const pdfjsLib = window['pdfjs-dist/build/pdf'];
pdfjsLib.GlobalWorkerOptions.workerSrc = '...';

// 頁面渲染
function renderPage(num) {
    // 根據縮放與旋轉參數渲染 PDF
    const viewport = page.getViewport({ scale: scale, rotation: rotation });
    // 同步容器尺寸
    // 渲染 canvas
}
```

#### 2. 縮放控制模組
```javascript
// 縮放功能
zoomInBtn.addEventListener('click', function() {
    scale = Math.min(scale + 0.1, 3.0); // 最大 300%
    queueRenderPage(currentPage);
});

// 適合寬度
fitWidthBtn.addEventListener('click', function() {
    // 計算適合容器的縮放比例
    scale = containerWidth / viewport.width;
});
```

#### 3. 旋轉控制模組
```javascript
// 旋轉功能
rotateLeftBtn.addEventListener('click', function() {
    rotation = (rotation - 90 + 360) % 360; // 逆時針
    queueRenderPage(currentPage);
});

// 旋轉時同步容器尺寸
pdfViewer.style.width = canvas.width + 'px';
pdfViewer.style.height = canvas.height + 'px';
```

#### 4. 拖曳平移模組
```javascript
// 滑鼠拖曳事件
pdfViewer.addEventListener('mousedown', function(e) {
    if (highlightMode) return; // 螢光筆模式不啟用拖曳
    isPanning = true;
    // 記錄起始座標與捲動位置
});

// 拖曳移動
window.addEventListener('mousemove', function(e) {
    if (!isPanning) return;
    // 計算偏移量並調整捲動位置
    pdfContainer.scrollLeft = scrollStartX - dx;
    pdfContainer.scrollTop = scrollStartY - dy;
});
```

#### 5. 標註系統模組
```javascript
// 螢光筆模式切換
highlightBtn.addEventListener('click', () => {
    highlightMode = !highlightMode;
    highlightBtn.classList.toggle('active', highlightMode);
});

// 標註座標計算（以 canvas 為基準）
highlightLayer.addEventListener('mouseup', (e) => {
    const rect = canvas.getBoundingClientRect();
    // 計算百分比座標
    const left = Math.min(startX, endX) * 100;
    const top = Math.min(startY, endY) * 100;
    // 儲存標註資料
    annotations.push({ page: currentPage, left, top, width, height });
});

// 標註渲染
function renderHighlights() {
    // 根據 canvas 實際尺寸渲染標註 div
    div.style.left = (a.left / 100 * cWidth) + 'px';
    div.style.top = (a.top / 100 * cHeight) + 'px';
}
```

#### 6. 資料儲存模組
```javascript
// 本地儲存
function saveToLocal() {
    localStorage.setItem('pdf-annotations', JSON.stringify(annotations));
}

// 載入資料
function loadFromLocal() {
    const data = localStorage.getItem('pdf-annotations');
    if (data) annotations = JSON.parse(data);
}
```

#### 7. 分享功能模組
```javascript
// 產生分享連結
shareBtn.addEventListener('click', () => {
    let data = { pdf: urlSelector.value };
    if (includeAnnotations.checked) data.annotations = annotations;
    // Base64 編碼分享資料
    shareLink.value = location.origin + location.pathname + '?data=' + 
                     btoa(encodeURIComponent(JSON.stringify(data)));
});
```

## 📁 檔案結構

```
pdf查詢系統/
├── index.html          # 主頁面，包含 UI 結構
├── styles.css          # 樣式表，現代化設計
├── script.js           # 核心 JavaScript 邏輯
├── pdf01.pdf           # 範例 PDF 檔案
└── README.md           # 專案說明文件
```

## 🎨 UI/UX 設計特色

### 視覺設計
- **漸層背景**：現代化的藍紫漸層
- **卡片式設計**：PDF 容器採用陰影效果
- **動畫效果**：按鈕懸停、標註縮放等互動動畫
- **響應式設計**：支援手機、平板、桌面裝置

### 使用者體驗
- **直觀操作**：工具列分組，功能一目了然
- **即時回饋**：載入指示器、成功提示訊息
- **模式切換**：螢光筆模式與拖曳模式自動切換
- **資料持久化**：標註自動儲存，重新整理不遺失

## 🚀 使用方式

### 基本操作
1. **開啟網頁**：用本地伺服器開啟 `index.html`
2. **載入 PDF**：選擇 PDF 檔案（預設為 pdf01.pdf）
3. **瀏覽頁面**：使用上一頁/下一頁按鈕或直接輸入頁碼
4. **縮放檢視**：使用縮小/放大按鈕或適合寬度功能

### 進階功能
1. **頁面旋轉**：點擊左轉/右轉按鈕旋轉 PDF
2. **拖曳平移**：放大後按住滑鼠拖曳移動畫面
3. **螢光筆標註**：
   - 點擊「🖍️ 螢光筆」進入標註模式
   - 在 PDF 上拖曳滑鼠畫出高亮區塊
   - 點擊「清除標註」移除當前頁面標註
4. **儲存標註**：點擊「💾 儲存」將標註存到本地
5. **分享功能**：點擊「🔗 分享」產生包含標註的連結

## 🔧 技術細節

### PDF.js 整合
- 使用 CDN 載入 PDF.js 3.11.174 版本
- 設定 Worker 來源確保跨域相容性
- 支援頁面旋轉、縮放等進階功能

### 座標系統
- 標註座標使用百分比儲存，確保縮放一致性
- 渲染時轉換為像素座標，以 canvas 為基準
- 旋轉時同步調整 highlightLayer 變換

### 事件處理
- 滑鼠事件：拖曳、點擊、移動
- 鍵盤事件：頁碼輸入
- 視窗事件：載入完成、DOM 準備就緒

### 資料格式
```javascript
// 標註資料結構
{
  page: 1,           // 頁碼
  left: 25.5,        // 左邊距百分比
  top: 30.2,         // 上邊距百分比
  width: 15.8,       // 寬度百分比
  height: 8.3        // 高度百分比
}

// 分享資料結構
{
  pdf: "pdf01.pdf",  // PDF 檔案名稱
  annotations: [...] // 標註陣列
}
```

## 🌟 未來擴充

### 可能的功能增強
- **文字選取標註**：自動選取 PDF 文字進行標註
- **多種標註類型**：矩形、圓形、箭頭等
- **標註編輯**：調整大小、移動位置、刪除個別標註
- **匯出功能**：將標註匯出為 PDF 或圖片
- **雲端同步**：標註資料雲端備份與同步
- **協作功能**：多人同時標註與評論

### 技術優化
- **效能優化**：大型 PDF 的載入與渲染優化
- **記憶體管理**：頁面切換時的記憶體清理
- **錯誤處理**：更完善的錯誤提示與恢復機制
- **無障礙支援**：鍵盤導航、螢幕閱讀器支援

## 📝 授權條款

本專案採用 MIT 授權條款，詳見 LICENSE 檔案。

## 🤝 貢獻指南

歡迎提交 Issue 和 Pull Request 來改善這個專案！

---

**開發者**：AI Assistant  
**版本**：1.0.0  
**更新日期**：2024年 