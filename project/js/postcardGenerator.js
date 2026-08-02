/**
 * 墨·隙 — 明信片生成器
 * 生成明信片视觉效果，包括粒子背景、文字、五音印章等
 */

const PostcardGenerator = (function() {
    'use strict';

    // 默认配置
    const config = {
        width: 600,
        height: 450,
        padding: 40,
        textPadding: 30
    };

    /**
     * 生成明信片
     * @param {HTMLCanvasElement} canvas - Canvas 元素
     * @param {object} options - 选项
     * @param {string} options.text - 文字内容
     * @param {string} options.mood - 情绪类型
     * @param {string} options.date - 日期
     * @param {boolean} options.animate - 是否带动画
     */
    function generate(canvas, options = {}) {
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const toneInfo = WuxingKnowledge.getTone(options.mood || 'calm');
        
        // 设置画布尺寸
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const width = rect.width || config.width;
        const height = rect.height || config.height;
        
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);
        
        // 绘制背景
        drawBackground(ctx, width, height, toneInfo);
        
        // 绘制水墨装饰
        drawInkDecorations(ctx, width, height, toneInfo);
        
        // 绘制五音印章
        drawSeal(ctx, width, height, toneInfo);
        
        // 绘制文字
        if (options.text) {
            drawText(ctx, options.text, width, height, toneInfo);
        }
        
        // 绘制日期
        if (options.date) {
            drawDate(ctx, options.date, width, height);
        }
        
        // 绘制纸张纹理
        drawPaperTexture(ctx, width, height);
        
        // 启动粒子动画
        if (options.animate) {
            startPostcardParticles(canvas, toneInfo);
        }
    }

    /**
     * 绘制背景渐变
     */
    function drawBackground(ctx, width, height, toneInfo) {
        const gradient = ctx.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, toneInfo.gradientStart);
        gradient.addColorStop(1, toneInfo.gradientEnd);
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        
        // 添加一些微妙的色彩变化
        const radialGradient = ctx.createRadialGradient(
            width * 0.3, height * 0.3, 0,
            width * 0.3, height * 0.3, width * 0.6
        );
        radialGradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
        radialGradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = radialGradient;
        ctx.fillRect(0, 0, width, height);
    }

    /**
     * 绘制水墨装饰
     */
    function drawInkDecorations(ctx, width, height, toneInfo) {
        ctx.save();
        
        // 墨色晕染块
        const inkColor = toneInfo.colorHex + '20';
        
        // 左上角晕染
        drawInkBlob(ctx, 0, 0, width * 0.4, height * 0.3, inkColor);
        
        // 右下角晕染
        drawInkBlob(ctx, width, height, width * 0.5, height * 0.4, inkColor);
        
        // 中间偏下的淡墨
        drawInkBlob(ctx, width * 0.6, height * 0.7, width * 0.3, height * 0.2, inkColor);
        
        ctx.restore();
    }

    /**
     * 绘制水墨晕染块
     */
    function drawInkBlob(ctx, x, y, w, h, color) {
        ctx.save();
        ctx.globalAlpha = 0.5;
        
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, Math.max(w, h));
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.5, color + '80');
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        
        // 不规则形状
        const points = 12;
        for (let i = 0; i <= points; i++) {
            const angle = (Math.PI * 2 * i) / points;
            const radius = (w + Math.random() * h * 0.2) * (0.7 + Math.sin(angle * 3) * 0.3);
            const px = x + Math.cos(angle) * radius;
            const py = y + Math.sin(angle) * radius * 0.7;
            
            if (i === 0) {
                ctx.moveTo(px, py);
            } else {
                ctx.lineTo(px, py);
            }
        }
        
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    /**
     * 绘制五音印章
     */
    function drawSeal(ctx, width, height, toneInfo) {
        const sealSize = 60;
        const sealX = width - 50;
        const sealY = 50;
        
        ctx.save();
        
        // 印章背景
        ctx.fillStyle = toneInfo.colorHex;
        ctx.globalAlpha = 0.85;
        
        // 轻微旋转
        ctx.translate(sealX, sealY);
        ctx.rotate(-0.05);
        
        // 印章形状（圆角矩形）
        roundRect(ctx, -sealSize/2, -sealSize/2, sealSize, sealSize, 4);
        ctx.fill();
        
        // 印章文字 - 五音
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.95;
        ctx.font = 'bold 28px "Ma Shan Zheng", "ZCOOL XiaoWei", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(toneInfo.toneName, 0, -8);
        
        // 印章小字 - 五行
        ctx.font = '12px "ZCOOL XiaoWei", serif';
        ctx.fillText(toneInfo.wuxingName, 0, 16);
        
        ctx.restore();
    }

    /**
     * 绘制文字
     */
    function drawText(ctx, text, width, height, toneInfo) {
        ctx.save();
        
        const padding = config.textPadding;
        const maxWidth = width - padding * 2;
        const textY = height * 0.55;
        
        ctx.fillStyle = '#3d3425';
        ctx.font = '20px "ZCOOL XiaoWei", "Ma Shan Zheng", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.lineHeight = 1.8;
        
        // 文字换行
        const lines = wrapText(text, maxWidth, ctx.font);
        const lineHeight = 36;
        const startY = textY - (lines.length * lineHeight) / 2;
        
        lines.forEach((line, index) => {
            ctx.globalAlpha = 0.6 + index * 0.05;
            ctx.fillText(line, width / 2, startY + index * lineHeight);
        });
        
        ctx.restore();
    }

    /**
     * 绘制日期
     */
    function drawDate(ctx, date, width, height) {
        ctx.save();
        ctx.fillStyle = '#8a7b60';
        ctx.font = 'italic 14px "Cormorant Garamond", serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.globalAlpha = 0.6;
        ctx.fillText(date, config.textPadding, height - config.textPadding);
        ctx.restore();
    }

    /**
     * 绘制纸张纹理
     */
    function drawPaperTexture(ctx, width, height) {
        ctx.save();
        ctx.globalAlpha = 0.03;
        
        // 简单的噪点纹理
        for (let i = 0; i < 200; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const size = Math.random() * 2;
            
            ctx.fillStyle = Math.random() > 0.5 ? '#000' : '#fff';
            ctx.fillRect(x, y, size, size);
        }
        
        ctx.restore();
    }

    /**
     * 文字换行
     */
    function wrapText(text, maxWidth, font) {
        const lines = [];
        const chars = text.split('');
        let currentLine = '';
        
        // 创建临时 canvas 测量文字
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.font = font;
        
        for (const char of chars) {
            const testLine = currentLine + char;
            const metrics = tempCtx.measureText(testLine);
            
            if (metrics.width > maxWidth && currentLine) {
                lines.push(currentLine);
                currentLine = char;
            } else {
                currentLine = testLine;
            }
            
            // 换行符
            if (char === '\n') {
                lines.push(currentLine.trim());
                currentLine = '';
            }
        }
        
        if (currentLine) {
            lines.push(currentLine);
        }
        
        return lines.slice(0, 4); // 最多4行
    }

    /**
     * 圆角矩形
     */
    function roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    /**
     * 启动明信片粒子动画
     */
    let postcardParticles = [];
    let postcardAnimationId = null;

    function startPostcardParticles(canvas, toneInfo) {
        if (postcardAnimationId) {
            cancelAnimationFrame(postcardAnimationId);
        }
        
        const ctx = canvas.getContext('2d');
        const rect = canvas.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        
        // 创建粒子
        postcardParticles = [];
        const particleCount = 20;
        
        for (let i = 0; i < particleCount; i++) {
            postcardParticles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                size: 1 + Math.random() * 3,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: -Math.random() * 0.5,
                opacity: 0.1 + Math.random() * 0.3,
                color: toneInfo.particleColors[Math.floor(Math.random() * toneInfo.particleColors.length)],
                phase: Math.random() * Math.PI * 2
            });
        }
        
        function animate() {
            ctx.save();
            
            // 淡化
            ctx.fillStyle = 'rgba(250, 247, 242, 0.02)';
            ctx.fillRect(0, 0, width, height);
            
            // 更新和绘制粒子
            postcardParticles.forEach(p => {
                p.phase += 0.02;
                p.x += p.speedX + Math.sin(p.phase) * 0.3;
                p.y += p.speedY;
                
                // 循环
                if (p.y < -10) {
                    p.y = height + 10;
                    p.x = Math.random() * width;
                }
                if (p.x < -10) p.x = width + 10;
                if (p.x > width + 10) p.x = -10;
                
                // 绘制
                ctx.globalAlpha = p.opacity;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            });
            
            ctx.restore();
            
            postcardAnimationId = requestAnimationFrame(animate);
        }
        
        animate();
    }

    /**
     * 停止明信片粒子动画
     */
    function stopPostcardParticles() {
        if (postcardAnimationId) {
            cancelAnimationFrame(postcardAnimationId);
            postcardAnimationId = null;
        }
        postcardParticles = [];
    }

    /**
     * 生成静态图片（用于历史缩略图）
     * @param {object} options - 选项
     * @returns {string} data URL
     */
    function generateThumbnail(options = {}) {
        const canvas = document.createElement('canvas');
        canvas.width = 150;
        canvas.height = 200;
        
        const ctx = canvas.getContext('2d');
        const toneInfo = WuxingKnowledge.getTone(options.mood || 'calm');
        
        // 背景
        const gradient = ctx.createLinearGradient(0, 0, 150, 200);
        gradient.addColorStop(0, toneInfo.gradientStart);
        gradient.addColorStop(1, toneInfo.gradientEnd);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 150, 200);
        
        // 墨色晕染
        ctx.fillStyle = toneInfo.colorHex + '15';
        ctx.beginPath();
        ctx.arc(75, 100, 60, 0, Math.PI * 2);
        ctx.fill();
        
        // 印章
        ctx.fillStyle = toneInfo.colorHex;
        ctx.globalAlpha = 0.8;
        ctx.fillRect(110, 15, 25, 25);
        ctx.fillStyle = '#fff';
        ctx.font = '14px "Ma Shan Zheng", serif';
        ctx.textAlign = 'center';
        ctx.fillText(toneInfo.toneName, 122, 32);
        
        // 文字预览
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = '#3d3425';
        ctx.font = '10px "ZCOOL XiaoWei", serif';
        ctx.textAlign = 'center';
        
        if (options.text) {
            const shortText = options.text.substring(0, 15);
            ctx.fillText(shortText, 75, 120);
        }
        
        // 日期
        ctx.globalAlpha = 0.4;
        ctx.font = 'italic 9px "Cormorant Garamond", serif';
        ctx.textAlign = 'left';
        ctx.fillText(options.date || '', 15, 185);
        
        return canvas.toDataURL('image/png');
    }

    /**
     * 导出明信片为图片
     * @param {HTMLCanvasElement} canvas - Canvas 元素
     * @param {object} options - 选项
     * @returns {string} data URL
     */
    function exportImage(canvas, options = {}) {
        // 创建高清导出画布
        const exportCanvas = document.createElement('canvas');
        const exportCtx = exportCanvas.getContext('2d');
        
        const exportWidth = options.width || 1200;
        const exportHeight = options.height || 900;
        
        exportCanvas.width = exportWidth;
        exportCanvas.height = exportHeight;
        
        // 重新绘制高清版本
        const toneInfo = WuxingKnowledge.getTone(options.mood || 'calm');
        
        // 背景
        const gradient = exportCtx.createLinearGradient(0, 0, exportWidth, exportHeight);
        gradient.addColorStop(0, toneInfo.gradientStart);
        gradient.addColorStop(1, toneInfo.gradientEnd);
        exportCtx.fillStyle = gradient;
        exportCtx.fillRect(0, 0, exportWidth, exportHeight);
        
        // 墨色晕染
        exportCtx.fillStyle = toneInfo.colorHex + '15';
        exportCtx.beginPath();
        exportCtx.arc(exportWidth * 0.3, exportHeight * 0.3, exportWidth * 0.3, 0, Math.PI * 2);
        exportCtx.fill();
        
        exportCtx.fillStyle = toneInfo.colorHex + '10';
        exportCtx.beginPath();
        exportCtx.arc(exportWidth * 0.7, exportHeight * 0.7, exportWidth * 0.35, 0, Math.PI * 2);
        exportCtx.fill();
        
        // 印章
        const sealSize = 100;
        exportCtx.save();
        exportCtx.translate(exportWidth - 80, 80);
        exportCtx.rotate(-0.05);
        exportCtx.fillStyle = toneInfo.colorHex;
        exportCtx.globalAlpha = 0.85;
        
        exportCtx.fillRect(-sealSize/2, -sealSize/2, sealSize, sealSize);
        
        exportCtx.fillStyle = '#ffffff';
        exportCtx.globalAlpha = 0.95;
        exportCtx.font = 'bold 48px "Ma Shan Zheng", "ZCOOL XiaoWei", serif';
        exportCtx.textAlign = 'center';
        exportCtx.textBaseline = 'middle';
        exportCtx.fillText(toneInfo.toneName, 0, -12);
        
        exportCtx.font = '20px "ZCOOL XiaoWei", serif';
        exportCtx.fillText(toneInfo.wuxingName, 0, 28);
        exportCtx.restore();
        
        // 文字
        if (options.text) {
            exportCtx.fillStyle = '#3d3425';
            exportCtx.font = '36px "ZCOOL XiaoWei", "Ma Shan Zheng", serif';
            exportCtx.textAlign = 'center';
            exportCtx.textBaseline = 'top';
            
            const maxWidth = exportWidth - 120;
            const lines = wrapText(options.text, maxWidth, exportCtx.font);
            const lineHeight = 64;
            const startY = exportHeight * 0.5 - (lines.length * lineHeight) / 2;
            
            lines.forEach((line, index) => {
                exportCtx.globalAlpha = 0.7 + index * 0.05;
                exportCtx.fillText(line, exportWidth / 2, startY + index * lineHeight);
            });
        }
        
        // 日期
        if (options.date) {
            exportCtx.fillStyle = '#8a7b60';
            exportCtx.font = 'italic 24px "Cormorant Garamond", serif';
            exportCtx.textAlign = 'left';
            exportCtx.textBaseline = 'bottom';
            exportCtx.globalAlpha = 0.6;
            exportCtx.fillText(options.date, 60, exportHeight - 60);
        }
        
        // 装饰文字 - 墨·隙
        exportCtx.fillStyle = '#c9bda3';
        exportCtx.font = '16px "Ma Shan Zheng", serif';
        exportCtx.textAlign = 'right';
        exportCtx.globalAlpha = 0.4;
        exportCtx.fillText('墨·隙', exportWidth - 60, exportHeight - 60);
        
        return exportCanvas.toDataURL('image/png');
    }

    // 暴露公共 API
    return {
        generate,
        generateThumbnail,
        exportImage,
        stopPostcardParticles,
        config
    };

})();

// 兼容 CommonJS 和浏览器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PostcardGenerator;
}
