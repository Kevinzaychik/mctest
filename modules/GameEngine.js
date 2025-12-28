// 游戏引擎模块 - 负责Three.js初始化、渲染和基础功能
class GameEngine {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.isDay = true;
        this.listeners = {};
    }
    
    async init() {
        return new Promise((resolve) => {
            // 创建场景
            this.scene = new THREE.Scene();
            this.scene.fog = new THREE.Fog(0x87CEEB, 10, 200);
            
            // 创建相机
            this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
            
            // 创建渲染器
            this.renderer = new THREE.WebGLRenderer({ antialias: true });
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.renderer.setPixelRatio(window.devicePixelRatio);
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            document.getElementById('gameContainer').appendChild(this.renderer.domElement);
            
            // 添加光源
            this.setupLights();
            
            // 添加天空盒
            this.setupSkybox();
            
            resolve();
        });
    }
    
    setupLights() {
        // 环境光
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(this.ambientLight);
        
        // 平行光（太阳）
        this.directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        this.directionalLight.position.set(50, 100, 50);
        this.directionalLight.castShadow = true;
        this.directionalLight.shadow.camera.left = -100;
        this.directionalLight.shadow.camera.right = 100;
        this.directionalLight.shadow.camera.top = 100;
        this.directionalLight.shadow.camera.bottom = -100;
        this.directionalLight.shadow.mapSize.width = 2048;
        this.directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(this.directionalLight);
    }
    
    setupSkybox() {
        const skyGeometry = new THREE.BoxGeometry(1000, 1000, 1000);
        const skyMaterial = new THREE.MeshBasicMaterial({
            color: 0x87CEEB,
            side: THREE.BackSide
        });
        this.skybox = new THREE.Mesh(skyGeometry, skyMaterial);
        this.scene.add(this.skybox);
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    render() {
        this.renderer.render(this.scene, this.camera);
    }
    
    raycast(player) {
        // 更新射线
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        // 返回射线检测结果
        return {
            mouse: this.mouse,
            raycaster: this.raycaster
        };
    }
    
    updateMousePosition(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }
    
    requestPointerLock() {
        this.renderer.domElement.requestPointerLock();
    }
    
    exitPointerLock() {
        document.exitPointerLock();
    }
    
    toggleDayNight() {
        this.isDay = !this.isDay;
        
        // 更新环境光
        this.ambientLight.intensity = this.isDay ? 0.6 : 0.3;
        this.directionalLight.intensity = this.isDay ? 0.8 : 0.4;
        
        // 更新天空盒颜色
        this.skybox.material.color.setHex(this.isDay ? 0x87CEEB : 0x0c0c1a);
    }
    
    addToScene(object) {
        this.scene.add(object);
    }
    
    removeFromScene(object) {
        this.scene.remove(object);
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