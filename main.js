// 主程序入口
class MinecraftGame {
    constructor() {
        this.gameEngine = new GameEngine();
        this.worldGenerator = new WorldGenerator();
        this.playerController = new PlayerController();
        this.blockSystem = new BlockSystem();
        this.monsterSystem = new MonsterSystem();
        this.inventorySystem = new InventorySystem();
        this.uiManager = new UIManager();
        this.textureGenerator = new TextureGenerator();
        
        this.world = [];
        this.monsters = [];
        this.isInitialized = false;
        this.loadingProgress = 0;
    }
    
    async init() {
        try {
            // 更新加载状态
            this.updateLoadingProgress(10, "初始化游戏引擎...");
            
            // 初始化游戏引擎
            await this.gameEngine.init();
            
            this.updateLoadingProgress(20, "生成纹理...");
            
            // 预生成纹理
            await this.textureGenerator.preloadTextures();
            
            this.updateLoadingProgress(40, "生成世界...");
            
            // 生成世界
            this.world = await this.worldGenerator.generateWorld();
            
            this.updateLoadingProgress(60, "初始化玩家...");
            
            // 初始化玩家
            await this.playerController.init();
            
            this.updateLoadingProgress(80, "生成怪物...");
            
            // 生成怪物
            this.monsters = await this.monsterSystem.generateMonsters(this.world);
            
            this.updateLoadingProgress(90, "初始化UI...");
            
            // 初始化UI
            await this.uiManager.init(this.playerController, this.inventorySystem);
            
            // 设置事件监听器
            this.setupEventListeners();
            
            this.updateLoadingProgress(100, "加载完成！");
            
            // 隐藏加载屏幕
            setTimeout(() => {
                document.getElementById('loadingScreen').style.opacity = '0';
                setTimeout(() => {
                    document.getElementById('loadingScreen').style.display = 'none';
                    this.startGame();
                }, 1000);
            }, 500);
            
            this.isInitialized = true;
            
        } catch (error) {
            console.error("游戏初始化失败:", error);
            this.updateLoadingProgress(100, "加载失败，请刷新页面");
        }
    }
    
    updateLoadingProgress(percent, text) {
        this.loadingProgress = percent;
        const loadingBar = document.getElementById('loadingBar');
        const loadingText = document.getElementById('loadingText');
        
        if (loadingBar) loadingBar.style.width = percent + '%';
        if (loadingText) loadingText.textContent = text;
    }
    
    setupEventListeners() {
        // 游戏引擎事件
        this.gameEngine.on('resize', () => this.onWindowResize());
        this.gameEngine.on('mousemove', (event) => this.onMouseMove(event));
        this.gameEngine.on('click', (event) => this.onMouseClick(event));
        this.gameEngine.on('mousedown', (event) => this.onMouseDown(event));
        this.gameEngine.on('mouseup', (event) => this.onMouseUp(event));
        
        // 玩家控制器事件
        this.playerController.on('keydown', (key) => this.onKeyDown(key));
        this.playerController.on('keyup', (key) => this.onKeyUp(key));
        this.playerController.on('pointerlockchange', (isLocked) => this.onPointerLockChange(isLocked));
        
        // UI管理器事件
        this.uiManager.on('inventoryToggle', () => this.toggleInventory());
        this.uiManager.on('hotbarSelect', (slot) => this.selectHotbarSlot(slot));
        this.uiManager.on('crafting', (recipe) => this.craftItem(recipe));
        
        // 窗口大小调整
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    startGame() {
        if (!this.isInitialized) return;
        
        // 开始游戏循环
        this.gameLoop();
        
        // 显示控制提示
        setTimeout(() => {
            this.uiManager.showHint("点击画面开始游戏，使用鼠标控制视角");
        }, 1000);
    }
    
    gameLoop() {
        if (!this.isInitialized) return;
        
        requestAnimationFrame(() => this.gameLoop());
        
        // 更新玩家
        this.playerController.update();
        
        // 更新怪物
        this.monsterSystem.updateMonsters(this.monsters, this.playerController.player);
        
        // 选择目标（方块/怪物）
        this.selectTarget();
        
        // 渲染场景
        this.gameEngine.render();
    }
    
    onWindowResize() {
        this.gameEngine.onWindowResize();
        this.uiManager.onWindowResize();
    }
    
    onMouseMove(event) {
        if (!this.playerController.isMouseLocked || this.uiManager.inventoryOpen) return;
        
        this.playerController.handleMouseMove(event);
    }
    
    onMouseDown(event) {
        if (!this.playerController.isMouseLocked || this.uiManager.inventoryOpen) return;
        
        if (event.button === 0) { // 左键
            if (this.selectedMonster) {
                this.monsterSystem.attackMonster(this.selectedMonster);
            } else if (this.selectedBlock) {
                // 破坏方块
                const pos = this.selectedBlock.position;
                const blockType = this.selectedBlock.type;
                this.blockSystem.removeBlock(pos.x, pos.y, pos.z, this.world);
                
                // 添加到物品栏
                const drops = this.blockSystem.getBlockDrops(blockType);
                if (drops) {
                    this.inventorySystem.addToInventory(drops.type, drops.count);
                    this.uiManager.updateInventoryDisplay(this.inventorySystem);
                }
            }
        }
    }
    
    onMouseClick(event) {
        if (!this.playerController.isMouseLocked) {
            if (!this.uiManager.inventoryOpen) {
                this.gameEngine.requestPointerLock();
            }
        }
    }
    
    onMouseUp(event) {
        // 处理鼠标释放事件
    }
    
    onKeyDown(key) {
        if (key === 'e' || key === 'E') {
            this.toggleInventory();
        } else if (key === 'Escape') {
            if (this.uiManager.inventoryOpen) {
                this.closeInventory();
            } else if (this.playerController.isMouseLocked) {
                this.gameEngine.exitPointerLock();
            }
        } else if (key === 'f' || key === 'F') {
            this.toggleDayNight();
        } else if (key === 'r' || key === 'R') {
            this.resetWorld();
        } else if (key >= '1' && key <= '9') {
            const slotIndex = parseInt(key) - 1;
            this.selectHotbarSlot(slotIndex);
        }
    }
    
    onKeyUp(key) {
        // 处理按键释放
    }
    
    onPointerLockChange(isLocked) {
        this.playerController.isMouseLocked = isLocked;
        
        if (!isLocked && this.uiManager.inventoryOpen) {
            this.closeInventory();
        }
    }
    
    selectTarget() {
        if (!this.playerController.isMouseLocked || this.uiManager.inventoryOpen) return;
        
        const raycastResult = this.gameEngine.raycast(this.playerController.player);
        
        if (raycastResult.monster) {
            this.selectedMonster = raycastResult.monster;
            this.selectedBlock = null;
            this.uiManager.showBlockInfo(raycastResult.monster.userData.name);
        } else if (raycastResult.block) {
            this.selectedMonster = null;
            this.selectedBlock = raycastResult.block;
            this.uiManager.showBlockInfo(this.blockSystem.getBlockName(raycastResult.block.type));
        } else {
            this.selectedMonster = null;
            this.selectedBlock = null;
            this.uiManager.hideBlockInfo();
        }
    }
    
    toggleInventory() {
        if (this.uiManager.inventoryOpen) {
            this.closeInventory();
        } else {
            this.openInventory();
        }
    }
    
    openInventory() {
        this.uiManager.openInventory();
        this.playerController.isMouseLocked = false;
        this.gameEngine.exitPointerLock();
    }
    
    closeInventory() {
        this.uiManager.closeInventory();
    }
    
    selectHotbarSlot(slotIndex) {
        this.playerController.selectHotbarSlot(slotIndex);
        this.uiManager.selectHotbarSlot(slotIndex);
    }
    
    craftItem(recipe) {
        // 检查是否有足够的材料
        const canCraft = this.inventorySystem.canCraft(recipe);
        
        if (canCraft) {
            // 消耗材料
            this.inventorySystem.consumeCraftingMaterials(recipe);
            
            // 添加结果物品
            this.inventorySystem.addToInventory(recipe.result, recipe.count);
            
            // 更新UI
            this.uiManager.updateInventoryDisplay(this.inventorySystem);
            this.uiManager.updateCrafting();
        }
    }
    
    toggleDayNight() {
        this.gameEngine.toggleDayNight();
        this.uiManager.toggleNightOverlay(!this.gameEngine.isDay);
    }
    
    resetWorld() {
        // 重置世界
        this.world = this.worldGenerator.resetWorld();
        
        // 重置怪物
        this.monsters = this.monsterSystem.resetMonsters(this.world);
        
        // 重置玩家位置
        this.playerController.resetPosition();
        
        // 重置物品栏
        this.inventorySystem.resetInventory();
        this.uiManager.updateInventoryDisplay(this.inventorySystem);
        
        // 添加一些初始物品
        this.inventorySystem.addToInventory('wood', 10);
        this.inventorySystem.addToInventory('dirt', 5);
    }
}

// 启动游戏
window.addEventListener('load', async () => {
    const game = new MinecraftGame();
    window.minecraftGame = game; // 方便调试
    await game.init();
});