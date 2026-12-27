// 普通内页共用同一张随机背景。首页与图库不加载此脚本。
class SmartBackground {
    constructor() {
        this.apis = [
            { name: 't.mwm.moe', url: 'https://t.mwm.moe/pc', weight: 25 },
            { name: 'seaya.link', url: 'https://api.seaya.link/web?type=file', weight: 5 },
            { name: 't.alcy.cc', url: 'https://t.alcy.cc/fj', weight: 20 },
            { name: 'loliapi.com', url: 'https://www.loliapi.com/acg/', weight: 10 },
            { name: 'imgapi.xl0408', url: 'https://imgapi.xl0408.top/index.php', weight: 8 },
            { name: '98qy.com', url: 'http://www.98qy.com/sjbz/api.php', weight: 22 },
            { name: 'dmoe.cc', url: 'https://www.dmoe.cc/random.php', weight: 5 }
        ];
        this.totalWeight = this.apis.reduce((sum, api) => sum + api.weight, 0);
        this.setRandomBackground();
    }

    selectWeightedRandomAPI() {
        let ticket = Math.random() * this.totalWeight;
        return this.apis.find(api => (ticket -= api.weight) < 0);
    }

    applyBackground(url) {
        const image = 'url("' + url + '")';
        document.documentElement.style.setProperty('--unified-bg-image', image);
        document.querySelectorAll('body, #web_bg, #page-header').forEach(element => {
            element.style.backgroundImage = image;
        });
    }

    setRandomBackground() {
        this.applyBackground(this.selectWeightedRandomAPI().url);
    }

    refreshBackground() {
        this.setRandomBackground();
    }

    getStats() {
        return {
            totalAPIs: this.apis.length,
            totalWeight: this.totalWeight,
            apis: this.apis.map(({ name, weight }) => ({
                name, weight, percentage: (weight / this.totalWeight * 100).toFixed(1) + '%'
            }))
        };
    }
}

// defer 保证 DOM 已解析，无需再次监听 DOMContentLoaded。
window.smartBackground = new SmartBackground();
window.refreshBackground = () => window.smartBackground.refreshBackground();
window.getBackgroundStats = () => window.smartBackground.getStats();
