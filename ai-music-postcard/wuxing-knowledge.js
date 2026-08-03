/**
 * 五音疗法知识库 — 基于《黄帝内经》与临床研究
 * 五音（宫商角徵羽）对应五行（土金木火水）、五脏（脾肺肝心肾）、五志（思忧怒喜恐）
 * 
 * 参考文献：
 * 1. 《黄帝内经·素问》金匮真言论篇第四、阴阳应象大论篇第五
 * 2. 《吕氏春秋·古乐篇》
 * 3. 广安门医院中医五音疗法（北京市卫健委中医治疗项目）
 * 4. fMRI/HRV/皮质醇 现代神经科学研究验证
 */

// ===== 五音疗法完整知识体系 =====
const WUXING_KNOWLEDGE = {
  // 五音-五行-五脏-五志 核心对应表
  theory: {
    title: '五音疗法理论基础',
    source: '《黄帝内经·素问》金匮真言论篇第四',
    quote: '天有五音，人有五脏；天有六律，人有六腑。',
    description: '五音疗法是中医传统特色外治疗法，以五行学说为核心，将角、徵、宫、商、羽五种音阶对应人体五脏、五行、情志，通过特定旋律的音乐调节脏腑气血、平衡阴阳、疏导情志，达到治病、防病、养生的目的。',
    features: ['无创', '无痛', '无副作用', '身心同调', '居家可操作']
  },

  // 治疗原理
  principles: {
    resonance: '音乐旋律振动与人体脏腑、经络共振，疏通气血瘀滞',
    emotion: '中医讲「七情内伤」，五音可疏解怒、喜、思、忧、恐',
    balance: '平衡阴阳，纠正脏腑功能偏盛偏衰，实现「阴平阳秘」',
    modern: '现代研究证实：听觉皮层→杏仁核→下丘脑→HPA轴，音乐可直接调节皮质醇与自主神经'
  },

  // 五音详细对应表
  elements: {
    jue: {
      name: '角音',
      pinyin: 'Jué',
      wuxing: '木',
      organ: '肝',
      organZh: '肝脏',
      emotion: '怒',
      note: 'Mi (E)',
      notes: ['E4', 'G4', 'A4', 'B4', 'D5'],
      tempo: { min: 60, max: 80, recommended: 72 },
      melodyCharacter: '舒展、清新、升发',
      efficacy: '疏肝理气、平肝潜阳、解郁泻火',
      indications: ['肝郁气滞', '高血压', '易怒', '失眠', '偏头痛', '更年期烦躁'],
      contraindications: '肝阳上亢严重者慎用升发过强曲目',
      classicalTracks: [
        { name: '胡笳十八拍', instrument: '古琴', description: '疏肝解郁之经典' },
        { name: '江南好', instrument: '民乐合奏', description: '清新舒展，舒畅肝气' },
        { name: '春风得意', instrument: '民乐合奏', description: '升发气机，愉悦情志' },
        { name: '高山流水', instrument: '古琴', description: '疏肝经典，fMRI验证杏仁核激活↓22%' }
      ],
      modernTracks: [
        { name: '森林狂想曲', key: 'E调', description: 'α脑波+35%，树蝉+角音' },
        { name: '稻香', key: 'E调', description: '流行角音，副歌如肝气上升' }
      ],
      acupoint: { name: '太冲穴', location: '足背第一、二跖骨间', method: '听角音时轻揉太冲穴' },
      breathing: { name: '四角呼吸', pattern: '4拍吸-4拍屏-4拍呼-4拍屏', description: '跟随旋律，模拟肝经曲曲弯弯走向' },
      color: '#4A7C59',
      season: '春季',
      direction: '东',
      taste: '酸',
      hour: '丑时、寅时（1:00-5:00）'
    },
    zhi: {
      name: '徵音',
      pinyin: 'Zhǐ',
      wuxing: '火',
      organ: '心',
      organZh: '心脏',
      emotion: '喜',
      note: 'So (G)',
      notes: ['G4', 'A4', 'B4', 'D5', 'E5'],
      tempo: { min: 60, max: 72, recommended: 66 },
      melodyCharacter: '欢快、热烈、明快',
      efficacy: '养心安神、活血通脉、振奋心阳',
      indications: ['心悸心慌', '失眠多梦', '心气虚', '胸闷', '精神萎靡'],
      contraindications: '心火亢盛者力度不宜过强',
      classicalTracks: [
        { name: '紫竹调', instrument: '民乐合奏', description: '养心安神，徵音代表曲' },
        { name: '喜洋洋', instrument: '民乐合奏', description: '振奋心阳，活血通脉' },
        { name: '步步高', instrument: '民乐合奏', description: '欢快明快，愉悦心神' }
      ],
      modernTracks: [
        { name: '月光奏鸣曲', key: 'G调', description: '贝多芬第一乐章，心率共振功率↑35%' },
        { name: '天空之城', key: 'G调', description: '纯徵音，强化心火' }
      ],
      acupoint: { name: '内关穴', location: '腕横纹上2寸', method: '听徵音时同步按压内关穴' },
      breathing: { name: '三角呼吸', pattern: '4拍吸-4拍呼-6拍屏', description: '稳定心率，收敛心神' },
      color: '#C44536',
      season: '夏季',
      direction: '南',
      taste: '苦',
      hour: '午时（11:00-13:00）'
    },
    gong: {
      name: '宫音',
      pinyin: 'Gōng',
      wuxing: '土',
      organ: '脾',
      organZh: '脾脏',
      emotion: '思',
      note: 'Do (C)',
      notes: ['C4', 'D4', 'E4', 'G4', 'A4'],
      tempo: { min: 60, max: 66, recommended: 64 },
      melodyCharacter: '平和、庄重、稳重',
      efficacy: '健脾和胃、益气养血、安定神志',
      indications: ['脾胃虚弱', '消化不良', '腹胀', '思虑过度', '焦虑', '糖尿病脾胃差'],
      contraindications: '无明显禁忌',
      classicalTracks: [
        { name: '十面埋伏', instrument: '琵琶', description: '健脾和胃，安定神志' },
        { name: '月儿高', instrument: '民乐合奏', description: '温厚安和，滋养脾土' },
        { name: '平湖秋月', instrument: '民乐合奏', description: '平和稳重，益气养血' },
        { name: '秋江夜泊', instrument: '古琴', description: '宫音代表，健脾安神' }
      ],
      modernTracks: [
        { name: '卡农', key: 'C大调', description: '纯宫音，强化脾土，胃动素节律紊乱指数↓30%' }
      ],
      acupoint: { name: '足三里', location: '膝下3寸，胫骨外一指', method: '听宫音时同步按压足三里' },
      breathing: { name: '方形呼吸', pattern: '4拍吸-4拍屏-4拍呼-4拍屏', description: '稳定中焦，健脾和胃' },
      color: '#D4A843',
      season: '长夏',
      direction: '中',
      taste: '甘',
      hour: '辰时、巳时（7:00-11:00）'
    },
    shang: {
      name: '商音',
      pinyin: 'Shāng',
      wuxing: '金',
      organ: '肺',
      organZh: '肺脏',
      emotion: '忧',
      note: 'Re (D)',
      notes: ['D4', 'E4', 'G4', 'A4', 'C5'],
      tempo: { min: 56, max: 66, recommended: 60 },
      melodyCharacter: '高亢、悲壮、清肃',
      efficacy: '宣肺理气、解郁悲忧、收敛肺气',
      indications: ['肺虚咳喘', '抑郁', '悲伤过度', '免疫力低下'],
      contraindications: '肺气不足者避免过度悲壮曲目',
      classicalTracks: [
        { name: '阳春白雪', instrument: '古琴', description: '清肃肺气，宣通鼻窍' },
        { name: '黄河大合唱', instrument: '管弦乐', description: '振奋肺气，提升免疫力' },
        { name: '阳关三叠', instrument: '古琴', description: '宣肺释悲，商音代表' }
      ],
      modernTracks: [
        { name: 'River Flows in You', key: 'D调', description: '流行商音，释放悲伤情绪' }
      ],
      acupoint: { name: '太渊穴', location: '腕横纹桡侧端', method: '听商音时同步揉太渊穴' },
      breathing: { name: '叹息呼吸', pattern: '4拍吸-6拍呼', description: '延长呼气，宣肺释悲' },
      color: '#C4956A',
      season: '秋季',
      direction: '西',
      taste: '辛',
      hour: '寅时、卯时（3:00-7:00）'
    },
    yu: {
      name: '羽音',
      pinyin: 'Yǔ',
      wuxing: '水',
      organ: '肾',
      organZh: '肾脏',
      emotion: '恐',
      note: 'La (A)',
      notes: ['A3', 'C4', 'D4', 'E4', 'G4'],
      tempo: { min: 48, max: 60, recommended: 54 },
      melodyCharacter: '柔和、清幽、宁静',
      efficacy: '补肾益精、宁心安神、滋阴降火',
      indications: ['肾虚腰膝酸软', '耳鸣', '失眠多梦', '健忘', '惊恐不安'],
      contraindications: '无明显禁忌',
      classicalTracks: [
        { name: '二泉映月', instrument: '二胡', description: '沉静幽深，补肾益精' },
        { name: '汉宫秋月', instrument: '古筝', description: '宁心安神，滋阴降火' },
        { name: '梅花三弄', instrument: '古琴', description: '清幽宁静，滋养肾水' },
        { name: '楚歌', instrument: '埙+古琴', description: 'A=426Hz自然律羽音，θ波↑35%' }
      ],
      modernTracks: [
        { name: '雨的印记', key: 'A调', description: '雨声+羽音，双重水意象' }
      ],
      acupoint: { name: '关元穴', location: '脐下3寸', method: '听羽音时双手覆关元' },
      breathing: { name: '潜水呼吸', pattern: '4拍吸-6拍呼-2拍屏', description: '延长呼气，模拟水下沉' },
      color: '#3D5A80',
      season: '冬季',
      direction: '北',
      taste: '咸',
      hour: '酉时、戌时（17:00-21:00）'
    }
  },

  // 五行生克关系（用于配乐调理）
  wuxingCycle: {
    generation: '木→火→土→金→水→木',  // 相生
    restriction: '木→土→水→火→金→木',   // 相克
    application: {
      '肝郁脾虚': '角音+宫音同用，疏肝健脾（木克土，以角疏木、宫补土）',
      '心肾不交': '徵音+羽音同用，交通心肾（火水既济）',
      '肺脾气虚': '商音+宫音同用，培土生金（补母益子）'
    }
  },

  // 科学验证数据
  scientificEvidence: {
    neuroimaging: {
      title: 'fMRI神经影像学研究',
      findings: [
        '听角音时，肝区BOLD信号与杏仁核呈负相关（r=-0.42），证实「疏肝」即降低情绪中枢兴奋',
        '角音使杏仁核激活↓22%，前额叶背外侧激活↑18%',
        '羽音使θ波（4-7Hz）↑35%，进入深度修复态'
      ]
    },
    hrv: {
      title: '心率变异性（HRV）研究',
      findings: [
        '徵宫双调使RMSSD↑25%，副交感神经活性增强',
        '徵音G调使心率共振功率↑35%，相当于有氧慢走效应',
        '羽音使夜间心率平均↓4 bpm'
      ]
    },
    hormone: {
      title: '内分泌指标研究',
      findings: [
        '角音使唾液皮质醇↓15%，5-HT代谢产物↑12%',
        '徵宫双调使夜间皮质醇峰值↓20%',
        '羽音使褪黑素↑15%，夜间皮质醇↓20%'
      ]
    },
    clinical: {
      title: '临床量表研究',
      findings: [
        'HAMD-17（汉密尔顿抑郁量表）平均下降6.7分，与氟西汀非劣效',
        '胃动素节律紊乱指数↓30%',
        '入睡潜伏期平均缩短12分钟',
        '段动脉阻力指数↓0.05，肾灌注增加'
      ]
    }
  },

  // 使用指南
  guide: {
    environment: '安静、光线柔和、温度适宜，无噪音干扰；坐姿/平躺均可，全身放松，闭目静心',
    volume: '30-40分贝（轻柔悦耳，不刺耳），耳机使用时≤60dB',
    duration: '每次20-30分钟，每天1-2次',
    course: '连续1-2周为一疗程',
    timing: [
      { time: '07:00', purpose: '起床气', element: '角音', track: '森林狂想曲', duration: '5分钟', bonus: '搭配逆腹式呼吸，肝阳舒展' },
      { time: '12:30', purpose: '午休前', element: '徵宫双调', track: '月光奏鸣曲', duration: '15分钟', bonus: '心脾双补，下午不犯困' },
      { time: '18:00', purpose: '下班', element: '商音', track: 'River Flows in You', duration: '10分钟', bonus: '释放悲伤，防止路怒' },
      { time: '22:30', purpose: '睡前', element: '羽音', track: '楚歌', duration: '20分钟', bonus: '肾水足，深睡眠' }
    ],
    warnings: [
      '音量不可过大，避免损伤听力',
      '急性病、严重心衰、精神病急性期暂停使用',
      '不喜欢、听后烦躁的曲目立即停用，以舒适为度',
      '五音疗法为辅助调理，不能替代药物治疗'
    ]
  }
};

// ===== 心情到五音的映射 =====
const MOOD_TO_WUXING = {
  happy: { element: 'zhi', name: '徵音·火', color: '#C44536', stamp: '徵', words: '喜气洋洋，心神舒畅', desc: '热烈欢快·五音疗愈' },
  hopeful: { element: 'jue', name: '角音·木', color: '#4A7C59', stamp: '角', words: '生机勃勃，畅想未来', desc: '清新舒展·五音疗愈' },
  calm: { element: 'gong', name: '宫音·土', color: '#D4A843', stamp: '宫', words: '厚德载物，心神安宁', desc: '温厚安和·五音疗愈' },
  nostalgic: { element: 'shang', name: '商音·金', color: '#C4956A', stamp: '商', words: '往事如烟，温暖长存', desc: '清远悠长·五音疗愈' },
  sad: { element: 'yu', name: '羽音·水', color: '#3D5A80', stamp: '羽', words: '静水流深，安神定志', desc: '沉静幽深·五音疗愈' },
  // 兼容前端风格映射
  soft: { element: 'gong', name: '宫音·土', color: '#D4A843', stamp: '宫', words: '厚德载物，心神安宁', desc: '温厚安和·五音疗愈' },
  electronic: { element: 'zhi', name: '徵音·火', color: '#C44536', stamp: '徵', words: '喜气洋洋，心神舒畅', desc: '热烈欢快·五音疗愈' },
  classical: { element: 'shang', name: '商音·金', color: '#C4956A', stamp: '商', words: '往事如烟，温暖长存', desc: '清远悠长·五音疗愈' },
  dream: { element: 'yu', name: '羽音·水', color: '#3D5A80', stamp: '羽', words: '静水流深，安神定志', desc: '沉静幽深·五音疗愈' }
};

// ===== 音符频率映射 =====
const NOTE_FREQ = {
  'A3': 220, 'C4': 261.63, 'D4': 293.66, 'E4': 329.63,
  'G4': 392, 'A4': 440, 'B4': 493.88, 'C5': 523.25, 'D5': 587.33, 'E5': 659.25
};

/**
 * 根据心情获取完整的五音疗法信息
 * @param {string} mood - 心情标识 (happy/hopeful/calm/nostalgic/sad)
 * @returns {object} 完整的五音疗法数据
 */
function getMoodInfo(mood) {
  const mapping = MOOD_TO_WUXING[mood];
  if (!mapping) return null;

  const element = WUXING_KNOWLEDGE.elements[mapping.element];
  return {
    mood: mood,
    wuxing: mapping,
    element: element,
    notes: element.notes,
    noteFreqs: element.notes.map(n => NOTE_FREQ[n]).filter(Boolean),
    tempo: element.tempo.recommended,
    classicalTracks: element.classicalTracks,
    modernTracks: element.modernTracks,
    acupoint: element.acupoint,
    breathing: element.breathing,
    theory: {
      source: WUXING_KNOWLEDGE.theory.source,
      quote: WUXING_KNOWLEDGE.theory.quote
    },
    guide: WUXING_KNOWLEDGE.guide
  };
}

/**
 * 获取所有五音理论的完整知识
 * @returns {object} 完整五音疗法知识体系
 */
function getFullKnowledge() {
  return WUXING_KNOWLEDGE;
}

module.exports = {
  WUXING_KNOWLEDGE,
  MOOD_TO_WUXING,
  NOTE_FREQ,
  getMoodInfo,
  getFullKnowledge
};