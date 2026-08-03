require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Node 18+ 内置 fetch，旧版本使用 node-fetch
let fetch;
try {
    fetch = globalThis.fetch;
    if (!fetch) throw new Error('no global fetch');
} catch (e) {
    fetch = require('node-fetch');
}

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// 根路径重定向到创建页（必须在静态文件前，否则会被 index.html 拦截）
app.get('/', (req, res) => {
    res.redirect('/create.html');
});

// 健康检查
app.get('/_health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 静态文件服务 — 前端页面 (pages 目录)
app.use(express.static(path.join(__dirname, 'pages'), {
    setHeaders: (res) => { res.set('Cache-Control', 'no-cache'); }
}));

// 静态文件服务 — 根目录文件 (index.html, colors_and_type.css 等)
app.use(express.static(path.join(__dirname), {
    setHeaders: (res) => { res.set('Cache-Control', 'no-cache'); }
}));

// ===== 图片生成 API =====
const AGNES_API_KEY = process.env.AGNES_API_KEY;
const AGNES_API_BASE = process.env.AGNES_API_BASE || 'https://apihub.agnes-ai.cn/v1';
const AGNES_MODEL = process.env.AGNES_MODEL || 'agnes-image-2.1-flash';

// 柔润水彩风格提示词系统
function getImagePrompt(mood) {
    const watercolorBase = 'Soft dreamy watercolor painting, loose wet-on-wet technique, colors bleeding and blending naturally, visible watercolor paper texture, soft diffused edges, artistic painterly quality, NOT photorealistic, NOT photography, NOT digital art, hand-painted watercolor illustration, warm golden hour color cast, cream background tones, muted desaturated palette, generous white space, oriental zen poetic atmosphere, vintage postcard aesthetic, soft bokeh light spots, delicate translucent color layers, elegant minimalist composition';

    const moodVariants = {
        happy: 'Subject: crimson autumn maple leaves drifting in golden sunlight, distant pavilion in soft watercolor wash, warm light rays, fallen leaves, Colors: warm vermillion and crimson reds blending into gold and amber, cream paper through translucent washes, Mood: radiant warmth and gentle joy, Technique: loose expressive brushstrokes, wet-into-wet reds bleeding into golds',
        hopeful: 'Subject: tender spring bamboo shoots emerging, soft morning mist in pale washes, new green leaves, winding path in fog, dewdrops, Colors: soft sage and pine greens blending into warm cream and pale gold, Mood: fresh hope and renewal, Technique: very wet pale washes for mist, dry brush for bamboo',
        calm: 'Subject: single elegant lotus on still water, distant mountains in soft blue-gray and gold washes, water reflections, vast sky, Colors: warm ochre and gold washes, cream paper, soft warm browns, pale blue-gray mountains warmed by gold, Mood: deep zen tranquility, Technique: smooth horizontal washes for water, graduated wet layers for mountains',
        nostalgic: 'Subject: old handwritten letter in faded cream washes, dried pressed flower in amber tones, soft window light, out-of-focus old town, Colors: warm sepia and amber browns, faded rose tones, cream paper, faded gold, Mood: tender nostalgia and bittersweet memory, Technique: muted faded layers, soft blurred edges like aged memory',
        sad: 'Subject: gentle rain on river in soft blue-gray washes, small paper lantern glowing warm gold, weeping willow branches, diffused moon, Colors: muted indigo and slate blue warmed by gold undertones, warm gold lantern glow, cream paper, Mood: gentle melancholic beauty and quiet contemplation, Technique: very wet soft washes for rain, gold lantern as warm focal point',
        // 前端风格映射
        soft: 'Subject: single elegant lotus on still water, distant mountains in soft blue-gray and gold washes, water reflections, vast sky, Colors: warm ochre and gold washes, cream paper, soft warm browns, pale blue-gray mountains warmed by gold, Mood: deep zen tranquility, Technique: smooth horizontal washes for water, graduated wet layers for mountains',
        electronic: 'Subject: crimson autumn maple leaves drifting in golden sunlight, distant pavilion in soft watercolor wash, warm light rays, fallen leaves, Colors: warm vermillion and crimson reds blending into gold and amber, cream paper through translucent washes, Mood: radiant warmth and gentle joy, Technique: loose expressive brushstrokes, wet-into-wet reds bleeding into golds',
        classical: 'Subject: old handwritten letter in faded cream washes, dried pressed flower in amber tones, soft window light, out-of-focus old town, Colors: warm sepia and amber browns, faded rose tones, cream paper, faded gold, Mood: tender nostalgia and bittersweet memory, Technique: muted faded layers, soft blurred edges like aged memory',
        dream: 'Subject: gentle rain on river in soft blue-gray washes, small paper lantern glowing warm gold, weeping willow branches, diffused moon, Colors: muted indigo and slate blue warmed by gold undertones, warm gold lantern glow, cream paper, Mood: gentle melancholic beauty and quiet contemplation, Technique: very wet soft washes for rain, gold lantern as warm focal point'
    };

    const prohibitions = ', NO photorealism, NO photography, NO sharp details, NO hard edges, NO crisp lines, NO digital art, NO 3D, NO bright saturated colors, NO harsh contrast, NO black outlines, NO text, NO watermark, NO people, NO faces, NO modern objects, NO cold harsh blue, NO collage, NO panels';

    return watercolorBase + ', ' + (moodVariants[mood] || moodVariants.calm) + prohibitions;
}

// 五音疗法数据
const wuxingData = {
    soft: { name: '宫音·土', stamp: '宫', color: '#D4A843', words: '厚德载物，心神安宁', desc: '温厚安和·五音疗愈', knowledge: '宫音通脾，传统认为有助于健脾安神、稳定思绪，对应土行，入脾脏' },
    electronic: { name: '徵音·火', stamp: '徵', color: '#C44536', words: '喜气洋洋，心神舒畅', desc: '热烈欢快·五音疗愈', knowledge: '徵音通心，传统认为有助于提振精神、舒畅情志，对应火行，入心脏' },
    classical: { name: '商音·金', stamp: '商', color: '#C4956A', words: '往事如烟，温暖长存', desc: '清远悠长·五音疗愈', knowledge: '商音通肺，传统认为有助于调理气息、收敛心神，对应金行，入肺脏' },
    dream: { name: '羽音·水', stamp: '羽', color: '#3D5A80', words: '静水流深，安神定志', desc: '沉静幽深·五音疗愈', knowledge: '羽音通肾，传统认为有助于宁心安神、滋养肾水，对应水行，入肾脏' }
};

// 五音对应的音符频率 (用于音乐生成)
const wuxingNotes = {
    soft: { notes: ['C4', 'D4', 'E4', 'G4', 'A4'], tempo: 72 },
    electronic: { notes: ['G4', 'A4', 'B4', 'D5', 'E5'], tempo: 120 },
    classical: { notes: ['D4', 'E4', 'G4', 'A4', 'C5'], tempo: 80 },
    dream: { notes: ['A3', 'C4', 'D4', 'E4', 'G4'], tempo: 60 }
};

// 音符频率映射
const noteFreq = {
    'A3': 220, 'C4': 261.63, 'D4': 293.66, 'E4': 329.63,
    'G4': 392, 'A4': 440, 'B4': 493.88, 'C5': 523.25, 'D5': 587.33, 'E5': 659.25
};

// POST /api/generate-image — 调用 Agnes API 生成图片
// 简易速率限制：同一 IP 两次请求间隔至少 5 秒
const lastRequestTime = {};
const RATE_LIMIT_MS = 5000;

app.post('/api/generate-image', async (req, res) => {
    try {
        const { mood } = req.body;
        if (!mood) {
            return res.status(400).json({ error: '缺少 mood 参数' });
        }

        // 速率限制
        const ip = req.ip || req.socket.remoteAddress;
        const now = Date.now();
        if (lastRequestTime[ip] && now - lastRequestTime[ip] < RATE_LIMIT_MS) {
            return res.status(429).json({ error: '请求过于频繁，请稍后再试', retryAfter: Math.ceil((RATE_LIMIT_MS - (now - lastRequestTime[ip])) / 1000) });
        }
        lastRequestTime[ip] = now;

        const prompt = getImagePrompt(mood);
        console.log(`[生成图片] mood=${mood}, prompt_length=${prompt.length}`);

        const endpoints = [
            `${AGNES_API_BASE}/images/generations`,
            'https://apihub.agnes-ai.com/v1/images/generations'
        ];

        let lastError = null;
        for (const endpoint of endpoints) {
            try {
                const payload = {
                    model: AGNES_MODEL,
                    prompt: prompt,
                    size: '1024x1024',
                    n: 1,
                    extra_body: { response_format: 'b64_json' }
                };

                // 单次 API 调用超时 90 秒
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 90000);

                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${AGNES_API_KEY}`
                    },
                    body: JSON.stringify(payload),
                    signal: controller.signal
                });
                clearTimeout(timeoutId);

                if (!response.ok) {
                    const errText = await response.text();
                    console.warn(`[API] ${endpoint} 返回 ${response.status}: ${errText.substring(0,200)}`);
                    lastError = new Error(`API ${response.status}`);
                    continue;
                }

                const data = await response.json();
                let imageUrl = null;

                // 优先 base64（data URL，前端不会有跨域/防盗链问题），然后才是远程 URL
                if (data.data?.[0]?.b64_json) {
                    imageUrl = 'data:image/png;base64,' + data.data[0].b64_json;
                    console.log('[成功] 使用 b64_json，大小:', (data.data[0].b64_json.length / 1024).toFixed(1), 'KB');
                } else if (data.data?.[0]?.url) {
                    // 兜底：后端把远程图片下载下来转 base64，彻底避免前端 img 跨域失败
                    try {
                        console.log('[下载远程图片转 base64] url=', data.data[0].url.substring(0, 80) + '...');
                        const imgRes = await fetch(data.data[0].url);
                        const blob = await imgRes.buffer();
                        const contentType = imgRes.headers.get('content-type') || 'image/png';
                        imageUrl = 'data:' + contentType + ';base64,' + Buffer.from(blob).toString('base64');
                        console.log('[成功] 远程图片转 base64，大小:', (imageUrl.length / 1024).toFixed(1), 'KB');
                    } catch (downloadErr) {
                        console.warn('[下载远程图片失败]', downloadErr.message);
                        imageUrl = data.data[0].url; // 最后兜底：把远程 URL 给前端试试
                    }
                }

                if (imageUrl) {
                    return res.json({ success: true, imageUrl, mood });
                }

                lastError = new Error('响应中没有图片字段 (data[0].b64_json/url)');
            } catch (e) {
                console.warn(`[API] ${endpoint} 请求失败:`, e.name === 'AbortError' ? '请求超时(90s)' : e.message);
                lastError = e;
                continue;
            }
        }

        throw lastError || new Error('所有 API 端点均失败');
    } catch (error) {
        console.error('[图片生成失败]', error.message);
        // 返回错误，前端使用 Canvas 回退
        res.status(500).json({
            success: false,
            error: error.message,
            fallback: true
        });
    }
});

// GET /api/wuxing-data — 获取五音疗法数据
app.get('/api/wuxing-data', (req, res) => {
    res.json({
        moods: [
            { key: 'soft', name: '柔和治愈', element: '宫音·土', stamp: '宫', color: '#D4A843' },
            { key: 'electronic', name: '电子律动', element: '徵音·火', stamp: '徵', color: '#C44536' },
            { key: 'classical', name: '古典优雅', element: '商音·金', stamp: '商', color: '#C4956A' },
            { key: 'dream', name: '梦幻氛围', element: '羽音·水', stamp: '羽', color: '#3D5A80' }
        ],
        wuxingData,
        notes: wuxingNotes,
        noteFreq
    });
});

// GET /api/mood-info/:mood — 获取特定心情信息
app.get('/api/mood-info/:mood', (req, res) => {
    const { mood } = req.params;
    const info = wuxingData[mood];
    if (!info) {
        return res.status(404).json({ error: '未知的心情类型' });
    }
    res.json({
        ...info,
        notes: wuxingNotes[mood]?.notes || [],
        tempo: wuxingNotes[mood]?.tempo || 72
    });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`\n  AI 音乐明信片 服务已启动`);
    console.log(`  地址: http://localhost:${PORT}`);
    console.log(`  API:  http://localhost:${PORT}/api/generate-image`);
    console.log(`  环境: ${process.env.NODE_ENV || 'development'}`);
    console.log(`  Agnes API: ${AGNES_API_BASE}\n`);
});