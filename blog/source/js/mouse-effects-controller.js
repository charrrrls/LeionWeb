/**
 * 鼠标特效控制器
 * 统一管理烟花和粒子跟随特效
 * Author: Leion
 */

window.MouseEffectsController = class MouseEffectsController {
    constructor() {
        this.fireworksEffect = null;
        this.particleTracker = null;
        this.isEnabled = true;
        this.isMobile = this.detectMobile();
        this.config = {
            enableFireworks: true,
            enableParticleTracker: true,
            fireworksOptions: {
                particleCount: 25,
                gravity: 0.08,
                friction: 0.99,
                autoColor: true
            },
            particleTrackerOptions: {
                particleCount: 20,
                orbitRadius: 35,
                speed: 0.012,
                autoColor: true
            }
        };
        this.initEffects = this.initEffects.bind(this);
        this.init();
    }

    detectMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    init() {
        if (this.isMobile) return;
        document.addEventListener('visibilitychange', this.initEffects);
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', this.initEffects, { once: true });
        } else {
            this.initEffects();
        }
    }

    // 页面可见性只决定是否运行，不覆盖用户设置的总开关和单项开关。
    initEffects() {
        const active = this.isEnabled && !this.isMobile && !document.hidden &&
            document.readyState !== 'loading' && !document.querySelector('#body-wrap.type-gallery');
        const { enableFireworks, enableParticleTracker, fireworksOptions, particleTrackerOptions } = this.config;

        if (!active || !enableFireworks) {
            this.fireworksEffect?.destroy();
            this.fireworksEffect = null;
        } else if (!this.fireworksEffect && window.MouseFireworksEffect) {
            this.fireworksEffect = new window.MouseFireworksEffect(fireworksOptions);
        }

        if (!active || !enableParticleTracker) {
            this.particleTracker?.destroy();
            this.particleTracker = null;
        } else if (!this.particleTracker && window.MouseParticleTracker) {
            this.particleTracker = new window.MouseParticleTracker(particleTrackerOptions);
        }
    }

    toggleFireworks() {
        if (this.isMobile) return;
        this.config.enableFireworks = !this.config.enableFireworks;
        this.initEffects();
    }

    toggleParticleTracker() {
        if (this.isMobile) return;
        this.config.enableParticleTracker = !this.config.enableParticleTracker;
        this.initEffects();
    }

    toggleAllEffects() {
        if (this.isEnabled) this.disable();
        else this.enable();
    }

    enable() {
        if (this.isMobile) return;
        this.isEnabled = true;
        this.initEffects();
    }

    disable() {
        this.isEnabled = false;
        this.initEffects();
    }

    updateConfig(newConfig) {
        // 只有绘制参数发生变化时才需要重建对应实例。
        if (newConfig.fireworksOptions) {
            this.fireworksEffect?.destroy();
            this.fireworksEffect = null;
        }
        if (newConfig.particleTrackerOptions) {
            this.particleTracker?.destroy();
            this.particleTracker = null;
        }
        this.config = { ...this.config, ...newConfig };
        this.initEffects();
    }

    getStatus() {
        return {
            isEnabled: this.isEnabled,
            isMobile: this.isMobile,
            hasFireworks: !!this.fireworksEffect,
            hasParticleTracker: !!this.particleTracker,
            config: this.config
        };
    }
};

if (!window.mouseEffectsController) {
    window.mouseEffectsController = new window.MouseEffectsController();
}

window.toggleMouseEffects = () => window.mouseEffectsController.toggleAllEffects();
window.toggleFireworks = () => window.mouseEffectsController.toggleFireworks();
window.toggleParticleTracker = () => window.mouseEffectsController.toggleParticleTracker();
