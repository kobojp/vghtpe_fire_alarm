// PDF 閱讀器配置文件

// PDF 資料夾配置
const CONFIG = {
    // PDF 資料夾路徑配置
    PDF_FOLDER: {
        PATH: './pdf/',
        FULL_PATH: './pdf/'
    },
    
    // 預設 PDF 檔案列表
    DEFAULT_PDFS: [
        // 思源樓火警圖 (114.8.29)
        {
            text: '思源樓1F火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓1F.pdf'
        },
        {
            text: '思源樓2F火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓2F.pdf'
        },
        {
            text: '思源樓3F火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓3F.pdf'
        },
        {
            text: '思源樓4F火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓4F.pdf'
        },
        {
            text: '思源樓5F火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓5F.pdf'
        },
        {
            text: '思源樓6F火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓6F.pdf'
        },
        {
            text: '思源樓7F火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓7F.pdf'
        },
        {
            text: '思源樓8F火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓8F.pdf'
        },
        {
            text: '思源樓9F火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓9F.pdf'
        },
        {
            text: '思源樓10F火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓10F.pdf'
        },
        {
            text: '思源樓11F火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓11F.pdf'
        },
        {
            text: '思源樓B1F火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓B1F.pdf'
        },
        {
            text: '思源樓RF火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓RF.pdf'
        },
        {
            text: '思源樓RF~1F火警圖',
            value: './pdf/114.8.29 思源樓火警圖PDF/思源樓RF~1F.pdf'
        },
        
        // 長青樓火警圖 (114.8.30)
        {
            text: '長青樓1F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓1F 火警.pdf'
        },
        {
            text: '長青樓2F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓2F 火警.pdf'
        },
        {
            text: '長青樓3F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓3F 火警.pdf'
        },
        {
            text: '長青樓4F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓4F 火警.pdf'
        },
        {
            text: '長青樓5F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓5F 火警.pdf'
        },
        {
            text: '長青樓6F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓6F 火警.pdf'
        },
        {
            text: '長青樓7F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓7F 火警.pdf'
        },
        {
            text: '長青樓8F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓8F 火警.pdf'
        },
        {
            text: '長青樓9F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓9F 火警.pdf'
        },
        {
            text: '長青樓10F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓10F 火警.pdf'
        },
        {
            text: '長青樓11F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓11F 火警.pdf'
        },
        {
            text: '長青樓12F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓12F 火警.pdf'
        },
        {
            text: '長青樓B1F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓B1F 火警.pdf'
        },
        {
            text: '長青樓B2F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓B2F 火警.pdf'
        },
        {
            text: '長青樓B3F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓B3F 火警.pdf'
        },
        {
            text: '長青樓R1F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓R1F 火警.pdf'
        },
        {
            text: '長青樓R2F火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓R2F 火警.pdf'
        },
        {
            text: '長青樓 R2F~B3 火警圖',
            value: './pdf/114.8.30 長青樓火警圖PDF/長青樓 R2F~B3 火警.pdf'
        },
        
        // 致德樓火警圖 (114.8.30)
        {
            text: '致德樓1F火警圖',
            value: './pdf/114.8.30 致德樓火警圖PDF/致德樓1F火警.pdf'
        },
        {
            text: '致德樓2F火警圖',
            value: './pdf/114.8.30 致德樓火警圖PDF/致德樓2F火警.pdf'
        },
        {
            text: '致德樓3F火警圖',
            value: './pdf/114.8.30 致德樓火警圖PDF/致德樓3F火警.pdf'
        },
        {
            text: '致德樓4F火警圖',
            value: './pdf/114.8.30 致德樓火警圖PDF/致德樓4F火警.pdf'
        },
        {
            text: '致德樓5F火警圖',
            value: './pdf/114.8.30 致德樓火警圖PDF/致德樓5F火警.pdf'
        },
        {
            text: '致德樓6F火警圖',
            value: './pdf/114.8.30 致德樓火警圖PDF/致德樓6F火警.pdf'
        },
        {
            text: '致德樓7F火警圖',
            value: './pdf/114.8.30 致德樓火警圖PDF/致德樓7F火警.pdf'
        },
        {
            text: '致德樓8F火警圖',
            value: './pdf/114.8.30 致德樓火警圖PDF/致德樓8F火警.pdf'
        },
        {
            text: '致德樓B1F火警圖',
            value: './pdf/114.8.30 致德樓火警圖PDF/致德樓B1F火警.pdf'
        },
        {
            text: '致德樓R1F火警圖',
            value: './pdf/114.8.30 致德樓火警圖PDF/致德樓R1F火警.pdf'
        },
        {
            text: '致德樓R2F火警圖',
            value: './pdf/114.8.30 致德樓火警圖PDF/致德樓R2F火警.pdf'
        },
        {
            text: '致德樓R3F火警圖',
            value: './pdf/114.8.30 致德樓火警圖PDF/致德樓R3F火警.pdf'
        },
        {
            text: '致德樓R3F~B1F 火警圖',
            value: './pdf/114.8.30 致德樓火警圖PDF/致德樓R3F~B1F 火警 .pdf'
        },
        
        // 身障中心火警圖 (114.8.30)
        {
            text: '身障中心1F火警圖',
            value: './pdf/114.8.30 身障中心火警圖PDF/身障中心1F火警.pdf'
        },
        {
            text: '身障中心2F火警圖',
            value: './pdf/114.8.30 身障中心火警圖PDF/身障中心2F火警.pdf'
        },
        {
            text: '身障中心3F火警圖',
            value: './pdf/114.8.30 身障中心火警圖PDF/身障中心3F火警.pdf'
        },
        {
            text: '身障中心4F火警圖',
            value: './pdf/114.8.30 身障中心火警圖PDF/身障中心4F火警.pdf'
        },
        {
            text: '身障中心5F火警圖',
            value: './pdf/114.8.30 身障中心火警圖PDF/身障中心5F火警.pdf'
        },
        {
            text: '身障中心6F火警圖',
            value: './pdf/114.8.30 身障中心火警圖PDF/身障中心6F火警.pdf'
        },
        {
            text: '身障中心7F火警圖',
            value: './pdf/114.8.30 身障中心火警圖PDF/身障中心7F火警.pdf'
        },
        {
            text: '身障中心8F火警圖',
            value: './pdf/114.8.30 身障中心火警圖PDF/身障中心8F火警.pdf'
        },
        {
            text: '身障中心B1F火警圖',
            value: './pdf/114.8.30 身障中心火警圖PDF/身障中心B1F火警.pdf'
        },
        {
            text: '身障中心 8F~B1F火警圖',
            value: './pdf/114.8.30 身障中心火警圖PDF/身障中心 8F~B1F.pdf'
        }
    ]
};

// 獲取 PDF URL 的函數
function getPDFUrl(fileName) {
    // 確保檔案名稱不包含路徑
    const cleanFileName = fileName.split('/').pop();
    
    // 構建完整的 PDF URL
    const url = CONFIG.PDF_FOLDER.PATH + cleanFileName;
    
    console.log(`getPDFUrl: ${fileName} -> ${cleanFileName} -> ${url}`);
    return url;
}

// 導出配置（如果在模組環境中）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, getPDFUrl };
}