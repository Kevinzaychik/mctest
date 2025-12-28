// 方块系统模块 - 负责方块的定义、创建和管理
class BlockSystem {
    constructor() {
        this.blockTypes = {
            grass: { 
                name: "草地", 
                color: 0x7CFC00, 
                texture: 'grass', 
                drops: { type: 'dirt', count: 1 },
                hardness: 1 
            },
            dirt: { 
                name: "泥土", 
                color: 0x8B4513, 
                texture: 'dirt', 
                drops: { type: 'dirt', count: 1 },
                hardness: 1 
            },
            stone: { 
                name: "石头", 
                color: 0x808080, 
                texture: 'stone', 
                drops: { type: 'cobblestone', count: 1 },
                hardness: 3 
            },
            wood: { 
                name: "木头", 
                color: 0x8B4513, 
                texture: 'wood', 
                drops: { type: 'wood', count: 1 },
                hardness: 2 
            },
            leaves: { 
                name: "树叶", 
                color: 0x32CD32, 
                texture: 'leaves', 
                drops: null,
                hardness: 0.5 
            },
            cobblestone: { 
                name: "圆石", 
                color: 0x696969, 
                texture: 'cobblestone', 
                drops: { type: 'cobblestone', count: 1 },
                hardness: 2 
            },
            planks: { 
                name: "木板", 
                color: 0xDEB887, 
                texture: 'planks', 
                drops: { type: 'planks', count: 1 },
                hardness: 1.5 
            },
            glass: { 
                name: "玻璃", 
                color: 0xADD8E6, 
                texture: 'glass', 
                drops: null,
                hardness: 1,
                transparent: true 
            },
            craft_table: { 
                name: "工作台", 
                color: 0x8B4513, 
                texture: 'craft_table', 
                drops: { type: 'craft_table', count: 1 },
                hardness: 2 
            }
        };
        
        this.blockCache = new Map(); // 缓存已创建的方块网格
    }
    
    addBlock(x, y, z, type, world) {
        // 检查是否已存在方块
        const existingBlock = this.getBlockAt(x, y, z, world);
        if (existingBlock) return null;
        
        // 获取方块类型数据
        const blockType = this.blockTypes[type];
        if (!blockType) {
            console.warn(`未知方块类型: ${type}`);
            return null;
        }
        
        // 检查是否有缓存的网格
        const cacheKey = `${type}`;
        let geometry, material, mesh;
        
        if (this.blockCache.has(cacheKey)) {
            mesh = this.blockCache.get(cacheKey).clone();
        } else {
            // 创建立方体几何体
            geometry = new THREE.BoxGeometry(1, 1, 1);
            
            // 创建材质
            const texture = TextureGenerator.getTexture(type);
            material = new THREE.MeshLambertMaterial({ 
                map: texture,
                transparent: blockType.transparent || false,
                opacity: blockType.transparent ? 0.7 : 1.0
            });
            
            mesh = new THREE.Mesh(geometry, material);
            this.blockCache.set(cacheKey, mesh);
        }
        
        // 设置位置和属性
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { 
            type: type,
            hardness: blockType.hardness
        };
        
        // 添加到世界
        world.push({
            mesh: mesh,
            position: { x, y, z },
            type: type
        });
        
        return mesh;
    }
    
    removeBlock(x, y, z, world) {
        const index = world.findIndex(block => 
            Math.floor(block.position.x) === Math.floor(x) && 
            Math.floor(block.position.y) === Math.floor(y) && 
            Math.floor(block.position.z) === Math.floor(z)
        );
        
        if (index !== -1) {
            const block = world[index];
            world.splice(index, 1);
            return block;
        }
        
        return null;
    }
    
    getBlockAt(x, y, z, world) {
        return world.find(block => 
            Math.floor(block.position.x) === Math.floor(x) && 
            Math.floor(block.position.y) === Math.floor(y) && 
            Math.floor(block.position.z) === Math.floor(z)
        );
    }
    
    getBlockDrops(type) {
        const blockType = this.blockTypes[type];
        return blockType ? blockType.drops : null;
    }
    
    getBlockName(type) {
        const blockType = this.blockTypes[type];
        return blockType ? blockType.name : "未知";
    }
    
    getAllBlockTypes() {
        return Object.keys(this.blockTypes);
    }
    
    getBlockData(type) {
        return this.blockTypes[type];
    }
}