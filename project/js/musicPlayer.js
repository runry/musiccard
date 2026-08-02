/**
 * 墨·隙 — 音乐播放器
 * 封装五音音乐引擎，提供播放控制、进度、事件回调
 */

const MusicPlayer = (function() {
    'use strict';

    // 状态
    let isPlaying = false;
    let currentMood = 'calm';
    let currentProgress = 0;
    let duration = 60; // 秒
    let progressTimer = null;
    let startTime = 0;
    let onNoteCallback = null;
    let onStateChange = null;

    /**
     * 初始化播放器
     */
    function init(options = {}) {
        WuxingMusicEngine.init();
        
        if (options.onNote) {
            onNoteCallback = options.onNote;
        }
        if (options.onStateChange) {
            onStateChange = options.onStateChange;
        }
    }

    /**
     * 播放指定情绪的音乐
     * @param {string} mood - 情绪类型
     * @param {object} options - 选项
     */
    function play(mood = 'calm', options = {}) {
        currentMood = mood;
        duration = options.duration || 60;
        isPlaying = true;
        startTime = Date.now();
        currentProgress = 0;
        
        WuxingMusicEngine.play(mood, {
            duration: duration,
            onNote: (note, index) => {
                if (onNoteCallback) {
                    onNoteCallback(note, index, mood);
                }
                // 触发粒子系统事件
                window.dispatchEvent(new CustomEvent('music:note', {
                    detail: { note, index, mood }
                }));
            }
        });
        
        startProgressTimer();
        
        if (onStateChange) {
            onStateChange({ playing: true, mood });
        }
        
        window.dispatchEvent(new CustomEvent('music:play', {
            detail: { mood, duration }
        }));
    }

    /**
     * 暂停播放
     */
    function pause() {
        if (!isPlaying) return;
        
        isPlaying = false;
        WuxingMusicEngine.stop();
        stopProgressTimer();
        
        if (onStateChange) {
            onStateChange({ playing: false, mood: currentMood });
        }
        
        window.dispatchEvent(new CustomEvent('music:pause', {
            detail: { mood: currentMood, progress: currentProgress }
        }));
    }

    /**
     * 停止播放
     */
    function stop() {
        isPlaying = false;
        currentProgress = 0;
        WuxingMusicEngine.stop();
        stopProgressTimer();
        
        if (onStateChange) {
            onStateChange({ playing: false, mood: currentMood });
        }
        
        window.dispatchEvent(new CustomEvent('music:stop', {
            detail: { mood: currentMood }
        }));
    }

    /**
     * 切换播放/暂停
     */
    function toggle(mood) {
        if (isPlaying) {
            pause();
        } else {
            play(mood || currentMood);
        }
        return isPlaying;
    }

    /**
     * 启动进度计时器
     */
    function startProgressTimer() {
        stopProgressTimer();
        
        progressTimer = setInterval(() => {
            const elapsed = (Date.now() - startTime) / 1000;
            currentProgress = Math.min(1, elapsed / duration);
            
            window.dispatchEvent(new CustomEvent('music:progress', {
                detail: { progress: currentProgress, elapsed, duration }
            }));
            
            if (currentProgress >= 1) {
                stop();
            }
        }, 100);
    }

    /**
     * 停止进度计时器
     */
    function stopProgressTimer() {
        if (progressTimer) {
            clearInterval(progressTimer);
            progressTimer = null;
        }
    }

    /**
     * 设置音量
     * @param {number} volume - 0-1
     */
    function setVolume(volume) {
        WuxingMusicEngine.setVolume(volume);
    }

    /**
     * 获取播放状态
     */
    function getState() {
        return {
            isPlaying,
            mood: currentMood,
            progress: currentProgress,
            duration
        };
    }

    /**
     * 是否正在播放
     */
    function getIsPlaying() {
        return isPlaying;
    }

    /**
     * 获取当前情绪
     */
    function getCurrentMood() {
        return currentMood;
    }

    /**
     * 格式化时间
     * @param {number} seconds - 秒数
     * @returns {string} mm:ss
     */
    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * 播放墨滴音效
     */
    function playInkDrop() {
        WuxingMusicEngine.playInkDrop();
    }

    /**
     * 播放盖章音效
     */
    function playSealStamp() {
        WuxingMusicEngine.playSealStamp();
    }

    /**
     * 播放提示音
     */
    function playDing() {
        WuxingMusicEngine.playTone(880, 0.15, 'sine');
        setTimeout(() => {
            WuxingMusicEngine.playTone(1320, 0.1, 'sine');
        }, 50);
    }

    // 暴露公共 API
    return {
        init,
        play,
        pause,
        stop,
        toggle,
        setVolume,
        getState,
        getIsPlaying,
        getCurrentMood,
        formatTime,
        playInkDrop,
        playSealStamp,
        playDing
    };

})();

// 兼容 CommonJS 和浏览器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MusicPlayer;
}
