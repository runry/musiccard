/**
 * 墨·隙 — 粒子系统
 * Canvas 粒子动画，随音乐律动，水墨晕染效果
 */

const ParticleSystem = (function() {
    'use strict';

    // 粒子系统状态
    let canvas = null;
    let ctx = null;
    let particles = [];
    let animationId = null;
    let isRunning = false;
    let currentMood = 'calm';
    let toneInfo = null;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // 鼠标位置
    let mouseX = 0;
    let mouseY = 0;
    let mouseInfluence = false;

    // 音乐律动参数
    let musicIntensity = 0;
    let targetIntensity = 0;

    /**
     * 初始化粒子系统
     * @param {HTMLCanvasElement} canvasEl - Canvas 元素
     */
    function init(canvasEl) {
        if (!canvasEl) return false;
        
        canvas = canvasEl;
        ctx = canvas.getContext('2d');
        
        resize();
        window.addEventListener('resize', resize);
        
        // 监听鼠标
        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouseX = e.clientX - rect.left;
            mouseY = e.clientY - rect.top;
            mouseInfluence = true;
        });
        
        canvas.addEventListener('mouseleave', () => {
            mouseInfluence = false;
        });
        
        // 监听音乐事件
        window.addEventListener('music:note', (e) => {
            const { note, mood } = e.detail;
            targetIntensity = note.velocity * 0.8;
            
            // 在音符位置产生新粒子
            spawnNoteParticles(note, mood);
        });
        
        return true;
    }

    /**
     * 调整画布大小
     */
    function resize() {
        if (!canvas) return;
        
        dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);
    }

    /**
     * 设置情绪
     * @param {string} mood - 情绪类型
     */
    function setMood(mood) {
        currentMood = mood;
        toneInfo = WuxingKnowledge.getTone(mood);
        
        // 重新生成粒子
        clearParticles();
        generateParticles();
    }

    /**
     * 生成初始粒子
     */
    function generateParticles() {
        if (!toneInfo) {
            toneInfo = WuxingKnowledge.getTone(currentMood);
        }
        
        const count = toneInfo.particleCount;
        particles = [];
        
        for (let i = 0; i < count; i++) {
            particles.push(createParticle());
        }
    }

    /**
     * 创建单个粒子
     */
    function createParticle(x, y) {
        if (!toneInfo) {
            toneInfo = WuxingKnowledge.getTone(currentMood);
        }
        
        const colors = toneInfo.particleColors;
        const size = toneInfo.particleSize;
        const opacity = toneInfo.particleOpacity;
        const speed = toneInfo.particleSpeed;
        const mode = toneInfo.particleMode;
        
        const particle = {
            x: x !== undefined ? x : Math.random() * width,
            y: y !== undefined ? y : Math.random() * height,
            size: size.min + Math.random() * (size.max - size.min),
            baseSize: size.min + Math.random() * (size.max - size.min),
            color: colors[Math.floor(Math.random() * colors.length)],
            opacity: opacity.min + Math.random() * (opacity.max - opacity.min),
            baseOpacity: opacity.min + Math.random() * (opacity.max - opacity.min),
            speedX: (Math.random() - 0.5) * speed,
            speedY: (Math.random() - 0.5) * speed,
            speed,
            mode,
            life: 1,
            maxLife: 200 + Math.random() * 300,
            age: Math.floor(Math.random() * 300),
            angle: Math.random() * Math.PI * 2,
            angularSpeed: (Math.random() - 0.5) * 0.02,
            phase: Math.random() * Math.PI * 2
        };
        
        // 根据模式调整初始速度
        switch (mode) {
            case 'upward':
                particle.speedY = -Math.abs(particle.speedY) - speed * 0.5;
                break;
            case 'falling':
                particle.speedY = Math.abs(particle.speedY) + speed * 0.3;
                break;
            case 'floating':
                particle.speedX *= 0.5;
                particle.speedY *= 0.5;
                break;
            case 'growing':
                particle.speedY = -Math.abs(particle.speedY) * 0.8;
                break;
            case 'drifting':
                particle.speedX *= 0.3;
                particle.speedY *= 0.3;
                break;
        }
        
        return particle;
    }

    /**
     * 产生音符粒子（音乐触发）
     */
    function spawnNoteParticles(note, mood) {
        const info = WuxingKnowledge.getTone(mood);
        const colors = info.particleColors;
        
        // 根据音高确定粒子位置
        const normalizedFreq = (note.frequency - 200) / 600;
        const x = width * (0.3 + normalizedFreq * 0.4);
        const y = height * 0.7;
        
        const count = Math.floor(3 + note.velocity * 8);
        
        for (let i = 0; i < count; i++) {
            const particle = createParticle(
                x + (Math.random() - 0.5) * 40,
                y + (Math.random() - 0.5) * 20
            );
            
            particle.size = 2 + Math.random() * 4;
            particle.baseSize = particle.size;
            particle.color = colors[Math.floor(Math.random() * Math.min(3, colors.length))];
            particle.speedY = -Math.abs(particle.speedY) * 2 - 1;
            particle.speedX = (Math.random() - 0.5) * 3;
            particle.life = 1;
            particle.age = 0;
            particle.maxLife = 80 + Math.random() * 60;
            particle.isNoteParticle = true;
            
            particles.push(particle);
        }
        
        // 限制最大粒子数
        if (particles.length > 200) {
            particles = particles.slice(-200);
        }
    }

    /**
     * 清除所有粒子
     */
    function clearParticles() {
        particles = [];
    }

    /**
     * 更新单个粒子
     */
    function updateParticle(p, deltaTime) {
        p.age++;
        
        // 生命衰减
        p.life = 1 - (p.age / p.maxLife);
        
        if (p.life <= 0) {
            if (p.isNoteParticle) {
                return false; // 音符粒子消失
            } else {
                // 环境粒子重生
                Object.assign(p, createParticle());
                p.y = height + 20;
                p.life = 1;
                p.age = 0;
            }
        }
        
        // 音乐律动影响
        const sizeMod = 1 + musicIntensity * 0.5;
        const opacityMod = 1 + musicIntensity * 0.3;
        p.size = p.baseSize * sizeMod * p.life;
        p.opacity = p.baseOpacity * opacityMod * p.life;
        
        // 更新位置
        p.angle += p.angularSpeed;
        
        // 漂浮效果（正弦波）
        if (p.mode === 'floating' || p.mode === 'drifting') {
            p.phase += 0.02;
            p.x += Math.sin(p.phase) * 0.5;
        }
        
        p.x += p.speedX;
        p.y += p.speedY;
        
        // 鼠标影响
        if (mouseInfluence) {
            const dx = mouseX - p.x;
            const dy = mouseY - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 150) {
                const force = (150 - dist) / 150 * 0.5;
                p.speedX += (dx / dist) * force * 0.1;
                p.speedY += (dy / dist) * force * 0.1;
            }
        }
        
        // 速度衰减
        p.speedX *= 0.99;
        p.speedY *= 0.99;
        
        // 边界处理
        if (p.x < -50) p.x = width + 50;
        if (p.x > width + 50) p.x = -50;
        if (p.y < -50) p.y = height + 50;
        if (p.y > height + 50) p.y = -50;
        
        return true;
    }

    /**
     * 绘制单个粒子（水墨晕染效果）
     */
    function drawParticle(p) {
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        
        // 水墨晕染：多层渐变
        const gradient = ctx.createRadialGradient(
            p.x, p.y, 0,
            p.x, p.y, p.size * 2
        );
        gradient.addColorStop(0, p.color);
        gradient.addColorStop(0.5, p.color + '80');
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 核心
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }

    /**
     * 动画循环
     */
    function animate() {
        if (!isRunning) return;
        
        // 淡化上一帧（拖尾效果）
        ctx.fillStyle = 'rgba(250, 247, 242, 0.05)';
        ctx.fillRect(0, 0, width, height);
        
        // 音乐强度平滑过渡
        musicIntensity += (targetIntensity - musicIntensity) * 0.1;
        targetIntensity *= 0.95;
        
        // 更新和绘制粒子
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            const alive = updateParticle(p, 16);
            
            if (!alive) {
                particles.splice(i, 1);
            } else {
                drawParticle(p);
            }
        }
        
        // 确保环境粒子数量充足
        if (toneInfo && particles.length < toneInfo.particleCount * 0.5) {
            const needed = toneInfo.particleCount - particles.length;
            for (let i = 0; i < Math.min(needed, 3); i++) {
                particles.push(createParticle());
            }
        }
        
        animationId = requestAnimationFrame(animate);
    }

    /**
     * 启动粒子系统
     */
    function start() {
        if (isRunning) return;
        
        if (!toneInfo) {
            toneInfo = WuxingKnowledge.getTone(currentMood);
        }
        
        if (particles.length === 0) {
            generateParticles();
        }
        
        isRunning = true;
        animate();
    }

    /**
     * 停止粒子系统
     */
    function stop() {
        isRunning = false;
        
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
    }

    /**
     * 清除画布
     */
    function clear() {
        if (ctx) {
            ctx.clearRect(0, 0, width, height);
        }
    }

    /**
     * 触发一次脉冲（如点击时）
     */
    function pulse(x, y) {
        targetIntensity = 1;
        
        // 产生爆发粒子
        for (let i = 0; i < 15; i++) {
            const p = createParticle(x, y);
            const angle = (Math.PI * 2 * i) / 15;
            const speed = 2 + Math.random() * 3;
            p.speedX = Math.cos(angle) * speed;
            p.speedY = Math.sin(angle) * speed;
            p.life = 1;
            p.age = 0;
            p.maxLife = 60 + Math.random() * 40;
            p.isNoteParticle = true;
            particles.push(p);
        }
    }

    /**
     * 获取当前状态
     */
    function getState() {
        return {
            running: isRunning,
            particleCount: particles.length,
            mood: currentMood,
            intensity: musicIntensity
        };
    }

    // 暴露公共 API
    return {
        init,
        start,
        stop,
        clear,
        setMood,
        pulse,
        getState,
        clearParticles,
        generateParticles
    };

})();

// 兼容 CommonJS 和浏览器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ParticleSystem;
}
