/**
 * 墨·隙 — 优化功能集合
 * 性能优化、可访问性、降级方案等
 */

const Optimizations = (function() {
    'use strict';

    // 性能检测结果
    let performanceInfo = null;

    /**
     * 初始化所有优化
     */
    function init() {
        detectPerformance();
        setupIdleCallbacks();
        setupLazyFeatures();
        setupErrorHandling();
        
        // 如果性能差，降低效果
        if (performanceInfo.isLowEnd) {
            reduceAnimations();
        }
        
        // 减少动画模式
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            reduceAnimations();
        }
    }

    /**
     * 性能检测
     */
    function detectPerformance() {
        const info = {
            cores: navigator.hardwareConcurrency || 4,
            memory: navigator.deviceMemory || 4,
            isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
            isLowEnd: false,
            dpr: window.devicePixelRatio || 1
        };
        
        // 判断是否为低端设备
        info.isLowEnd = info.isMobile && (info.cores <= 4 || info.memory <= 2);
        
        performanceInfo = info;
        return info;
    }

    /**
     * 获取性能信息
     */
    function getPerformanceInfo() {
        return performanceInfo || detectPerformance();
    }

    /**
     * 减少动画效果（低端设备/用户偏好）
     */
    function reduceAnimations() {
        document.documentElement.classList.add('reduced-motion');
        
        // 减少粒子数量
        if (typeof ParticleSystem !== 'undefined') {
            // 通过 CSS 变量或其他方式调整
        }
    }

    /**
     * 设置空闲回调
     */
    function setupIdleCallbacks() {
        // 使用 requestIdleCallback 进行非关键操作
        const runWhenIdle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1000));
        
        runWhenIdle(() => {
            // 预加载字体
            preloadFonts();
            
            // 预热历史记录
            if (typeof HistoryManager !== 'undefined') {
                HistoryManager.getAll();
            }
        });
    }

    /**
     * 预加载字体
     */
    function preloadFonts() {
        const fonts = [
            'Ma Shan Zheng',
            'ZCOOL XiaoWei',
            'Cormorant Garamond'
        ];
        
        if (document.fonts && document.fonts.load) {
            fonts.forEach(font => {
                document.fonts.load(`16px "${font}"`).catch(() => {});
            });
        }
    }

    /**
     * 设置延迟加载功能
     */
    function setupLazyFeatures() {
        // 页面加载后再初始化重资源
        window.addEventListener('load', () => {
            setTimeout(() => {
                // 初始化音乐引擎（预加载）
                if (typeof WuxingMusicEngine !== 'undefined') {
                    WuxingMusicEngine.init();
                }
            }, 2000);
        });
    }

    /**
     * 设置错误处理
     */
    function setupErrorHandling() {
        // 全局错误捕获
        window.addEventListener('error', (e) => {
            console.warn('捕获到错误:', e.message);
            // 可以在这里添加错误上报
            return false;
        });
        
        // Promise 错误
        window.addEventListener('unhandledrejection', (e) => {
            console.warn('未处理的 Promise 拒绝:', e.reason);
            e.preventDefault();
        });
    }

    /**
     * 防抖函数
     */
    function debounce(func, wait, immediate) {
        let timeout;
        return function executedFunction(...args) {
            const context = this;
            const later = function() {
                timeout = null;
                if (!immediate) func.apply(context, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(context, args);
        };
    }

    /**
     * 节流函数
     */
    function throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * 检查 localStorage 可用性
     */
    function checkLocalStorage() {
        try {
            const testKey = '__moxi_test__';
            localStorage.setItem(testKey, testKey);
            localStorage.removeItem(testKey);
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * 检查 Web Audio API 支持
     */
    function checkWebAudioSupport() {
        return !!(window.AudioContext || window.webkitAudioContext);
    }

    /**
     * 检查 Canvas 支持
     */
    function checkCanvasSupport() {
        const canvas = document.createElement('canvas');
        return !!(canvas.getContext && canvas.getContext('2d'));
    }

    /**
     * 检查剪贴板 API 支持
     */
    function checkClipboardSupport() {
        return !!(navigator.clipboard && navigator.clipboard.writeText);
    }

    /**
     * 检查 Web Share API 支持
     */
    function checkWebShareSupport() {
        return !!navigator.share;
    }

    /**
     * 安全调用函数（带 try-catch）
     */
    function safeCall(fn, ...args) {
        try {
            return fn(...args);
        } catch (e) {
            console.warn('安全调用失败:', e);
            return null;
        }
    }

    /**
     * 生成唯一 ID
     */
    function generateId(prefix = 'id') {
        return prefix + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * 深拷贝
     */
    function deepClone(obj) {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj.getTime());
        if (obj instanceof Array) return obj.map(item => deepClone(item));
        if (typeof obj === 'object') {
            const cloned = {};
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    cloned[key] = deepClone(obj[key]);
                }
            }
            return cloned;
        }
    }

    /**
     * 格式化日期
     */
    function formatDate(date, format = 'YYYY.MM.DD') {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        
        return format
            .replace('YYYY', year)
            .replace('MM', month)
            .replace('DD', day)
            .replace('HH', hours)
            .replace('mm', minutes);
    }

    /**
     * 获取今天的日期字符串
     */
    function getTodayString() {
        return formatDate(new Date(), 'YYYY.MM.DD');
    }

    /**
     * 限制数值范围
     */
    function clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    /**
     * 线性插值
     */
    function lerp(start, end, t) {
        return start + (end - start) * t;
    }

    /**
     * 随机范围
     */
    function random(min, max) {
        return min + Math.random() * (max - min);
    }

    /**
     * 随机选择数组元素
     */
    function randomChoice(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    /**
     * 检测触摸设备
     */
    function isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }

    /**
     * 检测暗色模式偏好
     */
    function prefersDarkMode() {
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    /**
     * 检测减少动画偏好
     */
    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    /**
     * 简单的事件发射器
     */
    class EventEmitter {
        constructor() {
            this.events = {};
        }
        
        on(event, callback) {
            if (!this.events[event]) {
                this.events[event] = [];
            }
            this.events[event].push(callback);
            return this;
        }
        
        off(event, callback) {
            if (!this.events[event]) return this;
            this.events[event] = this.events[event].filter(cb => cb !== callback);
            return this;
        }
        
        emit(event, ...args) {
            if (!this.events[event]) return this;
            this.events[event].forEach(cb => cb(...args));
            return this;
        }
    }

    /**
     * 简单的状态管理
     */
    class SimpleStore {
        constructor(initialState = {}) {
            this.state = initialState;
            this.listeners = [];
        }
        
        getState() {
            return { ...this.state };
        }
        
        setState(newState) {
            this.state = { ...this.state, ...newState };
            this.listeners.forEach(listener => listener(this.state));
        }
        
        subscribe(listener) {
            this.listeners.push(listener);
            return () => {
                this.listeners = this.listeners.filter(l => l !== listener);
            };
        }
    }

    // 暴露公共 API
    return {
        init,
        detectPerformance,
        getPerformanceInfo,
        reduceAnimations,
        debounce,
        throttle,
        checkLocalStorage,
        checkWebAudioSupport,
        checkCanvasSupport,
        checkClipboardSupport,
        checkWebShareSupport,
        safeCall,
        generateId,
        deepClone,
        formatDate,
        getTodayString,
        clamp,
        lerp,
        random,
        randomChoice,
        isTouchDevice,
        prefersDarkMode,
        prefersReducedMotion,
        EventEmitter,
        SimpleStore
    };

})();

// 兼容 CommonJS 和浏览器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Optimizations;
}
