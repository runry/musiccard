'use strict';

/**
 * 五音疗愈音乐引擎单元测试
 * 使用 Node.js 内置 node:test 框架（Node 18+）
 * 运行方式: node --test tests/
 */

const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');

// 加载音乐引擎模块
const path = require('path');
const WuxingMusicEngine = require(path.join(__dirname, '..', 'public', 'js', 'music-engine.js'));

// ===== Mock Tone.js（用于测试引擎实例，不需要真实 Web Audio API）=====
function createMockTone() {
    const createdNodes = [];

    function createMockSynth(config) {
        const node = {
            config: config || {},
            _connected: [],
            _chained: [],
            _triggered: [],
            _released: false,
            _disposed: false,
            connect: function(target) { this._connected.push(target); return this; },
            chain: function() { this._chained.push(...arguments); return this; },
            triggerAttackRelease: function(note, dur, time, vel) {
                this._triggered.push({ note, dur, time, vel });
            },
            triggerRelease: function(time) { this._released = true; this._releaseTime = time; },
            releaseAll: function(time) { this._released = true; this._releaseTime = time; },
            dispose: function() { this._disposed = true; },
            volume: { value: 0 }
        };
        createdNodes.push(node);
        return node;
    }

    function createMockPolySynth(SynthCtor, config) {
        return createMockSynth(config);
    }

    function createMockEffect(config) {
        const node = {
            config: config || {},
            _connected: [],
            _disposed: false,
            wet: { value: config ? config.wet : 0 },
            connect: function(target) { this._connected.push(target); return this; },
            dispose: function() { this._disposed = true; }
        };
        createdNodes.push(node);
        return node;
    }

    function createMockLoop(callback, interval) {
        return {
            callback: callback,
            interval: interval,
            _started: false,
            _startTime: null,
            _stopped: false,
            _disposed: false,
            start: function(time) { this._started = true; this._startTime = time || 0; return this; },
            stop: function() { this._stopped = true; return this; },
            dispose: function() { this._disposed = true; }
        };
    }

    const mockTransport = {
        _bpm: { value: 120 },
        _started: false,
        _stopped: false,
        _cancelled: false,
        bpm: null,
        start: function() { this._started = true; this._stopped = false; },
        stop: function() { this._stopped = true; },
        cancel: function() { this._cancelled = true; }
    };
    mockTransport.bpm = mockTransport._bpm;

    const mockDestination = {
        volume: { value: 0 }
    };

    function mockTime(notation) {
        return {
            toSeconds: function() {
                // 简化的时值映射
                const map = { '1m': 2.0, '2n': 1.0, '4n': 0.5, '4n.': 0.75, '8n': 0.25, '16n': 0.125 };
                return map[notation] || 0.25;
            }
        };
    }

    return {
        start: function() { return Promise.resolve(); },
        now: function() { return 0; },
        getDestination: function() { return mockDestination; },
        getTransport: function() { return mockTransport; },
        Synth: function(config) { return createMockSynth(config); },
        PolySynth: createMockPolySynth,
        Freeverb: function(config) { return createMockEffect(config); },
        FeedbackDelay: function(config) { return createMockEffect(config); },
        Loop: createMockLoop,
        Time: mockTime,
        // 测试辅助：获取创建的节点
        _createdNodes: createdNodes,
        _transport: mockTransport,
        _destination: mockDestination
    };
}

// ===== 测试套件 =====

describe('WuxingMusicEngine 模块导出', function() {
    it('应该导出所有预期的函数和常量', function() {
        // 核心工厂函数
        assert.equal(typeof WuxingMusicEngine.createEngine, 'function');
        // 纯函数
        assert.equal(typeof WuxingMusicEngine.isValidMood, 'function');
        assert.equal(typeof WuxingMusicEngine.getWuxingData, 'function');
        assert.equal(typeof WuxingMusicEngine.getInstrumentPreset, 'function');
        assert.equal(typeof WuxingMusicEngine.getMelodyPattern, 'function');
        assert.equal(typeof WuxingMusicEngine.volumeToDb, 'function');
        assert.equal(typeof WuxingMusicEngine.clampVolume, 'function');
        assert.equal(typeof WuxingMusicEngine.parseNote, 'function');
        assert.equal(typeof WuxingMusicEngine.octaveUp, 'function');
        assert.equal(typeof WuxingMusicEngine.generateBaseSequence, 'function');
        assert.equal(typeof WuxingMusicEngine.isValidScale, 'function');
        assert.equal(typeof WuxingMusicEngine.buildEngineConfig, 'function');
        assert.equal(typeof WuxingMusicEngine.getAllowedNoteSet, 'function');
        // 常量
        assert.ok(WuxingMusicEngine.DEFAULT_WUXING);
        assert.ok(WuxingMusicEngine.MOOD_LABELS);
        assert.ok(WuxingMusicEngine.VALID_MOODS);
        assert.ok(WuxingMusicEngine.INSTRUMENT_PRESETS);
        assert.ok(WuxingMusicEngine.MELODY_PATTERNS);
        assert.ok(WuxingMusicEngine.NOTE_FREQ);
    });

    it('VALID_MOODS 应包含四种心情', function() {
        assert.deepEqual(WuxingMusicEngine.VALID_MOODS.sort(), ['classical', 'dream', 'electronic', 'soft']);
    });

    it('MOOD_LABELS 应与 VALID_MOODS 一一对应', function() {
        WuxingMusicEngine.VALID_MOODS.forEach(function(mood) {
            assert.equal(typeof WuxingMusicEngine.MOOD_LABELS[mood], 'string');
            assert.ok(WuxingMusicEngine.MOOD_LABELS[mood].length > 0);
        });
    });
});

describe('isValidMood', function() {
    it('四种有效心情应返回 true', function() {
        assert.equal(WuxingMusicEngine.isValidMood('soft'), true);
        assert.equal(WuxingMusicEngine.isValidMood('electronic'), true);
        assert.equal(WuxingMusicEngine.isValidMood('classical'), true);
        assert.equal(WuxingMusicEngine.isValidMood('dream'), true);
    });

    it('无效心情应返回 false', function() {
        assert.equal(WuxingMusicEngine.isValidMood('happy'), false);
        assert.equal(WuxingMusicEngine.isValidMood('sad'), false);
        assert.equal(WuxingMusicEngine.isValidMood(''), false);
        assert.equal(WuxingMusicEngine.isValidMood(null), false);
        assert.equal(WuxingMusicEngine.isValidMood(undefined), false);
        assert.equal(WuxingMusicEngine.isValidMood(123), false);
        assert.equal(WuxingMusicEngine.isValidMood({}), false);
    });
});

describe('getWuxingData', function() {
    it('每种心情应返回对应五行数据', function() {
        var soft = WuxingMusicEngine.getWuxingData('soft');
        assert.equal(soft.wuxing, '宫');
        assert.equal(soft.element, '土');
        assert.equal(soft.organ, '脾');
        assert.ok(Array.isArray(soft.notes));
        assert.equal(soft.notes.length, 5);

        var zhi = WuxingMusicEngine.getWuxingData('electronic');
        assert.equal(zhi.wuxing, '徵');
        assert.equal(zhi.element, '火');
        assert.equal(zhi.organ, '心');

        var shang = WuxingMusicEngine.getWuxingData('classical');
        assert.equal(shang.wuxing, '商');
        assert.equal(shang.element, '金');
        assert.equal(shang.organ, '肺');

        var yu = WuxingMusicEngine.getWuxingData('dream');
        assert.equal(yu.wuxing, '羽');
        assert.equal(yu.element, '水');
        assert.equal(yu.organ, '肾');
    });

    it('无效心情应回退到宫音(soft)', function() {
        var data = WuxingMusicEngine.getWuxingData('invalid');
        assert.equal(data.wuxing, '宫');
        assert.equal(data.element, '土');
    });

    it('返回值应是副本而非引用（避免外部修改常量）', function() {
        var d1 = WuxingMusicEngine.getWuxingData('soft');
        d1.notes.push('H4'); // 尝试修改
        var d2 = WuxingMusicEngine.getWuxingData('soft');
        assert.equal(d2.notes.length, 5); // 不应被影响
    });

    it('每种心情速度应在五音疗愈推荐范围(50-80 BPM)', function() {
        WuxingMusicEngine.VALID_MOODS.forEach(function(mood) {
            var data = WuxingMusicEngine.getWuxingData(mood);
            assert.ok(data.tempo >= 50 && data.tempo <= 80,
                mood + ' tempo ' + data.tempo + ' 超出疗愈推荐范围 [50,80]');
        });
    });
});

describe('getInstrumentPreset', function() {
    it('每种心情应有完整音色配置', function() {
        WuxingMusicEngine.VALID_MOODS.forEach(function(mood) {
            var p = WuxingMusicEngine.getInstrumentPreset(mood);
            // 必需字段
            assert.ok(p.leadOsc, mood + ' 缺少 leadOsc');
            assert.ok(p.leadEnv, mood + ' 缺少 leadEnv');
            assert.ok(p.padOsc, mood + ' 缺少 padOsc');
            assert.ok(p.padEnv, mood + ' 缺少 padEnv');
            // ADSR 包络参数应在合理范围
            assert.ok(p.leadEnv.attack >= 0 && p.leadEnv.attack <= 1, mood + ' attack 超出范围');
            assert.ok(p.leadEnv.release >= 0.5 && p.leadEnv.release <= 5, mood + ' release 超出范围');
            assert.ok(p.reverbWet >= 0 && p.reverbWet <= 1, mood + ' reverbWet 超出 [0,1]');
            assert.ok(p.delayWet >= 0 && p.delayWet <= 1, mood + ' delayWet 超出 [0,1]');
            // 音量应在合理范围 dBFS
            assert.ok(p.leadVol >= -20 && p.leadVol <= 0, mood + ' leadVol 超出 [-20,0]');
        });
    });

    it('徵音(electronic)音头应最快（attack最小），羽音(dream)应最慢', function() {
        var zhi = WuxingMusicEngine.getInstrumentPreset('electronic');
        var yu = WuxingMusicEngine.getInstrumentPreset('dream');
        assert.ok(zhi.leadEnv.attack < yu.leadEnv.attack,
            '徵音 attack(' + zhi.leadEnv.attack + ') 应小于羽音(' + yu.leadEnv.attack + ')');
    });

    it('羽音(dream)混响应最大，徵音(electronic)应最小', function() {
        var zhi = WuxingMusicEngine.getInstrumentPreset('electronic');
        var yu = WuxingMusicEngine.getInstrumentPreset('dream');
        assert.ok(yu.reverbWet > zhi.reverbWet,
            '羽音混响(' + yu.reverbWet + ') 应大于徵音(' + zhi.reverbWet + ')');
    });

    it('无效心情应回退到宫音(soft)配置', function() {
        var p = WuxingMusicEngine.getInstrumentPreset('nonexistent');
        var soft = WuxingMusicEngine.getInstrumentPreset('soft');
        assert.equal(p.leadEnv.attack, soft.leadEnv.attack);
        assert.equal(p.reverbWet, soft.reverbWet);
    });
});

describe('getMelodyPattern', function() {
    it('每种心情应返回16步模进模式', function() {
        WuxingMusicEngine.VALID_MOODS.forEach(function(mood) {
            var pattern = WuxingMusicEngine.getMelodyPattern(mood);
            assert.equal(pattern.length, 16, mood + ' 模式长度应为16');
        });
    });

    it('模进模式中的索引应在0-4之间（五声音阶）', function() {
        WuxingMusicEngine.VALID_MOODS.forEach(function(mood) {
            var pattern = WuxingMusicEngine.getMelodyPattern(mood);
            pattern.forEach(function(idx, i) {
                assert.ok(idx >= 0 && idx <= 4,
                    mood + ' pattern[' + i + ']=' + idx + ' 超出五声音阶范围 [0,4]');
            });
        });
    });

    it('返回副本，外部修改不应影响内部常量', function() {
        var p1 = WuxingMusicEngine.getMelodyPattern('soft');
        p1[0] = 999;
        var p2 = WuxingMusicEngine.getMelodyPattern('soft');
        assert.notEqual(p2[0], 999);
    });

    it('宫音模式应以主音(0)开始和结束（安稳回旋特性）', function() {
        var pattern = WuxingMusicEngine.getMelodyPattern('soft');
        assert.equal(pattern[0], 0, '宫音模式应以主音开始');
        assert.equal(pattern[pattern.length - 1], 0, '宫音模式应以主音结束');
    });
});

describe('volumeToDb', function() {
    it('满音量(1.0)应为 0dB', function() {
        assert.equal(WuxingMusicEngine.volumeToDb(1.0), 0);
    });

    it('静音(0)应为 -Infinity', function() {
        assert.equal(WuxingMusicEngine.volumeToDb(0), -Infinity);
    });

    it('半音量约为 -6dB', function() {
        var db = WuxingMusicEngine.volumeToDb(0.5);
        assert.ok(Math.abs(db - (-6.0206)) < 0.01, '0.5 应约为 -6dB，实际: ' + db);
    });

    it('超出范围的值应被夹紧处理', function() {
        assert.equal(WuxingMusicEngine.volumeToDb(-0.5), -Infinity);
        assert.equal(WuxingMusicEngine.volumeToDb(2.0), 0);
    });
});

describe('clampVolume', function() {
    it('范围内的值应保持不变', function() {
        assert.equal(WuxingMusicEngine.clampVolume(0), 0);
        assert.equal(WuxingMusicEngine.clampVolume(0.5), 0.5);
        assert.equal(WuxingMusicEngine.clampVolume(1), 1);
    });

    it('超出范围的值应被夹紧到[0,1]', function() {
        assert.equal(WuxingMusicEngine.clampVolume(-0.3), 0);
        assert.equal(WuxingMusicEngine.clampVolume(1.5), 1);
    });
});

describe('parseNote', function() {
    it('应正确解析自然音符', function() {
        var c4 = WuxingMusicEngine.parseNote('C4');
        assert.ok(c4);
        assert.equal(c4.note, 'C');
        assert.equal(c4.octave, 4);
        assert.ok(Math.abs(c4.frequency - 261.63) < 0.1);

        var a4 = WuxingMusicEngine.parseNote('A4');
        assert.ok(a4);
        assert.equal(a4.note, 'A');
        assert.equal(a4.octave, 4);
        assert.ok(Math.abs(a4.frequency - 440) < 0.1); // A4 = 440Hz 标准音
    });

    it('应正确解析升号音符', function() {
        var cs4 = WuxingMusicEngine.parseNote('C#4');
        assert.ok(cs4);
        assert.equal(cs4.note, 'C#');
        assert.equal(cs4.octave, 4);
    });

    it('无效输入应返回 null', function() {
        assert.equal(WuxingMusicEngine.parseNote(''), null);
        assert.equal(WuxingMusicEngine.parseNote('H4'), null); // 不存在的音名
        assert.equal(WuxingMusicEngine.parseNote('C9'), null); // 超出范围
        assert.equal(WuxingMusicEngine.parseNote(null), null);
        assert.equal(WuxingMusicEngine.parseNote(123), null);
        assert.equal(WuxingMusicEngine.parseNote('c4'), null); // 小写不支持
    });

    it('所有五音数据中的音符应能正确解析', function() {
        WuxingMusicEngine.VALID_MOODS.forEach(function(mood) {
            var data = WuxingMusicEngine.getWuxingData(mood);
            data.notes.forEach(function(note) {
                var parsed = WuxingMusicEngine.parseNote(note);
                assert.ok(parsed, mood + ' 中的音符 "' + note + '" 解析失败');
            });
        });
    });
});

describe('octaveUp', function() {
    it('应将音符提高一个八度', function() {
        assert.equal(WuxingMusicEngine.octaveUp('C4'), 'C5');
        assert.equal(WuxingMusicEngine.octaveUp('A3'), 'A4');
        assert.equal(WuxingMusicEngine.octaveUp('G4'), 'G5');
    });

    it('无效输入应原样返回', function() {
        assert.equal(WuxingMusicEngine.octaveUp('invalid'), 'invalid');
        assert.equal(WuxingMusicEngine.octaveUp(''), '');
    });
});

describe('isValidScale', function() {
    it('合法五声音阶应返回 true', function() {
        assert.equal(WuxingMusicEngine.isValidScale(['C4','D4','E4','G4','A4']), true);
        assert.equal(WuxingMusicEngine.isValidScale(['G4','A4','B4','D5','E5']), true);
    });

    it('包含无效音符应返回 false', function() {
        assert.equal(WuxingMusicEngine.isValidScale(['C4','D4','X4','G4','A4']), false);
        assert.equal(WuxingMusicEngine.isValidScale(['C4','D4','G4','A4']), false); // 只有4个
    });

    it('非数组或长度不为5应返回 false', function() {
        assert.equal(WuxingMusicEngine.isValidScale(null), false);
        assert.equal(WuxingMusicEngine.isValidScale([]), false);
        assert.equal(WuxingMusicEngine.isValidScale([1,2,3,4,5]), false);
        assert.equal(WuxingMusicEngine.isValidScale('C4D4E4G4A4'), false);
    });
});

describe('generateBaseSequence', function() {
    it('应生成指定步数的音符序列', function() {
        var scale = ['C4','D4','E4','G4','A4'];
        var seq = WuxingMusicEngine.generateBaseSequence('soft', scale, 32);
        assert.equal(seq.length, 32);
    });

    it('序列中的所有音符应来自五声音阶', function() {
        var scale = ['C4','D4','E4','G4','A4'];
        var scaleSet = new Set(scale);
        var seq = WuxingMusicEngine.generateBaseSequence('soft', scale, 64);
        seq.forEach(function(item) {
            assert.ok(scaleSet.has(item.note),
                '音符 "' + item.note + '" 不在五声音阶中');
        });
    });

    it('stepIndex 应连续递增', function() {
        var scale = ['C4','D4','E4','G4','A4'];
        var seq = WuxingMusicEngine.generateBaseSequence('dream', scale, 20);
        for (var i = 0; i < seq.length; i++) {
            assert.equal(seq[i].stepIndex, i);
            assert.ok(seq[i].patternIndex >= 0 && seq[i].patternIndex < 16);
        }
    });

    it('模式应正确循环（周期性重复）', function() {
        var scale = ['C4','D4','E4','G4','A4'];
        var pattern = WuxingMusicEngine.getMelodyPattern('soft');
        var seq = WuxingMusicEngine.generateBaseSequence('soft', scale, 48);
        for (var i = 0; i < 48; i++) {
            var expectedNote = scale[pattern[i % 16] % 5];
            assert.equal(seq[i].note, expectedNote);
        }
    });
});

describe('buildEngineConfig', function() {
    it('应生成完整的引擎配置', function() {
        var cfg = WuxingMusicEngine.buildEngineConfig('soft');
        assert.equal(cfg.mood, 'soft');
        assert.ok(cfg.wuxing);
        assert.ok(cfg.preset);
        assert.ok(Array.isArray(cfg.scaleNotes));
        assert.equal(cfg.scaleNotes.length, 5);
        assert.ok(Array.isArray(cfg.pattern));
        assert.equal(cfg.pattern.length, 16);
        assert.equal(typeof cfg.tempo, 'number');
        assert.equal(typeof cfg.bassNote, 'string');
    });

    it('无效心情应回退到宫音配置', function() {
        var cfg = WuxingMusicEngine.buildEngineConfig('invalid');
        assert.equal(cfg.wuxing.wuxing, '宫');
    });

    it('自定义 wuxingData 应覆盖默认值', function() {
        var custom = {
            notes: ['D4','E4','F#4','A4','B4'], // D宫调式
            tempo: 70
        };
        var cfg = WuxingMusicEngine.buildEngineConfig('soft', custom);
        assert.deepEqual(cfg.scaleNotes, custom.notes);
        assert.equal(cfg.tempo, 70);
    });

    it('无效自定义音阶应回退到默认音阶', function() {
        var custom = { notes: ['X','Y','Z'] };
        var cfg = WuxingMusicEngine.buildEngineConfig('soft', custom);
        var defaultNotes = WuxingMusicEngine.DEFAULT_WUXING.soft.notes;
        assert.deepEqual(cfg.scaleNotes, defaultNotes);
    });

    it('每种心情的bassNote应与五行对应（宫=C3, 徵=G3, 商=D3, 羽=A2）', function() {
        assert.equal(WuxingMusicEngine.buildEngineConfig('soft').bassNote, 'C3');
        assert.equal(WuxingMusicEngine.buildEngineConfig('electronic').bassNote, 'G3');
        assert.equal(WuxingMusicEngine.buildEngineConfig('classical').bassNote, 'D3');
        assert.equal(WuxingMusicEngine.buildEngineConfig('dream').bassNote, 'A2');
    });
});

describe('getAllowedNoteSet', function() {
    it('应包含原始音阶和高八度音符', function() {
        var scale = ['C4','D4','E4','G4','A4'];
        var allowed = WuxingMusicEngine.getAllowedNoteSet(scale);
        assert.ok(allowed.has('C4'));
        assert.ok(allowed.has('C5'));
        assert.ok(allowed.has('A4'));
        assert.ok(allowed.has('A5'));
        assert.equal(allowed.size, 10); // 5个原始 + 5个高八度
    });
});

describe('NOTE_FREQ 音高验证', function() {
    it('A4 应为 440Hz（国际标准音）', function() {
        assert.ok(Math.abs(WuxingMusicEngine.NOTE_FREQ['A4'] - 440) < 0.01);
    });

    it('C4 (中央C) 应约为 261.63Hz', function() {
        assert.ok(Math.abs(WuxingMusicEngine.NOTE_FREQ['C4'] - 261.63) < 0.1);
    });

    it('相邻八度应为2:1频率比', function() {
        assert.ok(Math.abs(WuxingMusicEngine.NOTE_FREQ['A4'] / WuxingMusicEngine.NOTE_FREQ['A3'] - 2) < 0.001);
        assert.ok(Math.abs(WuxingMusicEngine.NOTE_FREQ['C5'] / WuxingMusicEngine.NOTE_FREQ['C4'] - 2) < 0.001);
    });

    it('五度音程（7个半音）频率比约为 3:2', function() {
        var ratio = WuxingMusicEngine.NOTE_FREQ['G4'] / WuxingMusicEngine.NOTE_FREQ['C4'];
        assert.ok(Math.abs(ratio - 1.5) < 0.01, '纯五度频率比应为 3:2 ≈ 1.5，实际: ' + ratio);
    });
});

// ===== 引擎实例测试（使用 Mock Tone.js）=====
describe('createEngine 工厂函数', function() {
    var mockTone;

    before(function() {
        mockTone = createMockTone();
    });

    it('未提供 Tone 应抛出错误', function() {
        assert.throws(function() {
            WuxingMusicEngine.createEngine(null);
        }, /Tone\.js is required/);
    });

    it('应返回包含所有方法的引擎实例', function() {
        var engine = WuxingMusicEngine.createEngine(mockTone);
        assert.equal(typeof engine.init, 'function');
        assert.equal(typeof engine.play, 'function');
        assert.equal(typeof engine.stop, 'function');
        assert.equal(typeof engine.togglePlay, 'function');
        assert.equal(typeof engine.setVolume, 'function');
        assert.equal(typeof engine.getVolume, 'function');
        assert.equal(typeof engine.setMood, 'function');
        assert.equal(typeof engine.dispose, 'function');
        assert.equal(typeof engine.getState, 'function');
        engine.dispose();
    });

    it('初始状态应为未播放、未初始化、默认宫音、默认音量0.6', function() {
        var engine = WuxingMusicEngine.createEngine(mockTone);
        var state = engine.getState();
        assert.equal(state.isPlaying, false);
        assert.equal(state.isInitialized, false);
        assert.equal(state.mood, 'soft');
        assert.equal(Math.round(state.volume * 100) / 100, 0.6);
        engine.dispose();
    });
});

describe('引擎生命周期 (mock Tone.js)', function() {
    var mockTone;
    var engine;

    before(function() {
        mockTone = createMockTone();
    });

    it('init 后应标记为已初始化', function() {
        engine = WuxingMusicEngine.createEngine(mockTone);
        engine.init('soft');
        var state = engine.getState();
        assert.equal(state.isInitialized, true);
        assert.equal(state.mood, 'soft');
        // 验证 BPM 被设置
        assert.equal(mockTone._transport._bpm.value, 64); // 宫音 tempo=64
    });

    it('重复 init 不应重新创建合成器（幂等性）', function() {
        var nodeCountBefore = mockTone._createdNodes.length;
        engine.init('soft');
        var nodeCountAfter = mockTone._createdNodes.length;
        assert.equal(nodeCountAfter, nodeCountBefore, '重复 init 不应创建新节点');
    });

    it('play 应启动 Transport 和所有 Loop', function() {
        // 先 dispose 重新创建干净的引擎
        engine.dispose();
        mockTone._createdNodes.length = 0;
        engine = WuxingMusicEngine.createEngine(mockTone);
        engine.init('soft');
        engine.play();

        var state = engine.getState();
        assert.equal(state.isPlaying, true);
        assert.equal(mockTone._transport._started, true);
    });

    it('重复 play 不应重复启动（幂等性）', function() {
        engine.play();
        var state = engine.getState();
        assert.equal(state.isPlaying, true);
    });

    it('stop 应停止播放并释放音符', function() {
        engine.stop();
        var state = engine.getState();
        assert.equal(state.isPlaying, false);
        assert.equal(mockTone._transport._stopped, true);
    });

    it('重复 stop 不应出错', function() {
        engine.stop();
        assert.doesNotThrow(function() { engine.stop(); });
    });

    it('setVolume 应在有效范围内设置音量', function() {
        engine.setVolume(0.8);
        assert.equal(Math.round(engine.getVolume() * 100) / 100, 0.8);

        engine.setVolume(0);
        assert.equal(engine.getVolume(), 0);

        engine.setVolume(1);
        assert.equal(engine.getVolume(), 1);

        // 超出范围应夹紧
        engine.setVolume(-0.5);
        assert.equal(engine.getVolume(), 0);

        engine.setVolume(1.5);
        assert.equal(engine.getVolume(), 1);

        // 恢复默认
        engine.setVolume(0.6);
    });

    it('togglePlay 应在播放和暂停间切换', async function() {
        engine.dispose();
        engine = WuxingMusicEngine.createEngine(mockTone);
        engine.init('soft');

        await engine.togglePlay();
        assert.equal(engine.getState().isPlaying, true);

        await engine.togglePlay();
        assert.equal(engine.getState().isPlaying, false);
    });

    it('回调函数应在状态变化时被调用', function() {
        var playEvents = [];
        var volumeEvents = [];
        engine.dispose();
        var callbackEngine = WuxingMusicEngine.createEngine(mockTone, {
            onPlayStateChange: function(playing) { playEvents.push(playing); },
            persistVolume: function(vol) { volumeEvents.push(vol); }
        });
        callbackEngine.init('electronic');
        callbackEngine.play();
        callbackEngine.stop();
        callbackEngine.setVolume(0.5);
        callbackEngine.dispose();

        assert.ok(playEvents.length >= 2, '应收到播放状态变化回调');
        assert.equal(playEvents[0], true);  // play 触发
        assert.equal(playEvents[playEvents.length - 1], false); // stop 触发
        assert.ok(volumeEvents.indexOf(0.5) !== -1, '应收到音量持久化回调');
    });

    it('setMood 应切换心情并在播放时自动重建', function() {
        engine.dispose();
        engine = WuxingMusicEngine.createEngine(mockTone);
        engine.init('soft');
        engine.play();
        engine.setMood('dream');
        var state = engine.getState();
        assert.equal(state.mood, 'dream');
        assert.equal(state.isPlaying, true); // 应继续播放
        // BPM 应切换为羽音 tempo=54
        assert.equal(mockTone._transport._bpm.value, 54);
    });

    it('setMood 停止时切换不应自动开始播放', function() {
        engine.stop();
        engine.setMood('classical');
        assert.equal(engine.getState().mood, 'classical');
        assert.equal(engine.getState().isPlaying, false);
    });

    it('dispose 应释放所有音频资源', function() {
        engine.dispose();
        var state = engine.getState();
        assert.equal(state.isPlaying, false);
        assert.equal(state.isInitialized, false);
    });

    it('dispose 后再次 play 应能正常工作', function() {
        engine = WuxingMusicEngine.createEngine(mockTone);
        engine.init('soft');
        engine.play();
        assert.equal(engine.getState().isPlaying, true);
        engine.dispose();
    });
});

describe('旋律音程科学性验证', function() {
    it('五声音阶不应包含小二度(半音)和三全音——不协和音程', function() {
        // 五声音阶（宫商角徵羽）去除了 B-F(三全音) 和 E-F/B-C(半音)
        // 这是五音疗愈"音皆可悦"的声学基础
        WuxingMusicEngine.VALID_MOODS.forEach(function(mood) {
            var data = WuxingMusicEngine.getWuxingData(mood);
            var freqs = data.notes.map(function(n) {
                return WuxingMusicEngine.parseNote(n).frequency;
            }).sort(function(a, b) { return a - b; });

            for (var i = 0; i < freqs.length - 1; i++) {
                var ratio = freqs[i + 1] / freqs[i];
                var semitones = 12 * Math.log2(ratio);
                // 相邻音程不应是 1 个半音（小二度）或 6 个半音（三全音）
                assert.ok(
                    Math.abs(semitones - 1) > 0.5 && Math.abs(semitones - 6) > 0.5,
                    mood + ' 存在不协和音程: ' + data.notes[i] + '→' + data.notes[i+1] +
                    ' (' + semitones.toFixed(1) + ' 半音)'
                );
            }
        });
    });

    it('徵音(electronic)音阶应包含大调音阶中最明亮的音程', function() {
        var zhi = WuxingMusicEngine.getWuxingData('electronic');
        assert.deepEqual(zhi.notes, ['G4','A4','B4','D5','E5']);
        // G A B D E = G大调五声音阶
    });

    it('宫音(soft)应为 C 宫五声音阶（宫调式）', function() {
        var gong = WuxingMusicEngine.getWuxingData('soft');
        assert.deepEqual(gong.notes, ['C4','D4','E4','G4','A4']);
        // C D E G A = C大调五声音阶（宫调式）
    });
});
