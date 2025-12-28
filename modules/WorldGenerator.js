// 世界生成器模块 - 负责地形生成
class WorldGenerator {
    constructor() {
        this.worldSize = 64;
        this.world = [];
        this.blockSystem = new BlockSystem();
    }
    
    async generateWorld() {
        return new Promise((resolve) => {
            this.world = [];
            
            // 生成地形
            for (let x = -this.worldSize; x < this.worldSize; x++) {
                for (let z = -this.worldSize; z < this.worldSize; z++) {
                    // 使用噪声函数生成高度
                    const height = this.getTerrainHeight(x, z);
                    
                    // 生成地层
                    this.generateColumn(x, z, height);
                    
                    // 随机生成树木
                    if (this.shouldGenerateTree(x, z, height)) {
                        this.generateTree(x, height, z);
                    }
                }
            }
            
            // 生成山洞
            this.generateCaves();
            
            resolve(this.world);
        });
    }
    
    getTerrainHeight(x, z) {
        // 使用多个噪声层生成更自然的地形
        const noise1 = Math.sin(x * 0.1) * Math.cos(z * 0.1) * 5;
        const noise2 = Math.sin(x * 0.05) * Math.cos(z * 0.05) * 8;
        const noise3 = Math.sin(x * 0.02) * Math.cos(z * 0.02) * 3;
        
        return Math.floor(noise1 + noise2 + noise3 + 10);
    }
    
    generateColumn(x, z, height) {
        for (let y = 0; y < height; y++) {
            let blockType;
            
            if (y === height - 1) {
                blockType = 'grass'; // 顶层草地
            } else if (y > height - 4) {
                blockType = 'dirt'; // 上层泥土
            } else if (y > height - 8) {
                blockType = 'stone'; // 中层石头
            } else {
                // 深层更多石头，偶尔有泥土
                blockType = Math.random() < 0.8 ? 'stone' : 'dirt';
            }
            
            this.blockSystem.addBlock(x, y, z, blockType, this.world);
        }
    }
    
    shouldGenerateTree(x, z, height) {
        // 只在草地上生成树木，并且概率较低
        return height > 4 && Math.random() < 0.03;
    }
    
    generateTree(x, groundY, z) {
        const treeHeight = Math.floor(Math.random() * 3) + 4;
        
        // 树干
        for (let y = 0; y < treeHeight; y++) {
            this.blockSystem.addBlock(x, groundY + y, z, 'wood', this.world);
        }
        
        // 树叶
        this.generateTreeLeaves(x, groundY + treeHeight - 2, z);
    }
    
    generateTreeLeaves(centerX, centerY, centerZ) {
        const leafRadius = 2;
        
        for (let dx = -leafRadius; dx <= leafRadius; dx++) {
            for (let dz = -leafRadius; dz <= leafRadius; dz++) {
                for (let dy = 0; dy <= 2; dy++) {
                    // 跳过树干位置和角落以形成更自然的树冠
                    if ((dx === 0 && dz === 0 && dy <= 2) || 
                        (Math.abs(dx) === leafRadius && Math.abs(dz) === leafRadius && dy > 0)) {
                        continue;
                    }
                    
                    // 确保树叶在树冠范围内
                    if (Math.abs(dx) + Math.abs(dz) + Math.abs(dy - 1) <= leafRadius + 1) {
                        this.blockSystem.addBlock(
                            centerX + dx, 
                            centerY + dy, 
                            centerZ + dz, 
                            'leaves', 
                            this.world
                        );
                    }
                }
            }
        }
    }
    
    generateCaves() {
        // 生成一些随机山洞
        for (let i = 0; i < 20; i++) {
            const caveX = Math.floor(Math.random() * this.worldSize * 2) - this.worldSize;
            const caveZ = Math.floor(Math.random() * this.worldSize * 2) - this.worldSize;
            const caveY = Math.floor(Math.random() * 10) + 5;
            const caveRadius = Math.floor(Math.random() * 3) + 2;
            
            this.generateCaveSphere(caveX, caveY, caveZ, caveRadius);
        }
    }
    
    generateCaveSphere(centerX, centerY, centerZ, radius) {
        for (let dx = -radius; dx <= radius; dx++) {
            for (let dy = -radius; dy <= radius; dy++) {
                for (let dz = -radius; dz <= radius; dz++) {
                    if (dx*dx + dy*dy + dz*dz <= radius*radius) {
                        this.blockSystem.removeBlock(centerX + dx, centerY + dy, centerZ + dz, this.world);
                    }
                }
            }
        }
    }
    
    resetWorld() {
        return this.generateWorld();
    }
    
    getWorld() {
        return this.world;
    }
}