# PDF 高縮放空白顯示問題修復總結

## 問題描述
用戶報告在手機上查看 PDF 時，當縮放比例超過 271% 時，顯示會變成空白。

## 問題分析
經過分析，這個問題很可能是由以下原因造成的：

1. **Canvas 尺寸過大**：在高縮放級別下，Canvas 的實際像素尺寸可能超過瀏覽器的限制
2. **記憶體使用量過高**：大尺寸的 Canvas 會消耗大量記憶體，可能導致渲染失敗
3. **移動設備性能限制**：手機設備的記憶體和處理能力有限，無法處理過大的 Canvas

## 修復方案

### 1. 添加 Canvas 尺寸檢查
在 `renderPage` 函數中添加了 Canvas 尺寸限制檢查：

```javascript
// 檢查 Canvas 尺寸是否過大（可能導致記憶體問題）
const maxCanvasSize = 16384; // 大多數瀏覽器的最大 Canvas 尺寸
const canvasWidth = viewport.width * pixelRatio;
const canvasHeight = viewport.height * pixelRatio;

if (canvasWidth > maxCanvasSize || canvasHeight > maxCanvasSize) {
    console.warn(`Canvas 尺寸過大: ${canvasWidth}x${canvasHeight}，可能導致渲染問題`);
    showLoading(false);
    alert(`縮放比例過高 (${Math.round(scale * 100)}%)，可能導致顯示問題。請嘗試降低縮放比例。`);
    return;
}
```

### 2. 添加記憶體使用量監控
添加了記憶體使用量的檢查和警告：

```javascript
// 檢查記憶體使用量
const memoryUsageMB = (canvasWidth * canvasHeight * 4) / (1024 * 1024);
if (memoryUsageMB > 100) {
    console.warn(`Canvas 記憶體使用量過高: ${Math.round(memoryUsageMB)}MB`);
}
```

### 3. 降低移動設備的最大縮放限制
將移動設備的最大縮放比例從 300% 降低到 250%：

```javascript
// 在移動設備上使用更保守的縮放限制
const maxScale = /Mobile|Android|iPhone|iPad/.test(navigator.userAgent) ? 2.5 : 3.0;
const newScale = Math.max(0.3, Math.min(maxScale, scale + delta));
```

### 4. 改進錯誤處理
添加了更詳細的錯誤處理和用戶提示：

```javascript
}).catch(function(error) {
    console.error('PDF 渲染錯誤:', error);
    showLoading(false);
    alert(`渲染失敗: ${error.message}\n\n請嘗試降低縮放比例或重新載入頁面。`);
});
```

## 修改的文件

### script.js
- 在 `renderPage` 函數中添加了 Canvas 尺寸和記憶體檢查
- 修改了所有縮放相關函數，在移動設備上使用更保守的縮放限制
- 改進了錯誤處理機制

### mobile_test.html
- 添加了相同的 Canvas 尺寸和記憶體檢查
- 修改了縮放限制
- 改進了錯誤處理

### debug_zoom.html (新增)
- 創建了專門的除錯工具來測試不同縮放級別下的 Canvas 尺寸和性能
- 提供詳細的記憶體使用量資訊
- 可以測試特定縮放比例（如 271%）

## 測試建議

1. **使用 debug_zoom.html**：
   - 打開 `debug_zoom.html` 來測試不同縮放級別
   - 觀察 Canvas 尺寸和記憶體使用量
   - 測試 271% 縮放是否還會出現空白

2. **在手機上測試**：
   - 使用 `index.html` 或 `mobile_test.html`
   - 嘗試縮放到 250% 以下
   - 觀察是否還會出現空白顯示

3. **檢查控制台**：
   - 查看瀏覽器控制台的警告訊息
   - 注意記憶體使用量警告

## 預期效果

- 在移動設備上，最大縮放比例限制為 250%
- 當縮放比例過高時，會顯示警告訊息並阻止渲染
- 提供更清晰的錯誤訊息，指導用戶降低縮放比例
- 防止因 Canvas 尺寸過大導致的空白顯示問題

## 技術細節

### Canvas 尺寸限制
- 大多數瀏覽器的最大 Canvas 尺寸為 16384x16384 像素
- 在高縮放級別下，Canvas 實際尺寸 = 視口尺寸 × 像素比 × 縮放比例

### 記憶體使用量計算
- Canvas 記憶體使用量 = 寬度 × 高度 × 4 字節（RGBA）
- 當記憶體使用量超過 100MB 時會顯示警告

### 移動設備檢測
- 使用 `navigator.userAgent` 檢測移動設備
- 在移動設備上使用更保守的縮放限制

## 後續改進建議

1. **動態縮放限制**：根據設備性能動態調整最大縮放比例
2. **分塊渲染**：對於大尺寸 Canvas，考慮使用分塊渲染技術
3. **記憶體優化**：實現 Canvas 記憶體回收機制
4. **用戶偏好**：允許用戶自定義最大縮放比例 