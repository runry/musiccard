/**
 * 五音疗愈音乐引擎
 * 基于 Tone.js (MIT License) 的中医五音疗法音乐生成模块
 *
 * 支持 UMD：浏览器全局 window.WuxingMusicEngine / CommonJS require() / ESM import
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        // Node.js / CommonJS (测试环境)
        module.exports = factory();
    } else {
        // 浏览器全局
        root.WuxingMusicEngine = factory();
    }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // ===== 五音默认数据（宫商角徵羽 → 五行五脏映射）=====
    const DEFAULT_WUXING = {
        soft: {
            key: 'soft', wuxing: '宫', element: '土', organ: '脾',
            name: '宫音·土', stamp: '宫', color: '#D4A843',
            words: '厚德载物，心神安宁', desc: '温厚安和·五音疗愈',
            knowledge: '宫音通脾，传统认为有助于健脾安神、稳定思绪，对应土行，入脾脏',
            notes: ['C4', 'D4', 'E4', 'G4', 'A4'], tempo: 64, bassNote: 'C3'
        },
        electronic: {
            key: 'electronic', wuxing: '徵', element: '火', organ: '心',
            name: '徵音·火', stamp: '徵', color: '#C44536',
            words: '喜气洋洋，心神舒畅', desc: '热烈欢快·五音疗愈',
            knowledge: '徵音通心，传统认为有助于提振精神、舒畅情志，对应火行，入心脏',
            notes: ['G4', 'A4', 'B4', 'D5', 'E5'], tempo: 66, bassNote: 'G3'
        },
        classical: {
            key: 'classical', wuxing: '商', element: '金', organ: '肺',
            name: '商音·金', stamp: '商', color: '#C4956A',
            words: '往事如烟，温暖长存', desc: '清远悠长·五音疗愈',
            knowledge: '商音通肺，传统认为有助于调理气息、收敛心神，对应金行，入肺脏',
            notes: ['D4', 'E4', 'G4', 'A4', 'C5'], tempo: 60, bassNote: 'D3'
        },
        dream: {
            key: 'dream', wuxing: '羽', element: '水', organ: '肾',
            name: '羽音·水', stamp: '羽', color: '#3D5A80',
            words: '静水流深，安神定志', desc: '沉静幽深·五音疗愈',
            knowledge: '羽音通肾，传统认为有助于宁心安神、滋养肾水，对应水行，入肾脏',
            notes: ['A3', 'C4', 'D4', 'E4', 'G4'], tempo: 54, bassNote: 'A2'
        }
    };

    const MOOD_LABELS = {
        soft: '柔和治愈',
        electronic: '欢畅明快',
        classical: '古典优雅',
        dream: '梦幻氛围'
    };

    const VALID_MOODS = Object.keys(DEFAULT_WUXING);

    // ===== 音色预设配置 =====
    // ADSR 包络说明:
    //   attack  - 音头时间(s)，越短越干脆，越长越柔和
    //   decay   - 衰减时间(s)
    //   sustain - 持续电平(0-1)
    //   release - 释音时间(s)，越长余韵越久
    const INSTRUMENT_PRESETS = {
        soft: {
            leadOsc: { type: 'triangle' },
            leadEnv: { attack: 0.12, decay: 0.4, sustain: 0.35, release: 2.2 },
            leadVol: -10,
            padOsc: { type: 'sine' },
            padEnv: { attack: 0.8, decay: 0.3, sustain: 0.6, release: 4.0 },
            padVol: -20,
            reverbWet: 0.45, reverbRoom: 0.8, reverbDamp: 3000,
            delayWet: 0.12, delayTime: '4n', delayFb: 0.25,
            bassVol: -22
        },
        electronic: {
            leadOsc: { type: 'triangle' },
            leadEnv: { attack: 0.04, decay: 0.2, sustain: 0.3, release: 1.2 },
            leadVol: -8,
            padOsc: { type: 'triangle' },
            padEnv: { attack: 0.5, decay: 0.2, sustain: 0.5, release: 3.0 },
            padVol: -18,
            reverbWet: 0.35, reverbRoom: 0.7, reverbDamp: 4000,
            delayWet: 0.2, delayTime: '8n', delayFb: 0.3,
            bassVol: -20
        },
        classical: {
            leadOsc: { type: 'sine' },
            leadEnv: { attack: 0.06, decay: 0.3, sustain: 0.2, release: 2.8 },
            leadVol: -9,
            padOsc: { type: 'sine' },
            padEnv: { attack: 1.2, decay: 0.4, sustain: 0.4, release: 5.0 },
            padVol: -22,
            reverbWet: 0.55, reverbRoom: 0.9, reverbDamp: 2500,
            delayWet: 0.25, delayTime: '4n.', delayFb: 0.35,
            bassVol: -24
        },
        dream: {
            leadOsc: { type: 'sine' },
            leadEnv: { attack: 0.3, decay: 0.5, sustain: 0.25, release: 3.5 },
            leadVol: -11,
            padOsc: { type: 'sine' },
            padEnv: { attack: 2.0, decay: 0.5, sustain: 0.5, release: 6.0 },
            padVol: -24,
            reverbWet: 0.65, reverbRoom: 0.95, reverbDamp: 2000,
            delayWet: 0.18, delayTime: '2n', delayFb: 0.4,
            bassVol: -26
        }
    };

    // ===== 旋律模进模式（16步循环，值为五声音阶索引 0-4）=====
    // soft(宫): 回旋安稳，以主音(0=宫)和中音(2=角)、属音(4=徵)为主
    // electronic(徵): 上扬跳脱，频繁到达最高音(4=徵)
    // classical(商): 下行幽远，从高音(4)回到低音(0)
    // dream(羽): 深沉回荡，主音(0)和最低音区交替
    const MELODY_PATTERNS = {
        soft:       [0, 2, 4, 2, 0, 4, 2, 4, 0, 2, 4, 3, 2, 0, 2, 0],
        electronic: [0, 2, 4, 2, 4, 3, 2, 4, 0, 2, 4, 2, 4, 3, 4, 2],
        classical:  [4, 2, 0, 2, 4, 3, 2, 0, 4, 2, 0, 2, 4, 3, 0, 2],
        dream:      [0, 4, 2, 0, 4, 3, 0, 2, 0, 4, 3, 2, 0, 4, 0, 2]
    };

    // 音符频率映射（科学音调记号法 A4=440Hz）
    const NOTE_FREQ = (function () {
        const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const map = {};
        for (let octave = 0; octave <= 8; octave++) {
            for (let i = 0; i < 12; i++) {
                const semitones = (octave - 4) * 12 + (i - 9); // A4=440 = semitone 0
                map[noteNames[i] + octave] = 440 * Math.pow(2, semitones / 12);
            }
        }
        return map;
    })();

    // ===== 纯函数（可独立测试，不依赖 Tone.js）=====

    /**
     * 验证心情 key 是否有效
     */
    function isValidMood(mood) {
        return typeof mood === 'string' && VALID_MOODS.indexOf(mood) !== -1;
    }

    /**
     * 获取心情对应的五音数据，无效心情回退到 soft
     */
    function getWuxingData(mood) {
        if (isValidMood(mood)) {
            return deepCopyWuxing(DEFAULT_WUXING[mood]);
        }
        return deepCopyWuxing(DEFAULT_WUXING.soft);
    }

    function deepCopyWuxing(src) {
        var copy = Object.assign({}, src);
        if (Array.isArray(src.notes)) {
            copy.notes = src.notes.slice();
        }
        return copy;
    }

    /**
     * 获取音色预设
     */
    function getInstrumentPreset(mood) {
        const key = isValidMood(mood) ? mood : 'soft';
        const preset = INSTRUMENT_PRESETS[key];
        const wuxing = DEFAULT_WUXING[key];
        // 合并 tempo/bassNote
        return Object.assign({}, preset, {
            tempo: wuxing.tempo,
            bassNote: wuxing.bassNote
        });
    }

    /**
     * 获取旋律模进模式（16步）
     */
    function getMelodyPattern(mood) {
        const key = isValidMood(mood) ? mood : 'soft';
        return MELODY_PATTERNS[key].slice(); // 返回副本防止外部修改
    }

    /**
     * 将音量 (0-1) 转换为 dB 值 (Tone.js 使用 dB)
     * 0 → -Infinity(静音), 1 → 0dB(满音量)
     */
    function volumeToDb(vol) {
        const v = Math.max(0, Math.min(1, vol));
        if (v <= 0) return -Infinity;
        return 20 * Math.log10(v);
    }

    /**
     * 将音量值限制在 [0, 1] 范围
     */
    function clampVolume(vol) {
        return Math.max(0, Math.min(1, vol));
    }

    /**
     * 解析音符字符串（如 "C4", "D#5"）为 { note, octave, frequency }
     */
    function parseNote(noteStr) {
        if (typeof noteStr !== 'string') return null;
        const match = noteStr.match(/^([A-G]#?)(\d)$/);
        if (!match) return null;
        const note = match[1];
        const octave = parseInt(match[2], 10);
        const freq = NOTE_FREQ[note + octave];
        if (freq === undefined) return null;
        return { note, octave, frequency: freq, name: note + octave };
    }

    /**
     * 将音符提高一个八度
     */
    function octaveUp(noteStr) {
        const parsed = parseNote(noteStr);
        if (!parsed) return noteStr;
        return parsed.note + (parsed.octave + 1);
    }

    /**
     * 基于模进模式生成一段确定性的旋律序列（不包含随机变化）
     * @param {string} mood - 心情类型
     * @param {string[]} scaleNotes - 五声音阶数组
     * @param {number} steps - 生成步数
     * @returns {Array<{note: string, beat: number}>}
     */
    function generateBaseSequence(mood, scaleNotes, steps) {
        const pattern = getMelodyPattern(mood);
        const len = pattern.length;
        const result = [];
        for (let i = 0; i < steps; i++) {
            const idx = pattern[i % len];
            const note = scaleNotes[idx % scaleNotes.length];
            result.push({ note: note, stepIndex: i, patternIndex: i % len });
        }
        return result;
    }

    /**
     * 验证五声音阶数组是否合法（5个有效音符）
     */
    function isValidScale(notes) {
        if (!Array.isArray(notes) || notes.length !== 5) return false;
        return notes.every(function (n) { return parseNote(n) !== null; });
    }

    /**
     * 为给定心情和音阶生成完整的引擎配置对象
     * 这是 initAudioEngine 的纯数据部分，便于测试配置正确性
     */
    function buildEngineConfig(mood, customWuxing) {
        const wuxing = customWuxing || getWuxingData(mood);
        const preset = getInstrumentPreset(mood);
        const scaleNotes = (wuxing.notes && isValidScale(wuxing.notes))
            ? wuxing.notes.slice()
            : DEFAULT_WUXING.soft.notes.slice();

        return {
            mood: mood,
            wuxing: wuxing,
            preset: preset,
            scaleNotes: scaleNotes,
            pattern: getMelodyPattern(mood),
            tempo: wuxing.tempo || preset.tempo,
            bassNote: wuxing.bassNote || preset.bassNote
        };
    }

    /**
     * 生成旋律中可能出现的所有音符集合（包含八度变化）
     * 用于验证音乐只使用了五声音阶内的音
     */
    function getAllowedNoteSet(scaleNotes) {
        const allowed = new Set();
        scaleNotes.forEach(function (n) {
            allowed.add(n);
            allowed.add(octaveUp(n));
        });
        return allowed;
    }

    // ===== WuxingMusicEngine 类（依赖 Tone.js）=====

    /**
     * 创建五音疗愈音乐引擎实例
     * @param {Object} Tone - Tone.js 库对象（依赖注入，便于测试和mock）
     * @param {Object} [options]
     * @param {Function} [options.onPlayStateChange] - 播放状态变化回调
     * @param {Function} [options.persistVolume] - 持久化音量的回调
     */
    function createEngine(Tone, options) {
        options = options || {};
        if (!Tone) {
            throw new Error('WuxingMusicEngine: Tone.js is required');
        }

        // 引擎状态
        var state = {
            isPlaying: false,
            isInitialized: false,
            mood: 'soft',
            wuxingData: null,
            volume: 0.6
        };

        // Tone.js 对象引用
        var ctx = {
            leadSynth: null,
            padSynth: null,
            bassSynth: null,
            freeverb: null,
            feedbackDelay: null,
            melodyLoop: null,
            bassLoop: null,
            padLoop: null,
            melodyStep: 0
        };

        function notifyPlayState() {
            if (typeof options.onPlayStateChange === 'function') {
                try { options.onPlayStateChange(state.isPlaying); } catch (e) { /* 回调异常不影响引擎 */ }
            }
        }

        function notifyVolume() {
            if (typeof options.persistVolume === 'function') {
                try { options.persistVolume(state.volume); } catch (e) { /* 回调异常不影响引擎 */ }
            }
        }

        /**
         * 初始化音频引擎（创建合成器和效果器）
         */
        function init(mood, wuxingData) {
            if (ctx.leadSynth) return; // 已初始化，不重复创建

            state.mood = isValidMood(mood) ? mood : 'soft';
            state.wuxingData = wuxingData || getWuxingData(state.mood);

            var cfg = buildEngineConfig(state.mood, state.wuxingData);
            var preset = cfg.preset;
            var scaleNotes = cfg.scaleNotes;

            // 效果器链
            ctx.freeverb = new Tone.Freeverb({
                roomSize: preset.reverbRoom,
                dampening: preset.reverbDamp,
                wet: preset.reverbWet
            });
            ctx.feedbackDelay = new Tone.FeedbackDelay({
                delayTime: preset.delayTime,
                feedback: preset.delayFb,
                wet: preset.delayWet
            });

            // 主旋律合成器
            ctx.leadSynth = new Tone.PolySynth(Tone.Synth, {
                oscillator: preset.leadOsc,
                envelope: preset.leadEnv,
                volume: preset.leadVol
            });
            ctx.leadSynth.chain(ctx.feedbackDelay, ctx.freeverb, Tone.getDestination());

            // 和声垫
            ctx.padSynth = new Tone.PolySynth(Tone.Synth, {
                oscillator: preset.padOsc,
                envelope: preset.padEnv,
                volume: preset.padVol
            });
            ctx.padSynth.connect(ctx.freeverb);
            ctx.padSynth.connect(Tone.getDestination());

            // 低音
            ctx.bassSynth = new Tone.Synth({
                oscillator: { type: 'sine' },
                envelope: { attack: 1.5, decay: 0.8, sustain: 0.7, release: 4.0 },
                volume: preset.bassVol
            });
            ctx.bassSynth.connect(ctx.freeverb);
            ctx.bassSynth.connect(Tone.getDestination());

            // 设置速度
            Tone.getTransport().bpm.value = cfg.tempo;

            // 设置主音量
            applyVolume();

            state.isInitialized = true;
        }

        function applyVolume() {
            Tone.getDestination().volume.value = volumeToDb(state.volume);
        }

        /**
         * 开始播放
         */
        function play() {
            if (state.isPlaying) return;

            var cfg = buildEngineConfig(state.mood, state.wuxingData);
            var scaleNotes = cfg.scaleNotes;
            var pattern = cfg.pattern;
            var preset = cfg.preset;
            ctx.melodyStep = 0;

            // 低音踏板（每小节根音 + 五度音）
            ctx.bassLoop = new Tone.Loop(function (time) {
                ctx.bassSynth.triggerAttackRelease(preset.bassNote, '1m', time);
                var fifthIdx = 4;
                ctx.bassSynth.triggerAttackRelease(
                    scaleNotes[fifthIdx % scaleNotes.length], '1m', time, 0.4
                );
            }, '1m');

            // 和声垫（每2小节铺底）
            ctx.padLoop = new Tone.Loop(function (time) {
                ctx.padSynth.triggerAttackRelease(
                    [scaleNotes[0], scaleNotes[4]], '1m', time, 0.5
                );
            }, '2m');

            // 主旋律循环（8分音符）
            ctx.melodyLoop = new Tone.Loop(function (time) {
                var noteIdx = pattern[ctx.melodyStep % pattern.length];
                var actualIdx = noteIdx;
                // 30% 概率随机变化
                if (typeof Math !== 'undefined' && Math.random() < 0.3) {
                    actualIdx = Math.floor(Math.random() * scaleNotes.length);
                }
                var note = scaleNotes[actualIdx % scaleNotes.length];
                var velocity = 0.4 + Math.random() * 0.35;
                var isLong = Math.random() < 0.2;
                var duration = isLong ? '4n' : '8n';

                ctx.leadSynth.triggerAttackRelease(note, duration, time, velocity);

                // 20% 概率叠加和声
                if (Math.random() < 0.2) {
                    var harmIdx = (actualIdx + 2) % scaleNotes.length;
                    ctx.leadSynth.triggerAttackRelease(
                        scaleNotes[harmIdx], '4n',
                        time + Tone.Time('16n').toSeconds(),
                        velocity * 0.5
                    );
                }

                // 10% 概率高八度点缀（仅宫/徵）
                if (Math.random() < 0.1 && (state.mood === 'electronic' || state.mood === 'soft')) {
                    var octaveNote = octaveUp(note);
                    ctx.leadSynth.triggerAttackRelease(
                        octaveNote, '16n',
                        time + Tone.Time('8n').toSeconds(),
                        velocity * 0.3
                    );
                }

                ctx.melodyStep++;
            }, '8n');

            Tone.getTransport().start();
            ctx.padLoop.start(0);
            ctx.bassLoop.start('1m');
            ctx.melodyLoop.start('4n');

            state.isPlaying = true;
            notifyPlayState();
        }

        /**
         * 停止播放并释放当前音符
         */
        function stop() {
            if (!state.isPlaying) return;

            if (ctx.melodyLoop) { ctx.melodyLoop.stop(); ctx.melodyLoop.dispose(); ctx.melodyLoop = null; }
            if (ctx.bassLoop) { ctx.bassLoop.stop(); ctx.bassLoop.dispose(); ctx.bassLoop = null; }
            if (ctx.padLoop) { ctx.padLoop.stop(); ctx.padLoop.dispose(); ctx.padLoop = null; }

            Tone.getTransport().stop();
            Tone.getTransport().cancel();

            if (ctx.leadSynth) ctx.leadSynth.releaseAll(Tone.now());
            if (ctx.padSynth) ctx.padSynth.releaseAll(Tone.now());
            if (ctx.bassSynth) ctx.bassSynth.triggerRelease(Tone.now());

            state.isPlaying = false;
            notifyPlayState();
        }

        /**
         * 切换播放/暂停
         */
        async function togglePlay() {
            if (state.isPlaying) {
                stop();
            } else {
                if (Tone.start) await Tone.start();
                if (!state.isInitialized) init(state.mood, state.wuxingData);
                play();
            }
        }

        /**
         * 设置音量 (0-1)
         */
        function setVolume(vol) {
            state.volume = clampVolume(vol);
            if (state.isInitialized) applyVolume();
            notifyVolume();
            return state.volume;
        }

        /**
         * 获取当前音量
         */
        function getVolume() {
            return state.volume;
        }

        /**
         * 设置心情并重新初始化引擎
         */
        function setMood(mood, wuxingData) {
            var wasPlaying = state.isPlaying;
            if (wasPlaying) stop();
            dispose();
            state.mood = isValidMood(mood) ? mood : 'soft';
            state.wuxingData = wuxingData || getWuxingData(state.mood);
            if (wasPlaying) {
                init(state.mood, state.wuxingData);
                play();
            }
        }

        /**
         * 释放所有音频资源
         */
        function dispose() {
            stop();
            if (ctx.leadSynth) { ctx.leadSynth.dispose(); ctx.leadSynth = null; }
            if (ctx.padSynth) { ctx.padSynth.dispose(); ctx.padSynth = null; }
            if (ctx.bassSynth) { ctx.bassSynth.dispose(); ctx.bassSynth = null; }
            if (ctx.freeverb) { ctx.freeverb.dispose(); ctx.freeverb = null; }
            if (ctx.feedbackDelay) { ctx.feedbackDelay.dispose(); ctx.feedbackDelay = null; }
            state.isInitialized = false;
        }

        /**
         * 获取当前引擎状态
         */
        function getState() {
            return {
                isPlaying: state.isPlaying,
                isInitialized: state.isInitialized,
                mood: state.mood,
                volume: state.volume
            };
        }

        return {
            // 核心方法
            init: init,
            play: play,
            stop: stop,
            togglePlay: togglePlay,
            setVolume: setVolume,
            getVolume: getVolume,
            setMood: setMood,
            dispose: dispose,
            getState: getState,
            // 纯函数（导出供外部使用和测试）
            isValidMood: isValidMood,
            getWuxingData: getWuxingData,
            getInstrumentPreset: getInstrumentPreset,
            getMelodyPattern: getMelodyPattern,
            volumeToDb: volumeToDb,
            clampVolume: clampVolume,
            parseNote: parseNote,
            octaveUp: octaveUp,
            generateBaseSequence: generateBaseSequence,
            isValidScale: isValidScale,
            buildEngineConfig: buildEngineConfig,
            getAllowedNoteSet: getAllowedNoteSet,
            // 常量
            DEFAULT_WUXING: DEFAULT_WUXING,
            MOOD_LABELS: MOOD_LABELS,
            VALID_MOODS: VALID_MOODS,
            INSTRUMENT_PRESETS: INSTRUMENT_PRESETS,
            MELODY_PATTERNS: MELODY_PATTERNS,
            NOTE_FREQ: NOTE_FREQ
        };
    }

    return {
        createEngine: createEngine,
        isValidMood: isValidMood,
        getWuxingData: getWuxingData,
        getInstrumentPreset: getInstrumentPreset,
        getMelodyPattern: getMelodyPattern,
        volumeToDb: volumeToDb,
        clampVolume: clampVolume,
        parseNote: parseNote,
        octaveUp: octaveUp,
        generateBaseSequence: generateBaseSequence,
        isValidScale: isValidScale,
        buildEngineConfig: buildEngineConfig,
        getAllowedNoteSet: getAllowedNoteSet,
        DEFAULT_WUXING: DEFAULT_WUXING,
        MOOD_LABELS: MOOD_LABELS,
        VALID_MOODS: VALID_MOODS,
        INSTRUMENT_PRESETS: INSTRUMENT_PRESETS,
        MELODY_PATTERNS: MELODY_PATTERNS,
        NOTE_FREQ: NOTE_FREQ
    };
}));
