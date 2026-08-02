/**
 * 墨·隙 — 五行五音知识库
 * 基于《黄帝内经》五音理论：宫商角徵羽对应土金木火水
 * 每种情绪对应一个五音调式、五行属性、脏腑、色彩
 */

const WuxingKnowledge = (function() {
    'use strict';

    /**
     * 五音知识库
     * 宫(gōng) - 土 - 脾 - 思 - 黄
     * 商(shāng) - 金 - 肺 - 悲 - 白
     * 角(jué) - 木 - 肝 - 怒 - 青
     * 徵(zhǐ) - 火 - 心 - 喜 - 赤
     * 羽(yǔ) - 水 - 肾 - 恐 - 黑
     */
    const tones = {
        // 快乐 - 徵音 - 火 - 心
        happy: {
            // 基础信息
            toneName: '徵',
            tonePinyin: 'zhǐ',
            wuxing: 'fire',
            wuxingName: '火',
            organ: '心',
            organPinyin: 'xīn',
            moodName: '快乐',
            moodEnglish: 'Joy',
            
            // 色彩系统
            color: '朱红',
            colorRgb: '231, 76, 60',
            colorHex: '#e74c3c',
            gradientStart: '#fff5f2',
            gradientEnd: '#ffe0d8',
            gradientDeepStart: '#c94c4c',
            gradientDeepEnd: '#e57373',
            
            // 粒子颜色
            particleColors: [
                '#e74c3c',
                '#ff6b6b',
                '#ff8787',
                '#ffa8a8',
                '#ffc9c9',
                '#ffe3e3'
            ],
            
            // 音乐参数
            tempoBPM: 100,
            scale: [261.63, 293.66, 329.63, 392.00, 440.00], // C D E G A 徵调式
            rootNote: 261.63, // C4
            mode: 'zhi',
            intervals: [0, 2, 4, 7, 9], // 大调式偏明亮
            
            // 粒子行为
            particleMode: 'upward',    // 上升
            particleSpeed: 1.5,
            particleCount: 60,
            particleSize: { min: 2, max: 6 },
            particleOpacity: { min: 0.3, max: 0.8 },
            
            // 描述
            description: '欢欣鼓舞，如夏日阳光温暖人心',
            poem: '心中有火，眼里有光'
        },
        
        // 忧伤 - 羽音 - 水 - 肾
        sad: {
            toneName: '羽',
            tonePinyin: 'yǔ',
            wuxing: 'water',
            wuxingName: '水',
            organ: '肾',
            organPinyin: 'shèn',
            moodName: '忧伤',
            moodEnglish: 'Sorrow',
            
            color: '靛蓝',
            colorRgb: '91, 125, 177',
            colorHex: '#5b7db1',
            gradientStart: '#f0f5fa',
            gradientEnd: '#d8e4f0',
            gradientDeepStart: '#3a5a8a',
            gradientDeepEnd: '#5b7db1',
            
            particleColors: [
                '#3a5a8a',
                '#5b7db1',
                '#7b9bc9',
                '#9bb8d9',
                '#bdd3e8',
                '#dde8f4'
            ],
            
            tempoBPM: 60,
            scale: [196.00, 220.00, 261.63, 293.66, 349.23], // G A C D F 羽调式
            rootNote: 196.00, // G3
            mode: 'yu',
            intervals: [0, 2, 5, 7, 10], // 自然小调
            
            particleMode: 'falling',   // 下落
            particleSpeed: 0.6,
            particleCount: 40,
            particleSize: { min: 1, max: 4 },
            particleOpacity: { min: 0.2, max: 0.6 },
            
            description: '如水静流，深沉而悠远',
            poem: '雨落心湖，涟漪不散'
        },
        
        // 怀旧 - 宫音 - 土 - 脾
        nostalgic: {
            toneName: '宫',
            tonePinyin: 'gōng',
            wuxing: 'earth',
            wuxingName: '土',
            organ: '脾',
            organPinyin: 'pí',
            moodName: '怀旧',
            moodEnglish: 'Nostalgia',
            
            color: '赭黄',
            colorRgb: '196, 154, 74',
            colorHex: '#c49a4a',
            gradientStart: '#faf5eb',
            gradientEnd: '#efe0c8',
            gradientDeepStart: '#8b6914',
            gradientDeepEnd: '#c49a4a',
            
            particleColors: [
                '#8b6914',
                '#c49a4a',
                '#d4af6a',
                '#e0c48a',
                '#ecd9aa',
                '#f5eccc'
            ],
            
            tempoBPM: 72,
            scale: [261.63, 293.66, 329.63, 392.00, 440.00], // C D E G A 宫调式
            rootNote: 261.63, // C4
            mode: 'gong',
            intervals: [0, 2, 4, 7, 9], // 五声大调
            
            particleMode: 'floating',  // 漂浮
            particleSpeed: 0.8,
            particleCount: 50,
            particleSize: { min: 2, max: 5 },
            particleOpacity: { min: 0.3, max: 0.7 },
            
            description: '厚重温暖，如旧时光里的阳光',
            poem: '岁月如酒，越陈越香'
        },
        
        // 期待 - 角音 - 木 - 肝
        hopeful: {
            toneName: '角',
            tonePinyin: 'jué',
            wuxing: 'wood',
            wuxingName: '木',
            organ: '肝',
            organPinyin: 'gān',
            moodName: '期待',
            moodEnglish: 'Hope',
            
            color: '青翠',
            colorRgb: '76, 175, 80',
            colorHex: '#4caf50',
            gradientStart: '#f0faf0',
            gradientEnd: '#d0ecd0',
            gradientDeepStart: '#2e7d32',
            gradientDeepEnd: '#4caf50',
            
            particleColors: [
                '#2e7d32',
                '#4caf50',
                '#66bb6a',
                '#81c784',
                '#a5d6a7',
                '#c8e6c9'
            ],
            
            tempoBPM: 88,
            scale: [293.66, 329.63, 392.00, 440.00, 523.25], // D E G A C 角调式
            rootNote: 293.66, // D4
            mode: 'jue',
            intervals: [0, 3, 5, 7, 10], // 五声角调式
            
            particleMode: 'growing',   // 生长
            particleSpeed: 1.2,
            particleCount: 55,
            particleSize: { min: 2, max: 7 },
            particleOpacity: { min: 0.3, max: 0.75 },
            
            description: '生机勃发，如春木向阳而生',
            poem: '万物生长，向阳而生'
        },
        
        // 平静 - 商音 - 金 - 肺
        calm: {
            toneName: '商',
            tonePinyin: 'shāng',
            wuxing: 'metal',
            wuxingName: '金',
            organ: '肺',
            organPinyin: 'fèi',
            moodName: '平静',
            moodEnglish: 'Calm',
            
            color: '素白',
            colorRgb: '168, 153, 125',
            colorHex: '#a8997d',
            gradientStart: '#f5f0e8',
            gradientEnd: '#e5ddd0',
            gradientDeepStart: '#5c4d35',
            gradientDeepEnd: '#8a7b60',
            
            particleColors: [
                '#5c4d35',
                '#8a7b60',
                '#a8997d',
                '#c4b89a',
                '#dcd3bf',
                '#f0ebdf'
            ],
            
            tempoBPM: 66,
            scale: [293.66, 329.63, 392.00, 440.00, 493.88], // D E G A B 商调式
            rootNote: 293.66, // D4
            mode: 'shang',
            intervals: [0, 2, 5, 7, 9], // 五声商调式
            
            particleMode: 'drifting',  // 漂流
            particleSpeed: 0.5,
            particleCount: 45,
            particleSize: { min: 1.5, max: 5 },
            particleOpacity: { min: 0.25, max: 0.65 },
            
            description: '宁静致远，如秋水共长天一色',
            poem: '心若止水，万物皆静'
        }
    };

    /**
     * 获取指定情绪的五音信息
     * @param {string} mood - 情绪类型：happy/sad/nostalgic/hopeful/calm
     * @returns {object} 五音信息对象
     */
    function getTone(mood) {
        return tones[mood] || tones.calm;
    }

    /**
     * 获取所有五音信息
     * @returns {object} 所有五音信息
     */
    function getAllTones() {
        return { ...tones };
    }

    /**
     * 根据五行获取对应五音
     * @param {string} wuxing - 五行：fire/water/earth/wood/metal
     * @returns {object} 五音信息对象
     */
    function getToneByWuxing(wuxing) {
        const wuxingMap = {
            fire: 'happy',
            water: 'sad',
            earth: 'nostalgic',
            wood: 'hopeful',
            metal: 'calm'
        };
        return tones[wuxingMap[wuxing]] || tones.calm;
    }

    /**
     * 根据时间获取建议的情绪（子午流注思路）
     * @param {Date} date - 日期时间
     * @returns {string} 情绪类型
     */
    function getSuggestedMoodByTime(date = new Date()) {
        const hour = date.getHours();
        
        // 子时(23-1) - 胆 - 平静
        // 丑时(1-3) - 肝 - 忧伤
        // 寅时(3-5) - 肺 - 平静
        // 卯时(5-7) - 大肠 - 期待
        // 辰时(7-9) - 胃 - 怀旧
        // 巳时(9-11) - 脾 - 快乐
        // 午时(11-13) - 心 - 快乐
        // 未时(13-15) - 小肠 - 怀旧
        // 申时(15-17) - 膀胱 - 期待
        // 酉时(17-19) - 肾 - 忧伤
        // 戌时(19-21) - 心包 - 平静
        // 亥时(21-23) - 三焦 - 平静
        
        if (hour >= 21 || hour < 1) return 'calm';      // 亥子
        if (hour >= 1 && hour < 5) return 'sad';        // 丑寅
        if (hour >= 5 && hour < 9) return 'hopeful';    // 卯辰
        if (hour >= 9 && hour < 15) return 'happy';     // 巳午未
        if (hour >= 15 && hour < 19) return 'hopeful';  // 申酉
        return 'calm';                                   // 戌
    }

    /**
     * 获取五行相生关系
     * @param {string} wuxing - 五行名称
     * @returns {{generates: string, generatedBy: string}} 生/被生
     */
    function getWuxingCycle(wuxing) {
        const sheng = {
            wood: 'fire',    // 木生火
            fire: 'earth',   // 火生土
            earth: 'metal',  // 土生金
            metal: 'water',  // 金生水
            water: 'wood'    // 水生木
        };
        const ke = {
            wood: 'earth',   // 木克土
            earth: 'water',  // 土克水
            water: 'fire',   // 水克火
            fire: 'metal',   // 火克金
            metal: 'wood'    // 金克木
        };
        
        return {
            generates: sheng[wuxing],
            generatedBy: Object.keys(sheng).find(k => sheng[k] === wuxing),
            overcomes: ke[wuxing],
            overcomeBy: Object.keys(ke).find(k => ke[k] === wuxing)
        };
    }

    /**
     * 获取五音对应的治疗建议
     * @param {string} mood - 情绪类型
     * @returns {string} 建议文案
     */
    function getHealingAdvice(mood) {
        const advices = {
            happy: '喜伤心，以恐胜之。快乐之时，宜静以养心。',
            sad: '悲伤肺，以喜胜之。忧伤之时，当思乐事以解。',
            nostalgic: '思伤脾，以怒胜之。思虑过度，宜动以化结。',
            hopeful: '怒伤肝，以悲胜之。大怒之时，宜静以制怒。',
            calm: '恐伤肾，以思胜之。恐惧之时，当以理遣之。'
        };
        return advices[mood] || '';
    }

    /**
     * 获取五音诗句（用于明信片装饰）
     * @param {string} mood - 情绪类型
     * @returns {string[]} 诗句数组
     */
    function getPoems(mood) {
        const poems = {
            happy: [
                '春风得意马蹄疾',
                '一日看尽长安花',
                '人面桃花相映红',
                '柳暗花明又一村'
            ],
            sad: [
                '梧桐更兼细雨',
                '到黄昏点点滴滴',
                '落花人独立',
                '微雨燕双飞'
            ],
            nostalgic: [
                '怀旧空吟闻笛赋',
                '到乡翻似烂柯人',
                '旧时王谢堂前燕',
                '飞入寻常百姓家'
            ],
            hopeful: [
                '沉舟侧畔千帆过',
                '病树前头万木春',
                '长风破浪会有时',
                '直挂云帆济沧海'
            ],
            calm: [
                '采菊东篱下',
                '悠然见南山',
                '行到水穷处',
                '坐看云起时'
            ]
        };
        return poems[mood] || poems.calm;
    }

    // 暴露公共 API
    return {
        tones,
        getTone,
        getAllTones,
        getToneByWuxing,
        getSuggestedMoodByTime,
        getWuxingCycle,
        getHealingAdvice,
        getPoems
    };

})();

// 兼容 CommonJS 和浏览器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WuxingKnowledge;
}
