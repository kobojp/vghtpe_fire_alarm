// PDF.js 設定
const pdfjsLib = window['pdfjs-dist/build/pdf'];
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// 確保 PDF.js 正確初始化
if (typeof pdfjsLib === 'undefined') {
    console.error('PDF.js 未正確載入');
    alert('PDF.js 載入失敗，請檢查網路連接');
}

const urlSelector = document.getElementById('pdfSelector');
const fileUpload = document.getElementById('fileUpload');
const uploadBtn = document.getElementById('uploadBtn');
const uploadBtn2 = document.getElementById('uploadBtn2');
const initialMessage = document.getElementById('initialMessage');
const loadingIndicator = document.getElementById('loadingIndicator');
const canvas = document.getElementById('pdfCanvas');
const ctx = canvas.getContext('2d');
const currentPageInput = document.getElementById('currentPage');
const totalPagesSpan = document.getElementById('totalPages');
const prevPageBtn = document.getElementById('prevPage');
const nextPageBtn = document.getElementById('nextPage');
const zoomInBtn = document.getElementById('zoomIn');
const zoomOutBtn = document.getElementById('zoomOut');
const fitWidthBtn = document.getElementById('fitWidth');
const resetZoomBtn = document.getElementById('resetZoom');
const zoomLevelSpan = document.getElementById('zoomLevel');
const rotationLevelSpan = document.getElementById('rotationLevel');
const rotateLeftBtn = document.getElementById('rotateLeft');
const rotateRightBtn = document.getElementById('rotateRight');
const pdfContainer = document.querySelector('.pdf-container');
const pdfViewer = document.getElementById('pdfViewer');
let rotation = 270; // 角度，單位為度，0/90/180/270

let pdfDoc = null;
let currentPage = 1;
let totalPages = 0;
let scale = 1.0;

function showLoading(show) {
    loadingIndicator.classList.toggle('hidden', !show);
}

function updateRotationDisplay() {
    if (rotationLevelSpan) {
        rotationLevelSpan.textContent = rotation + '°';
    }
}

// 顯示滾動提示
function showScrollHintIfNeeded() {
    const container = document.querySelector('.pdf-container');
    const pdfViewer = document.getElementById('pdfViewer');
    
    // 檢查是否需要滾動（內容大於容器）
    const needsHorizontalScroll = pdfViewer.offsetWidth > container.clientWidth;
    const needsVerticalScroll = pdfViewer.offsetHeight > container.clientHeight;
    
    if (needsHorizontalScroll || needsVerticalScroll) {
        // 移除舊的提示
        const existingHint = container.querySelector('.scroll-hint');
        if (existingHint) {
            existingHint.remove();
        }
        
        // 創建滾動提示
        const hint = document.createElement('div');
        hint.className = 'scroll-hint';
        
        let hintText = '💡 ';
        if (needsHorizontalScroll && needsVerticalScroll) {
            hintText += '可使用滾動條或拖曳移動查看';
        } else if (needsHorizontalScroll) {
            hintText += '可左右滾動查看完整內容';
        } else {
            hintText += '可上下滾動查看完整內容';
        }
        
        hint.textContent = hintText;
        container.appendChild(hint);
        
        // 3秒後自動移除提示
        setTimeout(() => {
            if (hint.parentNode) {
                hint.remove();
            }
        }, 3000);
    }
}

// 測試座標計算的函數
function testCoordinateCalculation(clientX, clientY) {
    const container = document.querySelector('.pdf-container');
    const pdfViewer = document.getElementById('pdfViewer');
    const scrollLeft = container.scrollLeft;
    const scrollTop = container.scrollTop;
    
    // 獲取canvas的實際顯示尺寸和位置
    const canvasRect = canvas.getBoundingClientRect();
    const viewerRect = pdfViewer.getBoundingClientRect();
    
    // 計算滑鼠相對於canvas的實際座標，並考慮縮放比例
    let x = (clientX - canvasRect.left) * (canvas.width / canvasRect.width);
    let y = (clientY - canvasRect.top) * (canvas.height / canvasRect.height);
    
    console.log('測試函數 - 原始座標:', { clientX, clientY, x, y });
    console.log('測試函數 - 視窗資訊:', {
        canvasRect: { left: canvasRect.left, top: canvasRect.top, width: canvasRect.width, height: canvasRect.height },
        viewerRect: { left: viewerRect.left, top: viewerRect.top, width: viewerRect.width, height: viewerRect.height },
        canvasSize: { width: canvas.width, height: canvas.height },
        scrollPos: { scrollLeft, scrollTop },
        rotation
    });
    
    // 根據旋轉角度調整座標（使用實際視窗尺寸）
    if (rotation === 90) {
        const tempX = x;
        x = y;
        y = canvas.width - tempX;
    } else if (rotation === 180) {
        x = canvas.width - x;
        y = canvas.height - y;
    } else if (rotation === 270) {
        const tempX = x;
        x = canvas.height - y;
        y = tempX;
    }
    
    const percentX = x / canvas.width;
    const percentY = y / canvas.height;
    
    console.log('測試函數 - 調整後座標:', { x, y, percentX, percentY });
    return { x, y, percentX, percentY };
}

// ====== 標註功能 ======
const highlightBtn = document.getElementById('highlightBtn');
const clearHighlightsBtn = document.getElementById('clearHighlights');
const saveAnnotationsBtn = document.getElementById('saveAnnotations');
const shareBtn = document.getElementById('shareBtn');
const highlightLayer = document.getElementById('highlightLayer');
const sidebar = document.getElementById('sidebar');
const annotationsList = document.getElementById('annotationsList');
const shareModal = document.getElementById('shareModal');
const closeModal = document.getElementById('closeModal');
const shareLink = document.getElementById('shareLink');
const copyLink = document.getElementById('copyLink');
const includeAnnotations = document.getElementById('includeAnnotations');

let highlightMode = false;
let annotations = [];
let startX, startY, isSelecting = false;
let currentPdfUrl = ''; // 當前載入的 PDF URL
let selectionPreview = null; // 動態選取預覽框

function renderHighlights() {
    highlightLayer.innerHTML = '';
    const cWidth = canvas.width;
    const cHeight = canvas.height;
    
    console.log('渲染標註，canvas尺寸:', { width: cWidth, height: cHeight, rotation });
    
    annotations.filter(a => a.page === currentPage).forEach(a => {
        const div = document.createElement('div');
        div.className = 'highlight';
        
        // 將儲存的百分比座標轉換為當前旋轉角度下的顯示座標
        let displayLeft, displayTop, displayWidth, displayHeight;
        
        if (rotation === 0) {
            // 0度：直接使用原始座標
            displayLeft = a.left / 100 * cWidth;
            displayTop = a.top / 100 * cHeight;
            displayWidth = a.width / 100 * cWidth;
            displayHeight = a.height / 100 * cHeight;
        } else if (rotation === 90) {
            // 90度：座標轉換
            displayLeft = a.top / 100 * cWidth;
            displayTop = (100 - a.left - a.width) / 100 * cHeight;
            displayWidth = a.height / 100 * cWidth;
            displayHeight = a.width / 100 * cHeight;
        } else if (rotation === 180) {
            // 180度：座標轉換
            displayLeft = (100 - a.left - a.width) / 100 * cWidth;
            displayTop = (100 - a.top - a.height) / 100 * cHeight;
            displayWidth = a.width / 100 * cWidth;
            displayHeight = a.height / 100 * cHeight;
        } else if (rotation === 270) {
            // 270度：座標轉換
            displayLeft = (100 - a.top - a.height) / 100 * cWidth;
            displayTop = a.left / 100 * cHeight;
            displayWidth = a.height / 100 * cWidth;
            displayHeight = a.width / 100 * cHeight;
        }
        
        div.style.left = displayLeft + 'px';
        div.style.top = displayTop + 'px';
        div.style.width = displayWidth + 'px';
        div.style.height = displayHeight + 'px';
        
        console.log('標註位置:', { 
            displayLeft, displayTop, displayWidth, displayHeight, 
            original: a, rotation 
        });
        highlightLayer.appendChild(div);
    });
}

function saveToLocal() {
    if (!currentPdfUrl) return;
    
    // 為每個 PDF 創建獨立的儲存鍵值，使用 encodeURIComponent 處理中文字符
    const storageKey = `pdf-annotations-${encodeURIComponent(currentPdfUrl)}`;
    localStorage.setItem(storageKey, JSON.stringify(annotations));
    console.log(`標註已儲存到: ${storageKey}`, annotations.length, '個標註');
}

function loadFromLocal() {
    if (!currentPdfUrl) return;
    
    // 從對應的 PDF 載入標註，使用 encodeURIComponent 處理中文字符
    const storageKey = `pdf-annotations-${encodeURIComponent(currentPdfUrl)}`;
    const data = localStorage.getItem(storageKey);
    
    if (data) {
        annotations = JSON.parse(data);
        console.log(`從 ${storageKey} 載入標註:`, annotations.length, '個');
    } else {
        annotations = [];
        console.log(`${currentPdfUrl} 沒有儲存的標註`);
    }
}

function updateAnnotationsList() {
    annotationsList.innerHTML = '';
    
    if (annotations.length === 0) {
        const emptyMsg = document.createElement('div');
        emptyMsg.className = 'empty-message';
        emptyMsg.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">尚無標註</p>';
        annotationsList.appendChild(emptyMsg);
        return;
    }
    
    annotations.forEach((a, idx) => {
        const item = document.createElement('div');
        item.className = 'annotation-item';
        item.setAttribute('data-annotation-id', idx);
        
        // 為舊標註提供向後兼容性
        const text = a.text || `頁碼 ${a.page} 標註`;
        const timestamp = a.timestamp || '未知時間';
        
        item.innerHTML = `
            <div class="annotation-header">
                <div class="annotation-text">${text}</div>
                <div class="annotation-actions">
                    <button class="edit-btn" onclick="editAnnotation(${idx})" title="編輯">✏️</button>
                    <button class="delete-btn" onclick="deleteAnnotation(${idx})" title="刪除">🗑️</button>
                    <button class="goto-btn" onclick="gotoAnnotation(${idx})" title="跳轉">📍</button>
                </div>
            </div>
            <div class="annotation-meta">
                <span class="page-info">頁碼: ${a.page}</span>
                <span class="time-info">${timestamp}</span>
            </div>
        `;
        
        // 點擊標註項目跳轉到對應位置
        item.addEventListener('click', (e) => {
            if (!e.target.closest('.annotation-actions')) {
                gotoAnnotation(idx);
            }
        });
        
        annotationsList.appendChild(item);
    });
}

function renderPage(num, resetScroll = false) {
    showLoading(true);
    pdfDoc.getPage(num).then(function(page) {
        // 獲取設備像素比，確保在高解析度螢幕上清晰顯示
        const devicePixelRatio = window.devicePixelRatio || 1;
        const backingStoreRatio = ctx.webkitBackingStorePixelRatio ||
                                  ctx.mozBackingStorePixelRatio ||
                                  ctx.msBackingStorePixelRatio ||
                                  ctx.oBackingStorePixelRatio ||
                                  ctx.backingStorePixelRatio || 1;
        const pixelRatio = devicePixelRatio / backingStoreRatio;
        
        const viewport = page.getViewport({ scale: scale, rotation: rotation });
        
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
        
        // 檢查記憶體使用量
        const memoryUsageMB = (canvasWidth * canvasHeight * 4) / (1024 * 1024);
        if (memoryUsageMB > 100) {
            console.warn(`Canvas 記憶體使用量過高: ${Math.round(memoryUsageMB)}MB`);
        }
        
        // 設置 canvas 的實際尺寸（考慮像素比）
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        
        // 設置 canvas 的 CSS 尺寸
        canvas.style.width = viewport.width + 'px';
        canvas.style.height = viewport.height + 'px';
        
        // 同步 pdf-viewer 寬高
        const pdfViewer = document.getElementById('pdfViewer');
        pdfViewer.style.width = viewport.width + 'px';
        pdfViewer.style.height = viewport.height + 'px';
        
        // 重置 canvas 上下文以避免累積變換
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        
        // 縮放 canvas 上下文以匹配像素比
        ctx.scale(pixelRatio, pixelRatio);
        
        const renderContext = {
            canvasContext: ctx,
            viewport: viewport
        };
        
        page.render(renderContext).promise.then(function() {
            showLoading(false);
            // 設置 highlightLayer 尺寸（移除旋轉，因為座標計算已處理旋轉）
            highlightLayer.style.width = viewport.width + 'px';
            highlightLayer.style.height = viewport.height + 'px';
            
            // 只在頁面切換或首次載入時重置滾動位置
            if (resetScroll) {
                pdfContainer.scrollLeft = 0;
                pdfContainer.scrollTop = 0;
            }
            
            // 檢查是否需要顯示滾動提示
            showScrollHintIfNeeded();
            
            renderHighlights();
            updateAnnotationsList();
        }).catch(function(error) {
            console.error('PDF 渲染錯誤:', error);
            showLoading(false);
            alert(`渲染失敗: ${error.message}\n\n請嘗試降低縮放比例或重新載入頁面。`);
        });
        
        currentPageInput.value = num;
        totalPagesSpan.textContent = totalPages;
        zoomLevelSpan.textContent = Math.round(scale * 100) + '%';
    }).catch(function(error) {
        console.error('獲取 PDF 頁面錯誤:', error);
        showLoading(false);
        alert(`無法獲取頁面: ${error.message}`);
    });
}

function queueRenderPage(num) {
    if (num < 1 || num > totalPages) return;
    const isPageChange = currentPage !== num;
    currentPage = num;
    renderPage(currentPage, isPageChange);
}

function loadPDFFromFile(file) {
    showLoading(true);
    
    // 先儲存當前 PDF 的標註
    if (currentPdfUrl) {
        saveToLocal();
    }
    
    // 設置新的 PDF URL（使用檔案名稱）
    currentPdfUrl = `file://${file.name}`;
    console.log('載入檔案 PDF:', currentPdfUrl);
    
    // 自動轉正PDF（設置旋轉角度為270度）
    rotation = 270;
    console.log('PDF 已自動轉正，旋轉角度設為:', rotation);
    updateRotationDisplay();
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const typedarray = new Uint8Array(e.target.result);
        
        pdfjsLib.getDocument(typedarray).promise.then(function(pdfDoc_) {
            pdfDoc = pdfDoc_;
            totalPages = pdfDoc.numPages;
            currentPage = 1;
            totalPagesSpan.textContent = totalPages;
            
            // 載入這個 PDF 的標註
            loadFromLocal();
            
            renderPage(currentPage, true); // 首次載入時重置滾動
            showLoading(false);
            hideInitialMessage();
        }).catch(function(error) {
            console.error('PDF 載入錯誤:', error);
            alert('無法載入 PDF: ' + error.message);
            showLoading(false);
        });
    };
    
    reader.onerror = function() {
        alert('檔案讀取失敗');
        showLoading(false);
    };
    
    reader.readAsArrayBuffer(file);
}

function loadPDF(url) {
    showLoading(true);
    console.log('開始載入 PDF:', url);
    console.log('URL 類型:', typeof url);
    console.log('URL 長度:', url.length);
    
    // 先儲存當前 PDF 的標註
    if (currentPdfUrl) {
        saveToLocal();
    }
    
    // 設置新的 PDF URL
    currentPdfUrl = url;
    console.log('設置當前 PDF URL:', currentPdfUrl);
    
    // 自動轉正PDF（設置旋轉角度為270度）
    rotation = 270;
    console.log('PDF 已自動轉正，旋轉角度設為:', rotation);
    updateRotationDisplay();
    
    // 直接使用傳入的 URL，不做額外處理
    let pdfUrl = url;
    console.log('最終使用的 URL:', pdfUrl);
    
    pdfjsLib.getDocument(pdfUrl).promise.then(function(pdfDoc_) {
        console.log('PDF 載入成功');
        pdfDoc = pdfDoc_;
        totalPages = pdfDoc.numPages;
        currentPage = 1;
        totalPagesSpan.textContent = totalPages;
        
        // 載入這個 PDF 的標註
        loadFromLocal();
        
        renderPage(currentPage, true); // 首次載入時重置滾動
        hideInitialMessage();
        showLoading(false);
    }).catch(function(error) {
        console.error('PDF 載入錯誤:', error);
        
        // 如果直接載入失敗，嘗試使用 fetch
        console.log('嘗試使用 fetch 載入');
        fetch(url)
            .then(response => {
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.arrayBuffer();
            })
            .then(buffer => {
                return pdfjsLib.getDocument({data: buffer}).promise;
            })
            .then(function(pdfDoc_) {
                console.log('PDF 透過 fetch 載入成功');
                pdfDoc = pdfDoc_;
                totalPages = pdfDoc.numPages;
                currentPage = 1;
                totalPagesSpan.textContent = totalPages;
                
                // 載入這個 PDF 的標註
                loadFromLocal();
                
                renderPage(currentPage, true); // 首次載入時重置滾動
                hideInitialMessage();
                showLoading(false);
            })
            .catch(function(fetchError) {
                console.error('Fetch 載入也失敗:', fetchError);
                alert('無法載入 PDF: ' + error.message + '\n\n請確保：\n1. PDF 檔案存在於正確位置\n2. 伺服器正在運行於 http://127.0.0.1:3000\n3. 檔案路徑正確');
                showLoading(false);
            });
    });
}

// 事件綁定
prevPageBtn.addEventListener('click', function() {
    if (currentPage <= 1) return;
    queueRenderPage(currentPage - 1);
});
nextPageBtn.addEventListener('click', function() {
    if (currentPage >= totalPages) return;
    queueRenderPage(currentPage + 1);
});
currentPageInput.addEventListener('change', function() {
    let val = parseInt(currentPageInput.value, 10);
    if (!isNaN(val)) queueRenderPage(val);
});
zoomInBtn.addEventListener('click', function() {
    // 在移動設備上使用更保守的縮放限制
    const maxScale = /Mobile|Android|iPhone|iPad/.test(navigator.userAgent) ? 2.5 : 3.0;
    scale = Math.min(scale + 0.1, maxScale);
    queueRenderPage(currentPage);
});
zoomOutBtn.addEventListener('click', function() {
    scale = Math.max(scale - 0.1, 0.3);
    queueRenderPage(currentPage);
});
fitWidthBtn.addEventListener('click', function() {
    // 讓 PDF 寬度適合容器
    const container = document.querySelector('.pdf-container');
    if (pdfDoc) {
        pdfDoc.getPage(currentPage).then(function(page) {
            const viewport = page.getViewport({ scale: 1, rotation: rotation });
            const containerWidth = container.clientWidth - 20; // 減去一些邊距
            scale = containerWidth / viewport.width;
            // 在移動設備上使用更保守的縮放限制
            const maxScale = /Mobile|Android|iPhone|iPad/.test(navigator.userAgent) ? 2.5 : 3.0;
            scale = Math.max(0.3, Math.min(maxScale, scale)); // 限制縮放範圍
            queueRenderPage(currentPage);
            console.log(`適合寬度縮放: ${Math.round(scale * 100)}%`);
        });
    }
});

resetZoomBtn.addEventListener('click', function() {
    // 重置為 100% 原始大小
    if (pdfDoc) {
        scale = 1.0;
        queueRenderPage(currentPage);
        console.log('重置為 100% 原始大小');
        showZoomHint(100);
    }
});

// 檔案上傳功能
uploadBtn.addEventListener('click', function() {
    fileUpload.click();
});

uploadBtn2.addEventListener('click', function() {
    fileUpload.click();
});

// 載入預設 PDF 按鈕
const loadDefaultBtn = document.getElementById('loadDefaultBtn');
loadDefaultBtn.addEventListener('click', function() {
    loadPDF(getPDFUrl('pdf01.pdf'));
    hideInitialMessage();
});

fileUpload.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
        loadPDFFromFile(file);
        hideInitialMessage();
    } else {
        alert('請選擇有效的 PDF 檔案');
    }
});

function hideInitialMessage() {
    initialMessage.classList.add('hidden');
}

urlSelector.addEventListener('change', function() {
    if (urlSelector.value) {
        console.log('下拉選單選擇的 URL:', urlSelector.value);
        loadPDF(urlSelector.value);
        hideInitialMessage();
    }
});



highlightBtn.addEventListener('click', () => {
    highlightMode = !highlightMode;
    highlightBtn.classList.toggle('active', highlightMode);
    document.getElementById('pdfViewer').classList.toggle('highlight-mode', highlightMode);
    
    // 控制螢光筆狀態提示的顯示
    const highlightStatus = document.getElementById('highlightStatus');
    if (highlightMode) {
        highlightStatus.classList.remove('hidden');
        console.log('螢光筆模式已啟用');
    } else {
        highlightStatus.classList.add('hidden');
        console.log('螢光筆模式已關閉');
    }
});

// 螢光筆標註：修正座標計算以支援縮放、滾動和旋轉
highlightLayer.addEventListener('mousedown', (e) => {
    if (!highlightMode) return;
    isSelecting = true;
    
    // 清理可能存在的舊預覽框
    if (selectionPreview) {
        selectionPreview.remove();
        selectionPreview = null;
    }
    
    // 偵測當前PDF視窗尺寸和滑鼠座標
    const container = document.querySelector('.pdf-container');
    const pdfViewer = document.getElementById('pdfViewer');
    const scrollLeft = container.scrollLeft;
    const scrollTop = container.scrollTop;
    
    // 獲取canvas的實際顯示尺寸和位置
    const canvasRect = canvas.getBoundingClientRect();
    const viewerRect = pdfViewer.getBoundingClientRect();
    
    // 計算滑鼠相對於canvas的實際座標，並考慮縮放比例
    let x = (e.clientX - canvasRect.left) * (canvas.width / canvasRect.width);
    let y = (e.clientY - canvasRect.top) * (canvas.height / canvasRect.height);
    
    console.log('偵測到的視窗資訊:', {
        canvasRect: { left: canvasRect.left, top: canvasRect.top, width: canvasRect.width, height: canvasRect.height },
        viewerRect: { left: viewerRect.left, top: viewerRect.top, width: viewerRect.width, height: viewerRect.height },
        canvasSize: { width: canvas.width, height: canvas.height },
        mousePos: { clientX: e.clientX, clientY: e.clientY },
        scrollPos: { scrollLeft, scrollTop },
        rawCoords: { x, y },
        rotation
    });
    
    // 將滑鼠座標轉換為原始 PDF 座標系統（未旋轉狀態）
    let pdfX, pdfY;
    
    if (rotation === 0) {
        pdfX = x;
        pdfY = y;
    } else if (rotation === 90) {
        // 90度：將旋轉後的座標轉換回原始座標
        pdfX = canvas.height - y;
        pdfY = x;
    } else if (rotation === 180) {
        // 180度：將旋轉後的座標轉換回原始座標
        pdfX = canvas.width - x;
        pdfY = canvas.height - y;
    } else if (rotation === 270) {
        // 270度：將旋轉後的座標轉換回原始座標
        pdfX = y;
        pdfY = canvas.width - x;
    }
    
    // 轉換為百分比座標（基於原始 PDF 尺寸）
    if (rotation === 90 || rotation === 270) {
        // 90度和270度時，寬高互換
        startX = pdfX / canvas.height;
        startY = pdfY / canvas.width;
    } else {
        startX = pdfX / canvas.width;
        startY = pdfY / canvas.height;
    }
    
    console.log('螢光筆開始位置:', { 
        adjustedX: x, 
        adjustedY: y, 
        startX, 
        startY, 
        canvasWidth: canvas.width, 
        canvasHeight: canvas.height,
        rotation 
    });
    
    // 調用測試函數進行額外驗證
    testCoordinateCalculation(e.clientX, e.clientY);
});
highlightLayer.addEventListener('mousemove', (e) => {
    if (!highlightMode || !isSelecting) return;
    
    // 創建或更新動態預覽框
    if (!selectionPreview) {
        selectionPreview = document.createElement('div');
        selectionPreview.className = 'selection-preview';
        selectionPreview.style.position = 'absolute';
        selectionPreview.style.border = '2px dashed #3498db';
        selectionPreview.style.backgroundColor = 'rgba(52, 152, 219, 0.2)';
        selectionPreview.style.pointerEvents = 'none';
        selectionPreview.style.zIndex = '1000';
        highlightLayer.appendChild(selectionPreview);
    }
    
    // 計算當前滑鼠位置
    const container = document.querySelector('.pdf-container');
    const canvasRect = canvas.getBoundingClientRect();
    
    let currentX = (e.clientX - canvasRect.left) * (canvas.width / canvasRect.width);
    let currentY = (e.clientY - canvasRect.top) * (canvas.height / canvasRect.height);
    
    // 轉換為原始 PDF 座標系統
    let pdfX, pdfY;
    if (rotation === 0) {
        pdfX = currentX;
        pdfY = currentY;
    } else if (rotation === 90) {
        pdfX = canvas.height - currentY;
        pdfY = currentX;
    } else if (rotation === 180) {
        pdfX = canvas.width - currentX;
        pdfY = canvas.height - currentY;
    } else if (rotation === 270) {
        pdfX = currentY;
        pdfY = canvas.width - currentX;
    }
    
    // 轉換為百分比座標
    let currentXPercent, currentYPercent;
    if (rotation === 90 || rotation === 270) {
        currentXPercent = pdfX / canvas.height;
        currentYPercent = pdfY / canvas.width;
    } else {
        currentXPercent = pdfX / canvas.width;
        currentYPercent = pdfY / canvas.height;
    }
    
    // 計算預覽框的位置和大小（基於顯示座標）
    const left = Math.min(startX, currentXPercent) * 100;
    const top = Math.min(startY, currentYPercent) * 100;
    const width = Math.abs(currentXPercent - startX) * 100;
    const height = Math.abs(currentYPercent - startY) * 100;
    
    // 將百分比座標轉換為當前旋轉角度下的顯示座標
    let displayLeft, displayTop, displayWidth, displayHeight;
    const cWidth = canvas.width;
    const cHeight = canvas.height;
    
    if (rotation === 0) {
        displayLeft = left / 100 * cWidth;
        displayTop = top / 100 * cHeight;
        displayWidth = width / 100 * cWidth;
        displayHeight = height / 100 * cHeight;
    } else if (rotation === 90) {
        displayLeft = top / 100 * cWidth;
        displayTop = (100 - left - width) / 100 * cHeight;
        displayWidth = height / 100 * cWidth;
        displayHeight = width / 100 * cHeight;
    } else if (rotation === 180) {
        displayLeft = (100 - left - width) / 100 * cWidth;
        displayTop = (100 - top - height) / 100 * cHeight;
        displayWidth = width / 100 * cWidth;
        displayHeight = height / 100 * cHeight;
    } else if (rotation === 270) {
        displayLeft = (100 - top - height) / 100 * cWidth;
        displayTop = left / 100 * cHeight;
        displayWidth = height / 100 * cWidth;
        displayHeight = width / 100 * cHeight;
    }
    
    // 更新預覽框樣式
    selectionPreview.style.left = displayLeft + 'px';
    selectionPreview.style.top = displayTop + 'px';
    selectionPreview.style.width = displayWidth + 'px';
    selectionPreview.style.height = displayHeight + 'px';
});
highlightLayer.addEventListener('mouseup', (e) => {
    if (!highlightMode || !isSelecting) return;
    isSelecting = false;
    
    // 移除動態預覽框
    if (selectionPreview) {
        selectionPreview.remove();
        selectionPreview = null;
    }
    
    // 偵測當前PDF視窗尺寸和滑鼠座標
    const container = document.querySelector('.pdf-container');
    const pdfViewer = document.getElementById('pdfViewer');
    const scrollLeft = container.scrollLeft;
    const scrollTop = container.scrollTop;
    
    // 獲取canvas的實際顯示尺寸和位置
    const canvasRect = canvas.getBoundingClientRect();
    const viewerRect = pdfViewer.getBoundingClientRect();
    
    // 計算滑鼠相對於canvas的實際座標，並考慮縮放比例
    let x = (e.clientX - canvasRect.left) * (canvas.width / canvasRect.width);
    let y = (e.clientY - canvasRect.top) * (canvas.height / canvasRect.height);
    
    console.log('偵測到的視窗資訊 (結束):', {
        canvasRect: { left: canvasRect.left, top: canvasRect.top, width: canvasRect.width, height: canvasRect.height },
        viewerRect: { left: viewerRect.left, top: viewerRect.top, width: viewerRect.width, height: viewerRect.height },
        canvasSize: { width: canvas.width, height: canvas.height },
        mousePos: { clientX: e.clientX, clientY: e.clientY },
        scrollPos: { scrollLeft, scrollTop },
        rawCoords: { x, y },
        rotation
    });
    
    // 將滑鼠座標轉換為原始 PDF 座標系統（未旋轉狀態）
    let pdfX, pdfY;
    
    if (rotation === 0) {
        pdfX = x;
        pdfY = y;
    } else if (rotation === 90) {
        // 90度：將旋轉後的座標轉換回原始座標
        pdfX = canvas.height - y;
        pdfY = x;
    } else if (rotation === 180) {
        // 180度：將旋轉後的座標轉換回原始座標
        pdfX = canvas.width - x;
        pdfY = canvas.height - y;
    } else if (rotation === 270) {
        // 270度：將旋轉後的座標轉換回原始座標
        pdfX = y;
        pdfY = canvas.width - x;
    }
    
    // 轉換為百分比座標（基於原始 PDF 尺寸）
    let endX, endY;
    if (rotation === 90 || rotation === 270) {
        // 90度和270度時，寬高互換
        endX = pdfX / canvas.height;
        endY = pdfY / canvas.width;
    } else {
        endX = pdfX / canvas.width;
        endY = pdfY / canvas.height;
    }
    
    const left = Math.min(startX, endX) * 100;
    const top = Math.min(startY, endY) * 100;
    const width = Math.abs(endX - startX) * 100;
    const height = Math.abs(endY - startY) * 100;
    
    console.log('螢光筆結束位置:', { 
        adjustedX: x, 
        adjustedY: y, 
        endX, 
        endY, 
        left, 
        top, 
        width, 
        height,
        rotation 
    });
    
    if (width > 1 && height > 1) {
        // 提示用戶輸入標註文字
        const annotationText = prompt('請為此標註輸入描述文字：', '');
        
        // 如果用戶取消或輸入空白，使用預設文字
        const finalText = annotationText && annotationText.trim() ? annotationText.trim() : `標註 ${annotations.length + 1}`;
        
        // 添加標註，包含自訂文字和時間戳
        annotations.push({ 
            page: currentPage, 
            left, 
            top, 
            width, 
            height,
            text: finalText,
            timestamp: new Date().toLocaleString('zh-TW')
        });
        renderHighlights();
        updateAnnotationsList();
        saveToLocal(); // 自動儲存標註
    }
});

clearHighlightsBtn.addEventListener('click', () => {
    annotations = annotations.filter(a => a.page !== currentPage);
    renderHighlights();
    updateAnnotationsList();
});

saveAnnotationsBtn.addEventListener('click', () => {
    saveToLocal();
    alert('標註已儲存！');
});

// 標註管理功能
function editAnnotation(index) {
    if (index < 0 || index >= annotations.length) return;
    
    const annotation = annotations[index];
    const currentText = annotation.text || `頁碼 ${annotation.page} 標註`;
    
    const newText = prompt('編輯標註文字：', currentText);
    
    if (newText !== null && newText.trim()) {
        annotations[index].text = newText.trim();
        annotations[index].timestamp = new Date().toLocaleString('zh-TW') + ' (已編輯)';
        updateAnnotationsList();
        saveToLocal();
    }
}

function deleteAnnotation(index) {
    if (index < 0 || index >= annotations.length) return;
    
    const annotation = annotations[index];
    const confirmDelete = confirm(`確定要刪除標註「${annotation.text}」嗎？`);
    
    if (confirmDelete) {
        annotations.splice(index, 1);
        updateAnnotationsList();
        renderHighlights();
        saveToLocal();
    }
}

function gotoAnnotation(index) {
    if (index < 0 || index >= annotations.length) return;
    
    const annotation = annotations[index];
    
    // 如果不在同一頁，先跳轉到對應頁面
    if (currentPage !== annotation.page) {
        queueRenderPage(annotation.page);
    }
    
    // 等待頁面渲染完成後滾動到標註位置
    setTimeout(() => {
        scrollToAnnotation(annotation);
        highlightAnnotationTemporarily(annotation);
    }, 300);
}

function scrollToAnnotation(annotation) {
    const container = document.querySelector('.pdf-container');
    const cWidth = canvas.width;
    const cHeight = canvas.height;
    
    // 計算標註在當前旋轉角度下的顯示位置
    let displayLeft, displayTop;
    
    if (rotation === 0) {
        displayLeft = annotation.left / 100 * cWidth;
        displayTop = annotation.top / 100 * cHeight;
    } else if (rotation === 90) {
        displayLeft = annotation.top / 100 * cWidth;
        displayTop = (100 - annotation.left - annotation.width) / 100 * cHeight;
    } else if (rotation === 180) {
        displayLeft = (100 - annotation.left - annotation.width) / 100 * cWidth;
        displayTop = (100 - annotation.top - annotation.height) / 100 * cHeight;
    } else if (rotation === 270) {
        displayLeft = (100 - annotation.top - annotation.height) / 100 * cWidth;
        displayTop = annotation.left / 100 * cHeight;
    }
    
    // 滾動到標註位置（居中顯示）
    const scrollLeft = displayLeft - container.clientWidth / 2;
    const scrollTop = displayTop - container.clientHeight / 2;
    
    container.scrollTo({
        left: Math.max(0, scrollLeft),
        top: Math.max(0, scrollTop),
        behavior: 'smooth'
    });
}

function highlightAnnotationTemporarily(annotation) {
    // 暫時高亮顯示標註（閃爍效果）
    const highlights = highlightLayer.querySelectorAll('.highlight');
    highlights.forEach(highlight => {
        highlight.style.animation = 'pulse 1s ease-in-out 3';
    });
}

shareBtn.addEventListener('click', () => {
    shareModal.classList.add('show');
    let data = { 
        pdf: urlSelector.value,
        page: currentPage,
        scale: scale,
        rotation: rotation
    };
    if (includeAnnotations.checked) data.annotations = annotations;
    shareLink.value = location.origin + location.pathname + '?data=' + btoa(encodeURIComponent(JSON.stringify(data)));
});

copyLink.addEventListener('click', () => {
    shareLink.select();
    document.execCommand('copy');
    alert('已複製連結！');
});

closeModal.addEventListener('click', () => {
    shareModal.classList.remove('show');
});

// 側邊欄功能
const closeSidebar = document.getElementById('closeSidebar');
const showSidebarBtn = document.getElementById('showSidebarBtn');

closeSidebar.addEventListener('click', () => {
    sidebar.classList.remove('open');
});

showSidebarBtn.addEventListener('click', () => {
    sidebar.classList.add('open');
    updateAnnotationsList();
});

rotateLeftBtn.addEventListener('click', function() {
    rotation = (rotation - 90 + 360) % 360;
    updateRotationDisplay();
    queueRenderPage(currentPage);
});
rotateRightBtn.addEventListener('click', function() {
    rotation = (rotation + 90) % 360;
    updateRotationDisplay();
    queueRenderPage(currentPage);
});

// ====== 拖曳平移功能 ======
let isPanning = false;
let panStartX = 0, panStartY = 0, scrollStartX = 0, scrollStartY = 0;

pdfViewer.addEventListener('mousedown', function(e) {
    if (highlightMode) return; // 螢光筆模式不啟用拖曳
    isPanning = true;
    panStartX = e.clientX;
    panStartY = e.clientY;
    scrollStartX = pdfContainer.scrollLeft;
    scrollStartY = pdfContainer.scrollTop;
    pdfViewer.style.cursor = 'grab';
});

window.addEventListener('mousemove', function(e) {
    if (!isPanning) return;
    
    // 根據旋轉角度調整拖曳方向
    const dx = e.clientX - panStartX;
    const dy = e.clientY - panStartY;
    
    // 根據旋轉角度調整拖曳方向
    let adjustedDx = dx;
    let adjustedDy = dy;
    
    if (rotation === 90) {
        // 90度旋轉：水平拖曳變成垂直，垂直拖曳變成水平（反向）
        adjustedDx = -dy;
        adjustedDy = dx;
    } else if (rotation === 180) {
        // 180度旋轉：方向完全相反
        adjustedDx = -dx;
        adjustedDy = -dy;
    } else if (rotation === 270) {
        // 270度旋轉：水平拖曳變成垂直（反向），垂直拖曳變成水平
        adjustedDx = dy;
        adjustedDy = -dx;
    }
    
    pdfContainer.scrollLeft = scrollStartX - adjustedDx;
    pdfContainer.scrollTop = scrollStartY - adjustedDy;
});

window.addEventListener('mouseup', function() {
    if (isPanning) {
        isPanning = false;
        pdfViewer.style.cursor = '';
    }
});

// 掃描 PDF 資料夾並更新下拉選單
async function scanPDFFolder() {
    try {
        console.log('開始掃描 PDF 資料夾...');
        
        // 使用 for 迴圈掃描 PDF 資料夾
        const pdfFiles = [];
        
        // 嘗試獲取 PDF 資料夾的檔案列表
        try {
            const response = await fetch('./pdf/');
            if (response.ok) {
                const text = await response.text();
                
                // 使用正則表達式找出所有 PDF 檔案連結
                const pdfMatches = text.match(/href="([^"]*\.pdf)"/g);
                
                if (pdfMatches && pdfMatches.length > 0) {
                    pdfMatches.forEach(file => {
                        const fileName = file.match(/href="([^"]*\.pdf)"/)[1];
                        console.log('原始檔案名稱:', fileName);
                        
                        // 確保只取檔案名稱，不包含路徑
                        let cleanFileName = fileName.split(/[\/\\]/).pop(); // 同時處理正斜線和反斜線
                        console.log('分割後的檔案名稱:', cleanFileName);
                        
                        // 處理空字串的情況
                        if (!cleanFileName || cleanFileName === '') {
                            cleanFileName = fileName.replace(/[\/\\]$/, ''); // 移除結尾的斜線或反斜線
                            console.log('處理空字串後的檔案名稱:', cleanFileName);
                        }
                        
                        // 確保檔案名稱有效且不包含路徑
                        if (cleanFileName && cleanFileName.endsWith('.pdf') && !cleanFileName.includes('/') && !cleanFileName.includes('\\')) {
                            console.log('添加有效檔案名稱:', cleanFileName);
                            pdfFiles.push(cleanFileName);
                        } else {
                            console.log('跳過無效檔案名稱:', cleanFileName);
                        }
                    });
                } else {
                    // 如果沒有找到 href 連結，嘗試解析檔案列表
                    const fileMatches = text.match(/📄 ([^<]+\.pdf)/g);
                    if (fileMatches && fileMatches.length > 0) {
                        fileMatches.forEach(match => {
                            const fileName = match.replace('📄 ', '').trim();
                            pdfFiles.push(fileName);
                        });
                    }
                }
            }
        } catch (fetchError) {
            console.warn('無法獲取目錄列表，嘗試直接掃描檔案...');
        }
        
        // 如果沒有找到檔案，使用預設的 PDF 檔案列表
        if (pdfFiles.length === 0) {
            console.log('使用預設 PDF 檔案列表');
            const defaultPDFs = ['CC.pdf', 'pdf01.pdf'];
            
            // 使用 for 迴圈檢查檔案是否存在
            for (let i = 0; i < defaultPDFs.length; i++) {
                const fileName = defaultPDFs[i];
                try {
                    const response = await fetch(`./pdf/${fileName}`, { method: 'HEAD' });
                    if (response.ok) {
                        pdfFiles.push(fileName);
                        console.log(`找到 PDF 檔案: ${fileName}`);
                    }
                } catch (error) {
                    console.log(`PDF 檔案不存在: ${fileName}`);
                }
            }
        }
        
        // 更新下拉選單
        if (pdfFiles.length > 0) {
            const selector = document.getElementById('pdfSelector');
            const defaultOption = selector.querySelector('option[value=""]');
            selector.innerHTML = '';
            selector.appendChild(defaultOption);
            
            // 使用 for 迴圈添加選項
            for (let i = 0; i < pdfFiles.length; i++) {
                const fileName = pdfFiles[i];
                const option = document.createElement('option');
                const url = getPDFUrl(fileName);
                console.log(`設置選項 ${i}: ${fileName} -> ${url}`);
                option.value = url;
                option.textContent = fileName;
                selector.appendChild(option);
            }
            
            console.log(`找到 ${pdfFiles.length} 個 PDF 檔案`);
        } else {
            console.warn('沒有找到任何 PDF 檔案，使用預設選項');
            setupDefaultPDFOptions();
        }
        
    } catch (error) {
        console.warn('掃描 PDF 資料夾失敗，使用預設選項:', error);
        setupDefaultPDFOptions();
    }
}

// 設置預設 PDF 選項
function setupDefaultPDFOptions() {
    const selector = document.getElementById('pdfSelector');
    const defaultOption = selector.querySelector('option[value=""]');
    selector.innerHTML = '';
    selector.appendChild(defaultOption);
    
    // 添加預設的 PDF 檔案
    const defaultPDFs = CONFIG.DEFAULT_PDFS;
    
    defaultPDFs.forEach(pdf => {
        const option = document.createElement('option');
        option.value = pdf.value;
        option.textContent = pdf.text;
        selector.appendChild(option);
    });
}

// 解析分享連結
function parseSharedData() {
    const urlParams = new URLSearchParams(window.location.search);
    const dataParam = urlParams.get('data');
    
    if (dataParam) {
        try {
            const decodedData = decodeURIComponent(atob(dataParam));
            const sharedData = JSON.parse(decodedData);
            
            console.log('解析分享數據:', sharedData);
            
            // 載入分享的標註
            if (sharedData.annotations && Array.isArray(sharedData.annotations)) {
                annotations = sharedData.annotations;
                console.log('載入分享的標註:', annotations.length, '個');
            }
            
            // 載入 PDF
            if (sharedData.pdf) {
                console.log('載入分享的 PDF:', sharedData.pdf);
                
                // 設置 PDF 選擇器
                urlSelector.value = sharedData.pdf;
                
                // 載入 PDF 並應用設定
                loadPDFWithPromise(sharedData.pdf).then(() => {
                    // PDF 載入完成後應用其他設定
                    setTimeout(() => {
                        // 應用頁面設定
                        if (sharedData.page && sharedData.page !== currentPage) {
                            queueRenderPage(sharedData.page);
                        }
                        
                        // 應用縮放設定
                        if (sharedData.scale && sharedData.scale !== scale) {
                            scale = sharedData.scale;
                            queueRenderPage(currentPage);
                        }
                        
                        // 應用旋轉設定
                        if (sharedData.rotation !== undefined && sharedData.rotation !== rotation) {
                            rotation = sharedData.rotation;
                            updateRotationDisplay();
                            queueRenderPage(currentPage);
                        }
                        
                        // 顯示成功訊息
                        showSuccessMessage('分享內容載入成功！');
                        
                        // 如果有標註，自動打開側邊欄
                        if (annotations.length > 0) {
                            sidebar.classList.add('open');
                            updateAnnotationsList();
                        }
                    }, 1000);
                }).catch(error => {
                    console.error('載入分享 PDF 失敗:', error);
                    showErrorMessage('無法載入分享的 PDF 檔案');
                });
                
                return true; // 表示有分享數據
            }
        } catch (error) {
            console.error('解析分享數據失敗:', error);
            showErrorMessage('分享連結格式錯誤');
        }
    }
    
    return false; // 沒有分享數據
}

// 修改 loadPDF 函數，返回 Promise
function loadPDFWithPromise(url) {
    return new Promise((resolve, reject) => {
        showLoading(true);
        console.log('開始載入 PDF:', url);
        
        // 自動轉正PDF（設置旋轉角度為270度）
        rotation = 270;
        console.log('PDF 已自動轉正，旋轉角度設為:', rotation);
        updateRotationDisplay();
        
        pdfjsLib.getDocument(url).promise.then(function(pdfDoc_) {
            console.log('PDF 載入成功');
            pdfDoc = pdfDoc_;
            totalPages = pdfDoc.numPages;
            currentPage = 1;
            totalPagesSpan.textContent = totalPages;
            renderPage(currentPage, true);
            hideInitialMessage();
            showLoading(false);
            resolve();
        }).catch(function(error) {
            console.error('PDF 載入錯誤:', error);
            
            // 嘗試使用 fetch
            fetch(url)
                .then(response => {
                    if (!response.ok) throw new Error('HTTP ' + response.status);
                    return response.arrayBuffer();
                })
                .then(buffer => {
                    return pdfjsLib.getDocument({data: buffer}).promise;
                })
                .then(function(pdfDoc_) {
                    console.log('PDF 透過 fetch 載入成功');
                    pdfDoc = pdfDoc_;
                    totalPages = pdfDoc.numPages;
                    currentPage = 1;
                    totalPagesSpan.textContent = totalPages;
                    renderPage(currentPage, true);
                    hideInitialMessage();
                    showLoading(false);
                    resolve();
                })
                .catch(function(fetchError) {
                    console.error('Fetch 載入也失敗:', fetchError);
                    showLoading(false);
                    reject(fetchError);
                });
        });
    });
}

// 顯示成功訊息
function showSuccessMessage(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.classList.add('fade-out');
        setTimeout(() => {
            if (successDiv.parentNode) {
                successDiv.remove();
            }
        }, 300);
    }, 3000);
}

// 顯示錯誤訊息
function showErrorMessage(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        errorDiv.classList.add('fade-out');
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 300);
    }, 5000);
}

// 顯示縮放提示
function showZoomHint(zoomPercent) {
    // 移除舊的提示
    const existingHint = document.querySelector('.zoom-hint');
    if (existingHint) {
        existingHint.remove();
    }
    
    // 創建縮放提示
    const zoomHint = document.createElement('div');
    zoomHint.className = 'zoom-hint';
    zoomHint.textContent = `🔍 ${zoomPercent}%`;
    zoomHint.style.position = 'fixed';
    zoomHint.style.top = '50%';
    zoomHint.style.left = '50%';
    zoomHint.style.transform = 'translate(-50%, -50%)';
    zoomHint.style.background = 'rgba(0, 0, 0, 0.8)';
    zoomHint.style.color = 'white';
    zoomHint.style.padding = '10px 20px';
    zoomHint.style.borderRadius = '20px';
    zoomHint.style.fontSize = '18px';
    zoomHint.style.fontWeight = 'bold';
    zoomHint.style.zIndex = '9999';
    zoomHint.style.pointerEvents = 'none';
    zoomHint.style.opacity = '0';
    zoomHint.style.transition = 'opacity 0.2s ease';
    
    document.body.appendChild(zoomHint);
    
    // 顯示動畫
    setTimeout(() => {
        zoomHint.style.opacity = '1';
    }, 10);
    
    // 1秒後淡出
    setTimeout(() => {
        zoomHint.style.opacity = '0';
        setTimeout(() => {
            if (zoomHint.parentNode) {
                zoomHint.remove();
            }
        }, 200);
    }, 800);
}

// 鍵盤事件處理
document.addEventListener('keydown', function(e) {
    // 按下 Escape 鍵的處理
    if (e.key === 'Escape') {
        // 如果正在選取，取消選取
        if (isSelecting) {
            isSelecting = false;
            if (selectionPreview) {
                selectionPreview.remove();
                selectionPreview = null;
            }
            console.log('選取已取消');
        }
        // 如果在螢光筆模式，退出螢光筆模式
        else if (highlightMode) {
            highlightMode = false;
            highlightBtn.classList.remove('active');
            document.getElementById('pdfViewer').classList.remove('highlight-mode');
            document.getElementById('highlightStatus').classList.add('hidden');
            console.log('螢光筆模式已關閉');
        }
    }
});

// 滾輪縮放功能
pdfContainer.addEventListener('wheel', function(e) {
    // 檢查是否有載入的 PDF
    if (!pdfDoc) return;
    
    // 如果正在選取標註，不進行縮放
    if (isSelecting) return;
    
    // 防止頁面滾動
    e.preventDefault();
    
    // 計算縮放變化
    const zoomFactor = 0.1;
    const delta = e.deltaY > 0 ? -zoomFactor : zoomFactor;
    
    // 計算新的縮放比例（在移動設備上使用更保守的限制）
    const maxScale = /Mobile|Android|iPhone|iPad/.test(navigator.userAgent) ? 2.5 : 3.0;
    const newScale = Math.max(0.3, Math.min(maxScale, scale + delta));
    
    // 如果縮放比例沒有變化，直接返回
    if (newScale === scale) return;
    
    // 獲取滾輪位置相對於容器的座標
    const containerRect = pdfContainer.getBoundingClientRect();
    const mouseX = e.clientX - containerRect.left;
    const mouseY = e.clientY - containerRect.top;
    
    // 計算當前滾動位置
    const scrollLeft = pdfContainer.scrollLeft;
    const scrollTop = pdfContainer.scrollTop;
    
    // 計算滾輪位置在當前 PDF 中的絕對位置
    const absoluteX = mouseX + scrollLeft;
    const absoluteY = mouseY + scrollTop;
    
    // 計算滾輪位置在 PDF 中的相對比例（基於當前 canvas 尺寸）
    const relativeX = absoluteX / canvas.offsetWidth;
    const relativeY = absoluteY / canvas.offsetHeight;
    
    // 更新縮放比例
    const oldScale = scale;
    scale = newScale;
    
    // 重新渲染頁面
    queueRenderPage(currentPage);
    
    // 使用 setTimeout 確保渲染完成後再調整滾動位置
    setTimeout(() => {
        // 計算新的絕對位置
        const newAbsoluteX = relativeX * canvas.offsetWidth;
        const newAbsoluteY = relativeY * canvas.offsetHeight;
        
        // 計算新的滾動位置，保持滾輪位置不變
        const newScrollLeft = newAbsoluteX - mouseX;
        const newScrollTop = newAbsoluteY - mouseY;
        
        // 設置新的滾動位置
        pdfContainer.scrollLeft = Math.max(0, newScrollLeft);
        pdfContainer.scrollTop = Math.max(0, newScrollTop);
        
        console.log(`滾輪縮放: ${Math.round(oldScale * 100)}% → ${Math.round(scale * 100)}%`);
        
        // 顯示縮放提示
        showZoomHint(Math.round(scale * 100) + '%');
    }, 100);
});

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
        
        // 計算縮放比例（在移動設備上使用更保守的限制）
        const scaleFactor = currentDistance / initialDistance;
        const maxScale = /Mobile|Android|iPhone|iPad/.test(navigator.userAgent) ? 2.5 : 3.0;
        const newScale = Math.max(0.3, Math.min(maxScale, initialScale * scaleFactor));
        
        if (newScale !== scale) {
            scale = newScale;
            queueRenderPage(currentPage);
            showZoomHint(Math.round(scale * 100) + '%');
        }
        
        e.preventDefault();
    }
});

pdfContainer.addEventListener('touchend', function(e) {
    if (e.touches.length < 2) {
        isPinching = false;
    }
});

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

// 初始化
window.addEventListener('DOMContentLoaded', function() {
    showLoading(false);
    // 移除全域 loadFromLocal()，改為在載入 PDF 時才載入對應標註
    
    // 初始化旋轉角度顯示
    updateRotationDisplay();
    
    // 檢查是否有分享數據
    const hasSharedData = parseSharedData();
    
    // 如果沒有分享數據，才掃描 PDF 資料夾
    if (!hasSharedData) {
        scanPDFFolder();
        console.log('PDF 閱讀器已準備就緒，請選擇要載入的 PDF 檔案');
    }
}); 