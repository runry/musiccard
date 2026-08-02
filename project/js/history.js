/**
 * 墨·隙 — 历史记录管理
 * localStorage 保存历史记录，支持最多 20 张明信片
 */

const HistoryManager = (function() {
    'use strict';

    const STORAGE_KEY = 'moxi_postcard_history';
    const MAX_ITEMS = 20;

    /**
     * 获取所有历史记录
     * @returns {Array} 历史记录数组（按时间倒序）
     */
    function getAll() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (!data) return [];
            const items = JSON.parse(data);
            return Array.isArray(items) ? items : [];
        } catch (e) {
            console.error('读取历史记录失败:', e);
            return [];
        }
    }

    /**
     * 添加一条历史记录
     * @param {object} item - 记录项
     * @param {string} item.text - 文字内容
     * @param {string} item.mood - 情绪类型
     * @param {string} item.date - 日期
     * @returns {object} 添加后的记录项（含 id 和 createdAt）
     */
    function add(item) {
        const items = getAll();
        
        const newItem = {
            id: generateId(),
            text: item.text || '',
            mood: item.mood || 'calm',
            date: item.date || formatDate(new Date()),
            createdAt: Date.now(),
            toneName: WuxingKnowledge.getTone(item.mood).toneName,
            wuxingName: WuxingKnowledge.getTone(item.mood).wuxingName
        };
        
        // 添加到开头
        items.unshift(newItem);
        
        // 限制数量
        if (items.length > MAX_ITEMS) {
            items.splice(MAX_ITEMS);
        }
        
        save(items);
        
        return newItem;
    }

    /**
     * 保存到 localStorage
     */
    function save(items) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch (e) {
            console.error('保存历史记录失败:', e);
        }
    }

    /**
     * 删除一条记录
     * @param {string} id - 记录 ID
     * @returns {boolean} 是否删除成功
     */
    function remove(id) {
        const items = getAll();
        const index = items.findIndex(item => item.id === id);
        
        if (index === -1) return false;
        
        items.splice(index, 1);
        save(items);
        return true;
    }

    /**
     * 清空所有历史记录
     */
    function clear() {
        save([]);
    }

    /**
     * 渲染历史记录到页面
     * @param {HTMLElement} container - 容器元素
     * @param {HTMLElement} countEl - 数量元素
     * @param {HTMLElement} emptyEl - 空状态元素
     */
    function render(container, countEl, emptyEl) {
        const items = getAll();
        
        if (!container) return;
        
        container.innerHTML = '';
        
        if (items.length === 0) {
            if (emptyEl) emptyEl.style.display = 'block';
            if (countEl) countEl.textContent = '0 张';
            return;
        }
        
        if (emptyEl) emptyEl.style.display = 'none';
        if (countEl) countEl.textContent = `${items.length} 张`;
        
        items.forEach((item, index) => {
            const thumb = createThumbnailElement(item, index);
            container.appendChild(thumb);
        });
    }

    /**
     * 创建缩略图元素
     * @param {object} item - 记录项
     * @param {number} index - 索引
     * @returns {HTMLElement} 缩略图元素
     */
    function createThumbnailElement(item, index) {
        const toneInfo = WuxingKnowledge.getTone(item.mood);
        
        const div = document.createElement('div');
        div.className = 'history-thumb';
        div.style.animationDelay = `${index * 0.05}s`;
        div.dataset.id = item.id;
        
        // 墨色晕染缩略图 - 用 Canvas 绘制
        const canvas = document.createElement('canvas');
        canvas.className = 'history-thumb-canvas';
        canvas.width = 150;
        canvas.height = 105;
        
        const ctx = canvas.getContext('2d');
        
        // 背景渐变
        const gradient = ctx.createLinearGradient(0, 0, 150, 105);
        gradient.addColorStop(0, toneInfo.gradientStart);
        gradient.addColorStop(1, toneInfo.gradientEnd);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 150, 105);
        
        // 墨色晕染效果
        ctx.fillStyle = toneInfo.colorHex + '20';
        ctx.beginPath();
        ctx.arc(50, 40, 40, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = toneInfo.colorHex + '15';
        ctx.beginPath();
        ctx.arc(100, 70, 35, 0, Math.PI * 2);
        ctx.fill();
        
        // 迷你印章
        ctx.fillStyle = toneInfo.colorHex;
        ctx.globalAlpha = 0.7;
        ctx.fillRect(115, 12, 22, 22);
        ctx.fillStyle = '#fff';
        ctx.globalAlpha = 0.9;
        ctx.font = '14px "Ma Shan Zheng", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(toneInfo.toneName, 126, 23);
        
        div.appendChild(canvas);
        
        // 信息区域
        const info = document.createElement('div');
        info.className = 'history-thumb-info';
        
        const dateEl = document.createElement('div');
        dateEl.className = 'history-thumb-date';
        dateEl.textContent = item.date;
        info.appendChild(dateEl);
        
        const textEl = document.createElement('div');
        textEl.className = 'history-thumb-text';
        textEl.textContent = item.text.substring(0, 12) + (item.text.length > 12 ? '...' : '');
        info.appendChild(textEl);
        
        div.appendChild(info);
        
        // 点击事件
        div.addEventListener('click', () => {
            loadItem(item.id);
        });
        
        return div;
    }

    /**
     * 加载一条历史记录
     * @param {string} id - 记录 ID
     */
    function loadItem(id) {
        const items = getAll();
        const item = items.find(i => i.id === id);
        
        if (!item) return;
        
        // 触发加载事件
        window.dispatchEvent(new CustomEvent('history:load', {
            detail: item
        }));
        
        // 更新页面状态
        if (typeof updatePostcardDisplay === 'function') {
            updatePostcardDisplay(item);
        }
        
        // 切换到结果页
        if (typeof goToStage === 'function') {
            goToStage('result');
        }
    }

    /**
     * 检查是否是新添加的项（用于高亮显示）
     * @param {object} item - 记录项
     * @param {number} thresholdMs - 时间阈值（毫秒）
     * @returns {boolean}
     */
    function isNewItem(item, thresholdMs = 5000) {
        return Date.now() - item.createdAt < thresholdMs;
    }

    /**
     * 生成唯一 ID
     */
    function generateId() {
        return 'postcard_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * 格式化日期
     */
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}.${month}.${day}`;
    }

    /**
     * 获取历史记录数量
     */
    function getCount() {
        return getAll().length;
    }

    /**
     * 获取最新的一条记录
     */
    function getLatest() {
        const items = getAll();
        return items.length > 0 ? items[0] : null;
    }

    /**
     * 导出历史记录
     */
    function exportData() {
        return JSON.stringify(getAll(), null, 2);
    }

    /**
     * 导入历史记录
     */
    function importData(jsonString) {
        try {
            const items = JSON.parse(jsonString);
            if (!Array.isArray(items)) return false;
            save(items.slice(0, MAX_ITEMS));
            return true;
        } catch (e) {
            console.error('导入历史记录失败:', e);
            return false;
        }
    }

    // 暴露公共 API
    return {
        getAll,
        add,
        save,
        remove,
        clear,
        render,
        createThumbnailElement,
        loadItem,
        isNewItem,
        getCount,
        getLatest,
        exportData,
        importData,
        MAX_ITEMS
    };

})();

// 兼容 CommonJS 和浏览器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HistoryManager;
}
