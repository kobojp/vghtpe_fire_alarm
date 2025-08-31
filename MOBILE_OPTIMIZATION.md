# 手機PDF顯示優化說明

## 問題描述
原本在手機瀏覽器（Safari、Chrome）上查看PDF時，放大縮小都很模糊，無法清晰顯示。

## 解決方案

### 1. 設備像素比（Device Pixel Ratio）優化
- **問題**：手機螢幕的實際像素密度比CSS像素高，但Canvas沒有考慮到這一點
- **解決**：在`renderPage`函數中添加設備像素比計算
- **代碼位置**：`script.js` 第278-336行

```javascript
// 獲取設備像素比，確保在高解析度螢幕上清晰顯示
const devicePixelRatio = window.devicePixelRatio || 1;
const backingStoreRatio = ctx.webkitBackingStorePixelRatio ||
                          ctx.mozBackingStorePixelRatio ||
                          ctx.msBackingStorePixelRatio ||
                          ctx.oBackingStorePixelRatio ||
                          ctx.backingStorePixelRatio || 1;
const pixelRatio = devicePixelRatio / backingStoreRatio;

// 設置 canvas 的實際尺寸（考慮像素比）
canvas.width = viewport.width * pixelRatio;
canvas.height = viewport.height * pixelRatio;

// 設置 canvas 的 CSS 尺寸
canvas.style.width = viewport.width + 'px';
canvas.style.height = viewport.height + 'px';

// 縮放 canvas 上下文以匹配像素比
ctx.scale(pixelRatio, pixelRatio);
```

### 2. CSS渲染優化
- **問題**：手機瀏覽器的圖像渲染品質不佳
- **解決**：添加CSS屬性改善渲染品質
- **代碼位置**：`styles.css` 第225-235行

```css
#pdfCanvas {
    display: block;
    image-rendering: -webkit-optimize-contrast;
    image-rendering: crisp-edges;
    image-rendering: pixelated;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}
```

### 3. 手機特定優化
- **問題**：手機瀏覽器的觸控行為和縮放處理與桌面不同
- **解決**：添加手機特定的CSS和JavaScript優化
- **代碼位置**：`styles.css` 第572-650行

```css
@media (max-width: 768px) {
    /* 手機優化：改善PDF顯示清晰度 */
    #pdfCanvas {
        image-rendering: -webkit-optimize-contrast;
        image-rendering: crisp-edges;
        image-rendering: pixelated;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        /* 防止手機瀏覽器自動縮放 */
        touch-action: manipulation;
        -webkit-touch-callout: none;
        -webkit-user-select: none;
        -khtml-user-select: none;
        -moz-user-select: none;
        -ms-user-select: none;
        user-select: none;
    }
    
    /* 手機上的PDF容器優化 */
    .pdf-container {
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
        /* 防止手機瀏覽器自動縮放 */
        touch-action: pan-x pan-y;
    }
    
    /* 手機上的工具欄按鈕優化 */
    .btn {
        min-height: 44px;
        min-width: 44px;
        font-size: 16px;
        touch-action: manipulation;
    }
}
```

### 4. 觸控縮放功能
- **問題**：手機上沒有直觀的縮放方式
- **解決**：添加雙指觸控縮放功能
- **代碼位置**：`script.js` 第1400-1470行

```javascript
// 手機觸控縮放功能
let initialDistance = 0;
let initialScale = 1;
let isPinching = false;

pdfContainer.addEventListener('touchstart', function(e) {
    if (!pdfDoc || isSelecting) return;
    
    if (e.touches.length === 2) {
        // 雙指觸控開始
        isPinching = true;
        initialDistance = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
        );
        initialScale = scale;
        e.preventDefault();
    }
});

pdfContainer.addEventListener('touchmove', function(e) {
    if (!pdfDoc || isSelecting || !isPinching) return;
    
    if (e.touches.length === 2) {
        // 計算當前雙指距離
        const currentDistance = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
        );
        
        // 計算縮放比例
        const scaleFactor = currentDistance / initialDistance;
        const newScale = Math.max(0.3, Math.min(3.0, initialScale * scaleFactor));
        
        if (newScale !== scale) {
            scale = newScale;
            queueRenderPage(currentPage);
            showZoomHint(Math.round(scale * 100) + '%');
        }
        
        e.preventDefault();
    }
});
```

### 5. 防止瀏覽器自動縮放
- **問題**：手機瀏覽器會自動縮放頁面
- **解決**：修改viewport設定和添加事件監聽器
- **代碼位置**：`index.html` 第5行

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
```

```javascript
// 防止手機瀏覽器自動縮放
document.addEventListener('gesturestart', function(e) {
    e.preventDefault();
});

document.addEventListener('gesturechange', function(e) {
    e.preventDefault();
});

document.addEventListener('gestureend', function(e) {
    e.preventDefault();
});
```

## 測試方法

### 1. 使用測試頁面
- 打開 `mobile_test.html` 進行專門的手機測試
- 這個頁面會顯示設備信息，包括設備像素比、螢幕尺寸等

### 2. 在手機上測試
1. 在手機瀏覽器中打開 `index.html`
2. 載入PDF檔案
3. 測試以下功能：
   - 雙指縮放是否流暢
   - PDF文字是否清晰
   - 放大縮小時是否保持清晰度
   - 工具欄按鈕是否容易點擊

### 3. 檢查設備信息
測試頁面會顯示：
- DPR (Device Pixel Ratio)：設備像素比
- Screen：螢幕實際尺寸
- Viewport：視窗尺寸
- User Agent：是否為手機設備

## 預期效果

### 改善前
- PDF在手機上顯示模糊
- 放大縮小時更加模糊
- 無法清晰閱讀文字

### 改善後
- PDF在手機上顯示清晰
- 放大縮小時保持清晰度
- 支援雙指觸控縮放
- 工具欄按鈕適合手機操作
- 防止瀏覽器自動縮放干擾

## 技術要點

1. **設備像素比**：確保Canvas在高解析度螢幕上正確渲染
2. **CSS渲染優化**：使用適當的image-rendering屬性
3. **觸控事件處理**：實現流暢的雙指縮放
4. **防止自動縮放**：避免瀏覽器干擾用戶操作
5. **響應式設計**：確保在不同螢幕尺寸上都有良好體驗

## 相容性

- ✅ iOS Safari
- ✅ Android Chrome
- ✅ Android Firefox
- ✅ 其他支援WebKit的瀏覽器

## 注意事項

1. 某些舊版瀏覽器可能不支援所有CSS屬性
2. 設備像素比計算在不同瀏覽器上可能有差異
3. 觸控事件在某些設備上可能需要額外優化
4. 建議定期測試不同設備和瀏覽器版本 