/**
 * LeionWeb 粒子背景初始化器
 */

window.ParticlesManager = class ParticlesManager {
    constructor() {
        this.particlesContainer = null;
        this.instance = null;
        this.init();
    }

    init() {
        if (this.events && !this.events.signal.aborted) return;
        this.events = new AbortController();
        const schedule = () => {
            if (this.isMobile() || document.querySelector('#body-wrap.type-gallery')) return;
            // 合并原来的两次延时，首屏加载完成后再启动。
            this.startTimer = setTimeout(() => this.initializeParticles(), 1500);
        };
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', schedule, { once: true, signal: this.events.signal });
        } else {
            schedule();
        }
    }

    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
            window.innerWidth <= 768;
    }

    initializeParticles() {
        if (this.events.signal.aborted || this.particlesContainer || this.isMobile() ||
            document.querySelector('#body-wrap.type-gallery, #particles-js')) return;
        const config = window.particlesConfig;
        if (!window.particlesJS || !config) return;

        const container = document.createElement('div');
        container.id = 'particles-js';
        container.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:-1;opacity:0.6';
        document.body.prepend(container);
        this.particlesContainer = container;
        try {
            // particles.js 2 会给 window 绑定不可移除的匿名 resize 回调，改由实例管理。
            const { interactivity } = config;
            window.particlesJS(container.id, {
                ...config,
                interactivity: {
                    ...interactivity,
                    events: { ...interactivity.events, resize: false }
                }
            });
            this.instance = window.pJSDom.find(item => item.pJS.canvas.el.parentNode === container);
            if (!this.instance) throw new Error('未找到背景粒子实例');

            const { signal } = this.events;
            if (interactivity.events.resize) {
                window.addEventListener('resize', () => this.resize(), { signal });
            }
            document.addEventListener('visibilitychange', () => this.syncVisibility(), { signal });
            this.syncVisibility();
        } catch (error) {
            this.destroy();
            console.error('背景粒子初始化失败', error);
        }
    }

    resize() {
        const { fn, particles } = this.instance.pJS;
        fn.retinaInit();
        fn.canvasSize();
        if (!particles.move.enable) {
            fn.particlesEmpty();
            fn.particlesCreate();
            fn.particlesDraw();
        }
        fn.vendors.densityAutoParticles();
    }

    syncVisibility() {
        const { fn, particles } = this.instance.pJS;
        if (document.hidden) {
            cancelAnimationFrame(fn.drawAnimFrame);
            fn.drawAnimFrame = null;
        } else if (fn.drawAnimFrame == null && particles.move.enable) {
            fn.vendors.draw();
        }
    }

    destroy() {
        clearTimeout(this.startTimer);
        this.events.abort();
        if (this.instance) {
            // 内置 destroypJS 会清空全局 pJSDom，这里只释放自己的实例。
            const { fn, tmp } = this.instance.pJS;
            cancelAnimationFrame(fn.drawAnimFrame);
            cancelAnimationFrame(tmp.checkAnimFrame);
            const index = window.pJSDom.indexOf(this.instance);
            if (index !== -1) window.pJSDom.splice(index, 1);
            this.instance = null;
        }
        this.particlesContainer?.remove();
        this.particlesContainer = null;
    }

    getStatus() {
        return {
            initialized: !!this.instance,
            containerExists: !!this.particlesContainer,
            isMobile: this.isMobile()
        };
    }
};

if (!window.particlesManager) {
    window.particlesManager = new window.ParticlesManager();
}

window.destroyParticles = () => window.particlesManager.destroy();
window.getParticlesStatus = () => window.particlesManager.getStatus();
