/**
 * 墨·隙 — 情绪分析器
 * 基于关键词匹配和简单语义分析，将文本映射到五种核心情绪
 */

const MoodAnalyzer = (function() {
    'use strict';

    // 情绪关键词库
    const moodKeywords = {
        happy: {
            positive: [
                '开心', '快乐', '高兴', '喜悦', '愉快', '欢乐', '欣喜', '幸福',
                '满足', '感激', '感动', '温暖', '甜蜜', '美好', '希望', '期待',
                '成功', '胜利', '喜欢', '爱', '笑', '乐', '欢', '喜',
                '阳光', '明媚', '灿烂', '轻快', '舒畅', '爽快', '痛快',
                '兴奋', '激动', '热情', '激情', '活力', '朝气', '蓬勃'
            ],
            weight: 1.2
        },
        sad: {
            positive: [
                '难过', '伤心', '悲伤', '忧伤', '痛苦', '失落', '沮丧', '绝望',
                '孤独', '寂寞', '凄凉', '冷清', '孤单', '空虚', '迷茫', '无助',
                '哭', '泪', '悲', '哀', '愁', '伤', '痛',
                '下雨', '阴天', '黑夜', '寒冷', '凋零', '落叶', '落花',
                '分离', '离别', '告别', '分手', '失去', '错过', '遗憾'
            ],
            weight: 1.0
        },
        nostalgic: {
            positive: [
                '怀念', '回忆', '怀旧', '想起', '记得', '以前', '从前', '过去',
                '小时候', '童年', '故乡', '家乡', '母校', '老友', '旧友',
                '老地方', '曾经', '往事', '岁月', '时光', '青春', '年华',
                '旧', '老', '古', '故', '忆', '念', '思',
                '泛黄', '褪色', '斑驳', '古老', '陈旧', '沧桑'
            ],
            weight: 1.1
        },
        hopeful: {
            positive: [
                '希望', '期待', '憧憬', '向往', '梦想', '理想', '目标', '追求',
                '未来', '明天', '将来', '以后', '成长', '进步', '努力', '奋斗',
                '开始', '出发', '启程', '新的', '新生', '重生', '崛起',
                '春天', '清晨', '黎明', '朝阳', '日出', '新芽', '花开',
                '加油', '相信', '坚持', '勇气', '信心', '力量'
            ],
            weight: 1.0
        },
        calm: {
            positive: [
                '平静', '安静', '宁静', '安宁', '静谧', '幽静', '清净', '淡然',
                '从容', '淡定', '坦然', '释然', '自在', '悠闲', '恬淡',
                '静', '淡', '闲', '空', '无', '禅', '道',
                '喝茶', '读书', '写字', '画画', '听雨', '看云', '观山',
                '流水', '清风', '明月', '星空', '山野', '森林', '湖泊'
            ],
            weight: 0.9
        }
    };

    // 否定词（会翻转情绪倾向）
    const negationWords = [
        '不', '没', '无', '非', '别', '莫', '未', '勿',
        '不是', '没有', '不会', '不能', '不想', '不要',
        '难以', '无法', '不堪', '不免', '不禁'
    ];

    // 程度副词（增强或减弱情绪强度）
    const intensifiers = {
        strong: ['非常', '特别', '十分', '极其', '格外', '相当', '真的', '太', '好', '超级'],
        weak: ['有点', '稍微', '略微', '少许', '一点', '有些', '似乎', '好像']
    };

    /**
     * 分析文本情绪
     * @param {string} text - 输入文本
     * @returns {{mood: string, scores: object, confidence: number}} 情绪分析结果
     */
    function analyze(text) {
        if (!text || typeof text !== 'string') {
            return {
                mood: 'calm',
                scores: { happy: 0, sad: 0, nostalgic: 0, hopeful: 0, calm: 0.5 },
                confidence: 0.3
            };
        }

        const cleanText = text.trim();
        const scores = {};
        let totalScore = 0;

        // 对每种情绪计算得分
        for (const [mood, data] of Object.entries(moodKeywords)) {
            let score = 0;
            
            // 匹配关键词
            for (const keyword of data.positive) {
                const matches = countMatches(cleanText, keyword);
                if (matches > 0) {
                    // 检查关键词前是否有否定词
                    const hasNegation = checkNegation(cleanText, keyword);
                    const intensity = checkIntensity(cleanText, keyword);
                    
                    let matchScore = matches * keyword.length * intensity;
                    if (hasNegation) {
                        matchScore *= -0.5; // 否定词减弱并翻转
                    }
                    score += matchScore;
                }
            }
            
            // 应用情绪权重
            score *= data.weight;
            
            // 基础分（确保平静有最低分）
            if (mood === 'calm') {
                score += 0.3;
            }
            
            scores[mood] = Math.max(0, score);
            totalScore += Math.max(0, score);
        }

        // 归一化得分
        if (totalScore > 0) {
            for (const mood in scores) {
                scores[mood] = scores[mood] / totalScore;
            }
        } else {
            // 没有匹配到任何关键词，默认平静
            scores.calm = 0.5;
            scores.happy = 0.15;
            scores.sad = 0.1;
            scores.nostalgic = 0.15;
            scores.hopeful = 0.1;
        }

        // 找出主导情绪
        let dominantMood = 'calm';
        let maxScore = 0;
        for (const [mood, score] of Object.entries(scores)) {
            if (score > maxScore) {
                maxScore = score;
                dominantMood = mood;
            }
        }

        // 计算置信度
        const confidence = Math.min(1, maxScore * 1.5);

        return {
            mood: dominantMood,
            scores,
            confidence,
            textLength: cleanText.length
        };
    }

    /**
     * 计算关键词在文本中出现的次数
     */
    function countMatches(text, keyword) {
        if (!keyword) return 0;
        let count = 0;
        let index = 0;
        while ((index = text.indexOf(keyword, index)) !== -1) {
            count++;
            index += keyword.length;
        }
        return count;
    }

    /**
     * 检查关键词前是否有否定词
     */
    function checkNegation(text, keyword) {
        const keywordIndex = text.indexOf(keyword);
        if (keywordIndex === -1) return false;
        
        const prefix = text.substring(Math.max(0, keywordIndex - 6), keywordIndex);
        return negationWords.some(word => prefix.includes(word));
    }

    /**
     * 检查关键词前的程度副词
     */
    function checkIntensity(text, keyword) {
        const keywordIndex = text.indexOf(keyword);
        if (keywordIndex === -1) return 1;
        
        const prefix = text.substring(Math.max(0, keywordIndex - 8), keywordIndex);
        
        for (const word of intensifiers.strong) {
            if (prefix.includes(word)) return 1.5;
        }
        for (const word of intensifiers.weak) {
            if (prefix.includes(word)) return 0.7;
        }
        
        return 1;
    }

    /**
     * 根据文本长度调整情绪强度
     * 短文本（<20字）：高置信度但可能偏差大
     * 中文本（20-100字）：最佳分析区间
     * 长文本（>100字）：情绪可能更复杂
     */
    function adjustByLength(baseScore, length) {
        if (length < 10) return baseScore * 0.8;
        if (length < 20) return baseScore * 0.9;
        if (length < 100) return baseScore * 1.0;
        if (length < 200) return baseScore * 0.95;
        return baseScore * 0.9;
    }

    /**
     * 获取情绪描述文案
     * @param {string} mood - 情绪类型
     * @param {number} intensity - 强度 0-1
     * @returns {string} 描述文案
     */
    function getDescription(mood, intensity = 0.5) {
        const descriptions = {
            happy: [
                '淡淡的喜悦涌上心头',
                '心中充满阳光',
                '快乐如泉水般涌出',
                '满心欢喜'
            ],
            sad: [
                '一丝忧伤掠过心间',
                '心中有些沉重',
                '悲伤如潮水般涌来',
                '深深的失落'
            ],
            nostalgic: [
                '回忆泛起涟漪',
                '思绪飘向远方',
                '往事历历在目',
                '深深的怀念'
            ],
            hopeful: [
                '心中升起希望',
                '充满期待',
                '憧憬着明天',
                '满怀希望'
            ],
            calm: [
                '心如止水',
                '宁静淡然',
                '岁月静好',
                '安然自在'
            ]
        };

        const descs = descriptions[mood] || descriptions.calm;
        const index = Math.min(descs.length - 1, Math.floor(intensity * descs.length));
        return descs[index];
    }

    /**
     * 获取混合情绪描述
     * @param {object} scores - 情绪得分
     * @returns {string} 混合情绪描述
     */
    function getMixedDescription(scores) {
        const sorted = Object.entries(scores)
            .sort((a, b) => b[1] - a[1]);
        
        const [primary, secondary] = sorted;
        
        // 如果第二情绪也很强（>30%），返回混合描述
        if (secondary[1] > 0.3) {
            const moodNames = {
                happy: '快乐', sad: '忧伤', nostalgic: '怀旧',
                hopeful: '期待', calm: '平静'
            };
            return `${moodNames[primary[0]]}中带着${moodNames[secondary[0]]}`;
        }
        
        return getDescription(primary[0], primary[1]);
    }

    // 暴露公共 API
    return {
        analyze,
        getDescription,
        getMixedDescription,
        moodKeywords
    };

})();

// 兼容 CommonJS 和浏览器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MoodAnalyzer;
}
