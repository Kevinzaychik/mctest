// 怪物系统模块 - 负责怪物的生成和行为
class MonsterSystem {
    constructor() {
        this.monsterTypes = {
            zombie: { 
                name: "僵尸", 
                health: 5, 
                damage: 2, 
                speed: 0.03, 
                color: 0x2E8B57,
                scale: { x: 0.8, y: 1.8, z: 0.8 }
            },
            skeleton: { 
                name: "骷髅", 
                health: 4, 
                damage: 3, 
                speed: 0.04, 
                color: 0xF5F5F5,
                scale: { x: 0.7, y: 1.9, z: 0.7 }
            },
            creeper: { 
                name: "苦力怕", 
                health: 5, 
                damage: 5, 
                speed: 0.02, 
                color: 0x32CD32,
                scale: { x: 0.7, y: 1.7, z: 0.7 }
            }
        };
        
        this.monsters = [];
    }
    
    generateMonsters(world) {
        return new Promise((resolve) => {
            this.monsters = [];
            
            // 生成一些怪物
            for (let i = 0; i < 10; i++) {
                const monsterType = this.getRandomMonsterType();
                const position = this.findSpawnPosition(world);
                
                if (position) {
                    const monster = this.createMonster(position.x, position.y, position.z, monsterType);
                    this.monsters.push(monster);
                }
            }
            
            resolve(this.monsters);
        });
    }
    
    getRandomMonsterType() {
        const types = Object.keys(this.monsterTypes);
        return types[Math.floor(Math.random() * types.length)];
    }
    
    findSpawnPosition(world) {
        // 尝试多次找到合适的生成位置
        for (let attempt = 0; attempt < 10; attempt++) {
            const x = Math.floor(Math.random() * 128) - 64;
            const z = Math.floor(Math.random() * 128) - 64;
            
            // 找到地面的Y坐标
            for (let y = 20; y >= 0; y--) {
                const block = world.find(b => 
                    Math.floor(b.position.x) === Math.floor(x) && 
                    Math.floor(b.position.y) === Math.floor(y) && 
                    Math.floor(b.position.z) === Math.floor(z)
                );
                
                if (block) {
                    // 检查上方是否有空间生成怪物
                    const aboveBlock = world.find(b => 
                        Math.floor(b.position.x) === Math.floor(x) && 
                        Math.floor(b.position.y) === Math.floor(y + 1) && 
                        Math.floor(b.position.z) === Math.floor(z)
                    );
                    
                    if (!aboveBlock) {
                        return { x, y: y + 1, z };
                    }
                }
            }
        }
        
        return null;
    }
    
    createMonster(x, y, z, type) {
        const monsterData = this.monsterTypes[type];
        if (!monsterData) return null;
        
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        const material = new THREE.MeshLambertMaterial({ 
            color: monsterData.color
        });
        
        const monster = new THREE.Mesh(geometry, material);
        monster.position.set(x, y, z);
        monster.scale.set(monsterData.scale.x, monsterData.scale.y, monsterData.scale.z);
        monster.castShadow = true;
        monster.receiveShadow = true;
        monster.userData = { 
            type: type,
            health: monsterData.health,
            maxHealth: monsterData.health,
            damage: monsterData.damage,
            speed: monsterData.speed,
            name: monsterData.name
        };
        
        monster.classList = 'monster';
        
        return monster;
    }
    
    updateMonsters(monsters, player) {
        monsters.forEach(monster => {
            if (!monster.userData) return;
            
            // 怪物AI: 朝玩家移动
            const direction = new THREE.Vector3();
            direction.subVectors(player.position, monster.position).normalize();
            
            // 只在水平方向移动
            direction.y = 0;
            
            // 移动怪物
            monster.position.add(direction.multiplyScalar(monster.userData.speed));
            
            // 检查怪物是否碰到玩家
            const distance = monster.position.distanceTo(player.position);
            if (distance < 1.5) {
                // 怪物攻击玩家
                this.emit('monsterAttack', { monster, damage: monster.userData.damage });
            }
            
            // 简单浮动动画
            const time = Date.now() * 0.001;
            monster.position.y += Math.sin(time + monster.id) * 0.01;
        });
    }
    
    attackMonster(monster, damage = 2) {
        if (!monster.userData) return false;
        
        monster.userData.health -= damage;
        
        // 显示伤害数字
        this.showDamageIndicator(monster.position, damage);
        
        if (monster.userData.health <= 0) {
            // 怪物死亡
            const index = this.monsters.indexOf(monster);
            if (index !== -1) {
                this.monsters.splice(index, 1);
            }
            
            // 怪物掉落物
            this.emit('monsterDeath', { monster });
            
            return true; // 怪物死亡
        }
        
        return false; // 怪物还活着
    }
    
    showDamageIndicator(position, damage) {
        const indicator = document.createElement('div');
        indicator.className = 'damage-indicator';
        indicator.textContent = damage;
        indicator.style.left = '50%';
        indicator.style.top = '50%';
        document.getElementById('ui').appendChild(indicator);
        
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.remove();
            }
        }, 1000);
    }
    
    resetMonsters(world) {
        return this.generateMonsters(world);
    }
    
    on(event, callback) {
        if (!this.listeners) {
            this.listeners = {};
        }
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    }
    
    emit(event, data) {
        if (this.listeners && this.listeners[event]) {
            this.listeners[event].forEach(callback => callback(data));
        }
    }
}