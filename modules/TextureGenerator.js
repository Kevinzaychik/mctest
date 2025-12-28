// 纹理生成器模块 - 负责动态生成方块纹理
class TextureGenerator {
    static textures = new Map();
    
    static preloadTextures() {
        return new Promise((resolve) => {
            // 预生成所有方块纹理
            const blockTypes = ['grass', 'dirt', 'stone', 'wood', 'leaves', 'cobblestone', 'planks', 'glass', 'craft_table'];
            
            let loaded = 0;
            const total = blockTypes.length;
            
            const onTextureLoaded = () => {
                loaded++;
                if (loaded >= total) {
                    resolve();
                }
            };
            
            blockTypes.forEach(type => {
                this.getTexture(type);
                onTextureLoaded();
            });
        });
    }
    
    static getTexture(type) {
        if (this.textures.has(type)) {
            return this.textures.get(type);
        }
        
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        
        // 根据方块类型生成纹理
        switch(type) {
            case 'grass':
                this.generateGrassTexture(ctx);
                break;
            case 'dirt':
                this.generateDirtTexture(ctx);
                break;
            case 'stone':
                this.generateStoneTexture(ctx);
                break;
            case 'wood':
                this.generateWoodTexture(ctx);
                break;
            case 'leaves':
                this.generateLeavesTexture(ctx);
                break;
            case 'cobblestone':
                this.generateCobblestoneTexture(ctx);
                break;
            case 'planks':
                this.generatePlanksTexture(ctx);
                break;
            case 'craft_table':
                this.generateCraftTableTexture(ctx);
                break;
            case 'glass':
                this.generateGlassTexture(ctx);
                break;
            default:
                this.generateDefaultTexture(ctx);
        }
        
        const texture = new THREE.Texture(canvas);
        texture.needsUpdate = true;
        texture.magFilter = THREE.NearestFilter;
        texture.minFilter = THREE.NearestFilter;
        
        this.textures.set(type, texture);
        return texture;
    }
    
    static generateGrassTexture(ctx) {
        // 草地基础色
        ctx.fillStyle = '#7CFC00';
        ctx.fillRect(0, 0, 64, 64);
        
        // 草地细节
        ctx.fillStyle = '#5DAF34';
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * 64;
            const y = Math.random() * 64;
            ctx.fillRect(x, y, 2, 2);
        }
    }
    
    static generateDirtTexture(ctx) {
        // 泥土基础色
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(0, 0, 64, 64);
        
        // 泥土颗粒
        ctx.fillStyle = '#654321';
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * 64;
            const y = Math.random() * 64;
            const size = Math.random() * 3 + 1;
            ctx.fillRect(x, y, size, size);
        }
    }
    
    static generateStoneTexture(ctx) {
        // 石头基础色
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, 64, 64);
        
        // 石头纹理
        ctx.fillStyle = '#A9A9A9';
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * 64;
            const y = Math.random() * 64;
            const size = Math.random() * 4 + 2;
            ctx.fillRect(x, y, size, size);
        }
    }
    
    static generateWoodTexture(ctx) {
        // 木头基础色
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(0, 0, 64, 64);
        
        // 木纹
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        for (let i = 0; i < 10; i++) {
            const x = 32;
            const y = 32;
            const radius = i * 3;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
    
    static generateLeavesTexture(ctx) {
        // 树叶基础色
        ctx.fillStyle = '#32CD32';
        ctx.fillRect(0, 0, 64, 64);
        
        // 树叶细节
        ctx.fillStyle = '#228B22';
        for (let i = 0; i < 40; i++) {
            const x = Math.random() * 64;
            const y = Math.random() * 64;
            const radius = Math.random() * 3 + 1;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    static generateCobblestoneTexture(ctx) {
        // 圆石基础色
        ctx.fillStyle = '#696969';
        ctx.fillRect(0, 0, 64, 64);
        
        // 圆石纹理
        ctx.fillStyle = '#808080';
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * 64;
            const y = Math.random() * 64;
            const size = Math.random() * 5 + 3;
            ctx.fillRect(x, y, size, size);
        }
    }
    
    static generatePlanksTexture(ctx) {
        // 木板基础色
        ctx.fillStyle = '#DEB887';
        ctx.fillRect(0, 0, 64, 64);
        
        // 木纹条纹
        ctx.strokeStyle = '#A0522D';
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
            const y = i * 16;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(64, y);
            ctx.stroke();
        }
    }
    
    static generateCraftTableTexture(ctx) {
        // 工作台基础色
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(0, 0, 64, 64);
        
        // 工作台方格
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(10, 10, 20, 20);
        ctx.fillRect(34, 10, 20, 20);
        ctx.fillRect(10, 34, 20, 20);
        ctx.fillRect(34, 34, 20, 20);
    }
    
    static generateGlassTexture(ctx) {
        // 玻璃基础色（半透明）
        ctx.fillStyle = 'rgba(173, 216, 230, 0.7)';
        ctx.fillRect(0, 0, 64, 64);
        
        // 玻璃反光
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(10, 10, 20, 20);
        ctx.fillRect(34, 34, 20, 20);
    }
    
    static generateDefaultTexture(ctx) {
        // 默认纹理（棋盘格）
        const size = 8;
        for (let x = 0; x < 64; x += size) {
            for (let y = 0; y < 64; y += size) {
                ctx.fillStyle = (x + y) % (size * 2) === 0 ? '#888' : '#AAA';
                ctx.fillRect(x, y, size, size);
            }
        }
    }
}