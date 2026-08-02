/**
 * 墨·隙 — 截图导出功能
 * 将明信片导出为图片，支持下载和分享
 */

const Screenshot = (function() {
    'use strict';

    /**
     * 将明信片导出为图片并下载
     * @param {object} options - 选项
     * @param {string} options.text - 文字内容
     * @param {string} options.mood - 情绪类型
     * @param {string} options.date - 日期
     * @param {string} options.filename - 文件名
     */
    function downloadPostcard(options = {}) {
        try {
            const dataUrl = PostcardGenerator.exportImage(null, options);
            
            const link = document.createElement('a');
            link.download = options.filename || `墨·隙明信片_${options.date || '今日'}.png`;
            link.href = dataUrl;
            link.click();
            
            return true;
        } catch (e) {
            console.error('导出图片失败:', e);
            return false;
        }
    }

    /**
     * 复制明信片图片到剪贴板
     * @param {object} options - 选项
     * @returns {Promise<boolean>}
     */
    async function copyToClipboard(options = {}) {
        try {
            const dataUrl = PostcardGenerator.exportImage(null, options);
            
            // 将 dataURL 转换为 Blob
            const blob = await dataURLtoBlob(dataUrl);
            
            // 写入剪贴板
            if (navigator.clipboard && window.ClipboardItem) {
                await navigator.clipboard.write([
                    new ClipboardItem({
                        'image/png': blob
                    })
                ]);
                return true;
            }
            
            return false;
        } catch (e) {
            console.error('复制到剪贴板失败:', e);
            return false;
        }
    }

    /**
     * 复制分享文字到剪贴板
     * @param {object} options - 选项
     * @returns {Promise<boolean>}
     */
    async function copyShareText(options = {}) {
        try {
            const text = generateShareText(options);
            
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(text);
                return true;
            }
            
            // 降级方案
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            
            return true;
        } catch (e) {
            console.error('复制文字失败:', e);
            return false;
        }
    }

    /**
     * 生成分享文字
     */
    function generateShareText(options = {}) {
        const toneInfo = WuxingKnowledge.getTone(options.mood || 'calm');
        const text = options.text || '';
        const date = options.date || '';
        
        const shareTexts = [
            `「${text.substring(0, 20)}${text.length > 20 ? '...' : ''}」\n\n这是我的${toneInfo.moodName}心情，\n${toneInfo.toneName}音·${toneInfo.wuxingName}行\n—— 墨·隙，时间胶囊音乐明信片`,
            
            `今天的心情：${toneInfo.moodName}\n${toneInfo.description}\n\n「${text.substring(0, 30)}${text.length > 30 ? '...' : ''}」\n—— 墨·隙明信片`,
            
            `${toneInfo.poem}\n\n「${text.substring(0, 20)}${text.length > 20 ? '...' : ''}」\n${date || ''} ${toneInfo.toneName}音\n—— 墨·隙，寄给未来的自己`
        ];
        
        return shareTexts[Math.floor(Math.random() * shareTexts.length)];
    }

    /**
     * 分享（使用 Web Share API）
     * @param {object} options - 选项
     * @returns {Promise<boolean>}
     */
    async function share(options = {}) {
        try {
            if (navigator.share) {
                const shareData = {
                    title: '墨·隙 — 我的音乐明信片',
                    text: generateShareText(options),
                };
                
                // 尝试分享图片
                const dataUrl = PostcardGenerator.exportImage(null, options);
                const blob = await dataURLtoBlob(dataUrl);
                const file = new File([blob], '明信片.png', { type: 'image/png' });
                
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    shareData.files = [file];
                }
                
                await navigator.share(shareData);
                return true;
            }
            
            return false;
        } catch (e) {
            if (e.name !== 'AbortError') {
                console.error('分享失败:', e);
            }
            return false;
        }
    }

    /**
     * dataURL 转 Blob
     */
    function dataURLtoBlob(dataUrl) {
        return new Promise((resolve) => {
            const arr = dataUrl.split(',');
            const mime = arr[0].match(/:(.*?);/)[1];
            const bstr = atob(arr[1]);
            let n = bstr.length;
            const u8arr = new Uint8Array(n);
            
            while (n--) {
                u8arr[n] = bstr.charCodeAt(n);
            }
            
            resolve(new Blob([u8arr], { type: mime }));
        });
    }

    /**
     * 生成缩略图（用于历史记录等）
     * @param {object} options - 选项
     * @returns {string} data URL
     */
    function generateThumbnail(options = {}) {
        return PostcardGenerator.generateThumbnail(options);
    }

    /**
     * 保存为文件（兼容旧浏览器）
     * @param {string} dataUrl - data URL
     * @param {string} filename - 文件名
     */
    function saveAs(dataUrl, filename) {
        const link = document.createElement('a');
        link.download = filename;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // 暴露公共 API
    return {
        downloadPostcard,
        copyToClipboard,
        copyShareText,
        share,
        generateThumbnail,
        saveAs,
        generateShareText
    };

})();

// 兼容 CommonJS 和浏览器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Screenshot;
}
