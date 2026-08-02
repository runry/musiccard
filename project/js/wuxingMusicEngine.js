/**
 * 墨·隙 — 五音音乐引擎
 * 基于 Web Audio API 原生合成宫商角徵羽五声调式音乐
 * 零版权风险，完全在浏览器端生成
 */

const WuxingMusicEngine = (function() {
    'use strict';

    // AudioContext 实例
    let audioContext = null;
    let masterGain = null;
    let isPlaying = false;
    let currentTone = null;
    let scheduledNotes = [];
    let nextNoteTime = 0;
    let schedulerTimer = null;
    let currentNoteIndex = 0;

    // 旋律生成参数
    const melodyConfig = {
        noteLength: 0.4,      // 音符长度（秒）
        lookahead: 0.1,       // 调度预读时间
        scheduleAhead: 0.2,   // 调度提前量
        reverbWet: 0.3,       // 混响干湿比
        delayTime: 0.25,      // 延迟时间
        delayFeedback: 0.3    // 延迟反馈
    };

    /**
     * 初始化音频上下文
     */
    function init() {
        if (audioContext) return;
        
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            audioContext = new AudioContext();
            
            // 主音量
            masterGain = audioContext.createGain();
            masterGain.gain.value = 0.3;
            masterGain.connect(audioContext.destination);
            
        } catch (e) {
            console.error('Web Audio API 不支持:', e);
            return false;
        }
        
        return true;
    }

    /**
     * 恢复音频上下文（需要用户交互后调用）
     */
    function resume() {
        if (audioContext && audioContext.state === 'suspended') {
            audioContext.resume();
        }
    }

    /**
     * 生成一段旋律（基于五声音阶的随机漫步）
     * @param {string} mood - 情绪类型
     * @param {number} duration - 持续时间（秒）
     * @returns {Array} 音符数组 [{note, time, duration, velocity}]
     */
    function generateMelody(mood, duration = 30) {
        const toneInfo = WuxingKnowledge.getTone(mood);
        const scale = toneInfo.scale;
        const tempo = toneInfo.tempoBPM;
        const beatDuration = 60 / tempo;
        
        const melody = [];
        let currentTime = 0;
        let currentDegree = 2; // 从中间音开始
        let currentOctave = 0;
        
        // 旋律轮廓：起伏有致
        const contour = generateContour(duration, tempo);
        
        let contourIndex = 0;
        while (currentTime < duration) {
            // 基于轮廓确定音高方向
            const contourValue = contour[Math.min(contourIndex, contour.length - 1)];
            
            // 随机漫步但受轮廓引导
            const step = getMelodyStep(contourValue, toneInfo.mode);
            currentDegree += step;
            
            // 限制在两个八度内
            if (currentDegree < 0) {
                currentDegree = scale.length - 1;
                currentOctave--;
            }
            if (currentDegree >= scale.length) {
                currentDegree = 0;
                currentOctave++;
            }
            if (currentOctave < -1) {
                currentOctave = -1;
                currentDegree = 0;
            }
            if (currentOctave > 1) {
                currentOctave = 1;
                currentDegree = scale.length - 1;
            }
            
            // 计算实际频率
            const octaveMultiplier = Math.pow(2, currentOctave);
            const noteFreq = scale[currentDegree] * octaveMultiplier;
            
            // 音符时长变化
            const noteVariation = 0.6 + Math.random() * 0.8;
            const noteDuration = beatDuration * noteVariation;
            
            // 力度变化
            const velocity = 0.3 + Math.random() * 0.5;
            
            // 休止符概率
            if (Math.random() < 0.15) {
                currentTime += noteDuration;
                contourIndex++;
                continue;
            }
            
            melody.push({
                frequency: noteFreq,
                time: currentTime,
                duration: noteDuration * 0.8,
                velocity,
                degree: currentDegree,
                octave: currentOctave
            });
            
            currentTime += noteDuration;
            contourIndex++;
        }
        
        return melody;
    }

    /**
     * 生成旋律轮廓（控制整体起伏）
     */
    function generateContour(duration, tempo) {
        const beatCount = Math.floor(duration * tempo / 60);
        const contour = [];
        
        // 多段式结构：起-承-转-合
        const sections = 4;
        const sectionLength = Math.floor(beatCount / sections);
        
        for (let s = 0; s < sections; s++) {
            for (let i = 0; i < sectionLength; i++) {
                let value;
                const t = i / sectionLength;
                
                switch (s) {
                    case 0: // 起：缓慢上升
                        value = t * 0.5;
                        break;
                    case 1: // 承：平稳波动
                        value = 0.5 + Math.sin(t * Math.PI * 2) * 0.2;
                        break;
                    case 2: // 转：高潮
                        value = 0.7 + Math.sin(t * Math.PI) * 0.3;
                        break;
                    case 3: // 合：回归平静
                        value = 0.5 - t * 0.3;
                        break;
                }
                
                // 添加一些随机性
                value += (Math.random() - 0.5) * 0.2;
                contour.push(Math.max(0, Math.min(1, value)));
            }
        }
        
        return contour;
    }

    /**
     * 获取旋律步进方向和大小
     */
    function getMelodyStep(contourValue, mode) {
        // 轮廓值越高，越倾向于上升
        const upwardBias = (contourValue - 0.5) * 2;
        const random = Math.random() + upwardBias * 0.3;
        
        // 步进大小（五声音阶中常见 2-3 度）
        const stepOptions = [-2, -1, -1, 1, 1, 2];
        
        if (random > 0.6) {
            // 上升
            return stepOptions[3 + Math.floor(Math.random() * 3)];
        } else if (random < 0.4) {
            // 下降
            return stepOptions[Math.floor(Math.random() * 3)];
        } else {
            // 平稳
            return Math.random() < 0.5 ? 1 : -1;
        }
    }

    /**
     * 播放单个音符
     */
    function playNote(frequency, startTime, duration, velocity = 0.5) {
        if (!audioContext) return;
        
        // 创建振荡器
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        // 使用正弦波作为基础，添加泛音
        osc.type = 'sine';
        osc.frequency.value = frequency;
        
        // 包络（ADSR）
        const attack = 0.02;
        const decay = 0.1;
        const sustain = velocity * 0.7;
        const release = duration * 0.6;
        
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(velocity, startTime + attack);
        gain.gain.linearRampToValueAtTime(sustain, startTime + attack + decay);
        gain.gain.setValueAtTime(sustain, startTime + duration - release);
        gain.gain.linearRampToValueAtTime(0, startTime + duration);
        
        // 连接
        osc.connect(gain);
        gain.connect(masterGain);
        
        // 调度
        osc.start(startTime);
        osc.stop(startTime + duration + 0.1);
        
        // 添加一些泛音（2倍频）
        if (Math.random() < 0.3) {
            const osc2 = audioContext.createOscillator();
            const gain2 = audioContext.createGain();
            osc2.type = 'sine';
            osc2.frequency.value = frequency * 2;
            gain2.gain.setValueAtTime(0, startTime);
            gain2.gain.linearRampToValueAtTime(velocity * 0.2, startTime + attack);
            gain2.gain.linearRampToValueAtTime(0, startTime + duration * 0.5);
            osc2.connect(gain2);
            gain2.connect(masterGain);
            osc2.start(startTime);
            osc2.stop(startTime + duration * 0.6);
        }
        
        return { osc, gain };
    }

    /**
     * 开始播放指定情绪的音乐
     * @param {string} mood - 情绪类型
     * @param {object} options - 选项
     */
    function play(mood, options = {}) {
        if (!audioContext) {
            init();
        }
        
        resume();
        
        if (isPlaying) {
            stop();
        }
        
        currentTone = mood;
        const toneInfo = WuxingKnowledge.getTone(mood);
        
        // 生成旋律
        const melody = generateMelody(mood, options.duration || 60);
        
        isPlaying = true;
        currentNoteIndex = 0;
        nextNoteTime = audioContext.currentTime + 0.1;
        scheduledNotes = [];
        
        // 启动调度器
        function scheduler() {
            if (!isPlaying) return;
            
            while (nextNoteTime < audioContext.currentTime + melodyConfig.scheduleAhead) {
                const note = melody[currentNoteIndex % melody.length];
                
                if (note) {
                    const noteStartTime = nextNoteTime;
                    playNote(
                        note.frequency,
                        noteStartTime,
                        note.duration,
                        note.velocity
                    );
                    
                    // 触发粒子事件
                    if (options.onNote) {
                        options.onNote(note, currentNoteIndex);
                    }
                    
                    currentNoteIndex++;
                    nextNoteTime += note.duration * 1.1; // 音符间隔
                }
            }
            
            schedulerTimer = setTimeout(scheduler, melodyConfig.lookahead * 1000);
        }
        
        scheduler();
        
        // 背景低音层（持续音）
        if (options.drone !== false) {
            playDrone(toneInfo.rootNote, toneInfo.scale[2]);
        }
    }

    /**
     * 播放持续低音（drone）
     */
    function playDrone(rootFreq, fifthFreq) {
        if (!audioContext) return;
        
        const droneGain = audioContext.createGain();
        droneGain.gain.value = 0.08;
        droneGain.connect(masterGain);
        
        // 根音
        const osc1 = audioContext.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.value = rootFreq / 2; // 低八度
        osc1.connect(droneGain);
        osc1.start();
        
        // 五度音
        const osc2 = audioContext.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.value = fifthFreq / 2;
        const osc2Gain = audioContext.createGain();
        osc2Gain.gain.value = 0.5;
        osc2.connect(osc2Gain);
        osc2Gain.connect(droneGain);
        osc2.start();
        
        scheduledNotes.push({ type: 'drone', osc1, osc2, droneGain });
    }

    /**
     * 停止播放
     */
    function stop() {
        isPlaying = false;
        
        if (schedulerTimer) {
            clearTimeout(schedulerTimer);
            schedulerTimer = null;
        }
        
        // 淡出
        if (masterGain) {
            const currentGain = masterGain.gain.value;
            const fadeTime = 0.5;
            masterGain.gain.setValueAtTime(currentGain, audioContext.currentTime);
            masterGain.gain.linearRampToValueAtTime(0, audioContext.currentTime + fadeTime);
            
            setTimeout(() => {
                masterGain.gain.value = 0.3; // 恢复
            }, fadeTime * 1000 + 50);
        }
        
        scheduledNotes = [];
        currentNoteIndex = 0;
    }

    /**
     * 设置音量
     * @param {number} volume - 音量 0-1
     */
    function setVolume(volume) {
        if (masterGain) {
            masterGain.gain.value = Math.max(0, Math.min(1, volume)) * 0.5;
        }
    }

    /**
     * 检查是否正在播放
     */
    function getIsPlaying() {
        return isPlaying;
    }

    /**
     * 获取当前情绪
     */
    function getCurrentTone() {
        return currentTone;
    }

    /**
     * 播放单个音符（用于音效）
     * @param {number} freq - 频率
     * @param {number} duration - 持续时间
     * @param {string} type - 波形类型
     */
    function playTone(freq, duration = 0.3, type = 'sine') {
        if (!audioContext) init();
        resume();
        
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        osc.type = type;
        osc.frequency.value = freq;
        
        gain.gain.setValueAtTime(0, audioContext.currentTime);
        gain.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
        
        osc.connect(gain);
        gain.connect(masterGain || audioContext.destination);
        
        osc.start();
        osc.stop(audioContext.currentTime + duration + 0.1);
    }

    /**
     * 播放墨滴音效
     */
    function playInkDrop() {
        if (!audioContext) init();
        resume();
        
        const freq = 200 + Math.random() * 100;
        playTone(freq, 0.2, 'sine');
        
        // 添加一个低频撞击
        setTimeout(() => {
            playTone(freq * 0.5, 0.3, 'triangle');
        }, 20);
    }

    /**
     * 播放盖章音效
     */
    function playSealStamp() {
        if (!audioContext) init();
        resume();
        
        // 短促的木质声音
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.1);
        
        gain.gain.setValueAtTime(0.1, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.1);
        
        osc.connect(gain);
        gain.connect(masterGain || audioContext.destination);
        
        osc.start();
        osc.stop(audioContext.currentTime + 0.15);
    }

    // 暴露公共 API
    return {
        init,
        resume,
        play,
        stop,
        setVolume,
        getIsPlaying,
        getCurrentTone,
        playTone,
        playInkDrop,
        playSealStamp,
        generateMelody
    };

})();

// 兼容 CommonJS 和浏览器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WuxingMusicEngine;
}
