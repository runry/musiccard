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

// 静态文件服务 — JS 模块 (public/js 目录，挂载到 /js)
app.use('/js', express.static(path.join(__dirname, 'public', 'js'), {
    setHeaders: (res) => { res.set('Cache-Control', 'no-cache'); }
}));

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

// 五音疗法知识库（基于《黄帝内经》与临床研究）
const { getMoodInfo, MOOD_TO_WUXING, NOTE_FREQ, WUXING_KNOWLEDGE } = require('./wuxing-knowledge');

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
    const moods = Object.entries(MOOD_TO_WUXING).map(([key, val]) => ({
        key,
        name: val.name,
        element: val.name,
        stamp: val.stamp,
        color: val.color,
        words: val.words,
        desc: val.desc
    }));

    res.json({
        moods,
        theory: {
            source: WUXING_KNOWLEDGE.theory.source,
            quote: WUXING_KNOWLEDGE.theory.quote
        },
        noteFreq: NOTE_FREQ
    });
});

// GET /api/mood-info/:mood — 获取特定心情的完整五音疗法信息
app.get('/api/mood-info/:mood', (req, res) => {
    const { mood } = req.params;
    const info = getMoodInfo(mood);
    if (!info) {
        return res.status(404).json({ error: '未知的心情类型', validMoods: Object.keys(MOOD_TO_WUXING) });
    }
    res.json(info);
});

// GET /api/wuxing-knowledge — 获取完整五音疗法知识体系
app.get('/api/wuxing-knowledge', (req, res) => {
    res.json(WUXING_KNOWLEDGE);
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`\n  AI 音乐明信片 服务已启动`);
    console.log(`  地址: http://localhost:${PORT}`);
    console.log(`  API:  http://localhost:${PORT}/api/generate-image`);
    console.log(`  环境: ${process.env.NODE_ENV || 'development'}`);
    console.log(`  Agnes API: ${AGNES_API_BASE}\n`);
});