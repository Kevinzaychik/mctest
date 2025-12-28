// 玩家控制器模块 - 负责玩家移动、视角控制
class PlayerController {
    constructor() {
        this.player = {
            position: new THREE.Vector3(0, 20, 0),
            velocity: new THREE.Vector3(0, 0, 0),
            direction: new THREE.Vector3(0, 0, 0),
            yaw: 0,
            pitch: 0,
            onGround: false,
            height: 1.8,
            speed: 0.2,
            jumpForce: 0.4,
            gravity: 0.03,
            selectedSlot: 0
        };
        
        this.isMouseLocked = false;
        this.keys = {};
        this.listeners = {};
    }
    
    async init() {
        return new Promise((resolve) => {
            // 设置初始玩家方向
            this.player.direction.set(0, 0, -1);
            
            // 设置事件监听
            this.setupEventListeners();
            
            resolve();
        });
    }
    
    setupEventListeners() {
        // 键盘事件
        document.addEventListener('keydown', (event) => {
            this.keys[event.key] = true;
            this.emit('keydown', event.key);
            
            // 空格键阻止默认行为
            if (event.key === ' ') {
                event.preventDefault();
            }
        });
        
        document.addEventListener('keyup', (event) => {
            this.keys[event.key] = false;
            this.emit('keyup', event.key);
        });
        
        // 鼠标锁定事件
        document.addEventListener('pointerlockchange', () => {
            this.isMouseLocked = document.pointerLockElement === document.getElementById('gameContainer');
            this.emit('pointerlockchange', this.isMouseLocked);
        });
    }
    
    handleMouseMove(event) {
        // 更新玩家视角
        this.player.yaw -= event.movementX * 0.002;
        this.player.pitch -= event.movementY * 0.002;
        
        // 限制俯仰角度
        this.player.pitch = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.player.pitch));
        
        // 更新摄像机方向
        this.player.direction.x = Math.cos(this.player.yaw) * Math.cos(this.player.pitch);
        this.player.direction.y = Math.sin(this.player.pitch);
        this.player.direction.z = Math.sin(this.player.yaw) * Math.cos(this.player.pitch);
        this.player.direction.normalize();
    }
    
    update() {
        // 移动方向
        const moveDirection = new THREE.Vector3(0, 0, 0);
        
        if (this.keys['w'] || this.keys['W']) moveDirection.z -= 1;
        if (this.keys['s'] || this.keys['S']) moveDirection.z += 1;
        if (this.keys['a'] || this.keys['A']) moveDirection.x -= 1;
        if (this.keys['d'] || this.keys['D']) moveDirection.x += 1;
        
        // 如果移动方向不为零，则根据视角旋转移动方向
        if (moveDirection.length() > 0) {
            moveDirection.normalize();
            
            // 根据玩家偏航角旋转移动方向
            const angle = this.player.yaw;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            
            const rotatedX = moveDirection.x * cos - moveDirection.z * sin;
            const rotatedZ = moveDirection.x * sin + moveDirection.z * cos;
            
            moveDirection.x = rotatedX;
            moveDirection.z = rotatedZ;
            
            // 应用移动速度
            let speed = this.player.speed;
            if (this.keys['Shift']) speed *= 0.3; // 潜行
            
            this.player.velocity.x = moveDirection.x * speed;
            this.player.velocity.z = moveDirection.z * speed;
        } else {
            // 减速
            this.player.velocity.x *= 0.8;
            this.player.velocity.z *= 0.8;
        }
        
        // 跳跃
        if ((this.keys[' '] || this.keys['Spacebar']) && this.player.onGround) {
            this.player.velocity.y = this.player.jumpForce;
            this.player.onGround = false;
        }
        
        // 重力
        this.player.velocity.y -= this.player.gravity;
        
        // 应用速度
        this.player.position.add(this.player.velocity);
        
        // 简单碰撞检测（在实际游戏中，这里应该有更复杂的碰撞检测）
        this.player.onGround = this.player.position.y <= 0;
        if (this.player.onGround) {
            this.player.position.y = 0;
            this.player.velocity.y = 0;
        }
    }
    
    selectHotbarSlot(slotIndex) {
        this.player.selectedSlot = slotIndex;
    }
    
    resetPosition() {
        this.player.position.set(0, 20, 0);
        this.player.velocity.set(0, 0, 0);
        this.player.onGround = false;
    }
    
    getCameraPosition() {
        return this.player.position.clone();
    }
    
    getCameraDirection() {
        return this.player.direction.clone();
    }
    
    getCameraLookAt() {
        return this.player.position.clone().add(this.player.direction);
    }
    
    on(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    }
    
    emit(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(callback => callback(data));
        }
    }
}