// UI管理器模块 - 负责所有UI元素的创建和更新
class UIManager {
    constructor() {
        this.inventoryOpen = false;
        this.listeners = {};
    }
    
    async init(playerController, inventorySystem) {
        return new Promise((resolve) => {
            // 初始化UI元素
            this.initHealthDisplay();
            this.initHotbar();
            this.initInventory();
            this.initCrafting();
            
            // 设置移动设备控制
            this.initMobileControls();
            
            resolve();
        });
    }
    
    initHealthDisplay() {
        const healthContainer = document.getElementById('health');
        healthContainer.innerHTML = '';
        
        for (let i = 0; i < 10; i++) {
            const heart = document.createElement('div');
            heart.className = 'heart';
            healthContainer.appendChild(heart);
        }
    }
    
    initHotbar() {
        const hotbar = document.getElementById('hotbar');
        hotbar.innerHTML = '';
        
        for (let i = 0; i < 9; i++) {
            const slot = document.createElement('div');
            slot.className = 'hotbar-slot';
            slot.dataset.slot = i;
            
            const blockIcon = document.createElement('div');
            blockIcon.className = 'block-icon';
            
            const count = document.createElement('div');
            count.className = 'count';
            
            slot.appendChild(blockIcon);
            slot.appendChild(count);
            hotbar.appendChild(slot);
            
            // 点击快捷栏选择
            slot.addEventListener('click', (e) => {
                e.stopPropagation();
                this.emit('hotbarSelect', i);
            });
        }
        
        // 默认选择第一个槽位
        this.selectHotbarSlot(0);
    }
    
    initInventory() {
        const inventory = document.getElementById('inventory');
        inventory.innerHTML = '<div id="inventory-title">物品栏</div>';
        
        // 创建36个物品栏槽位
        for (let i = 0; i < 36; i++) {
            const slot = document.createElement('div');
            slot.className = 'inventory-slot';
            slot.dataset.slot = i;
            
            const blockIcon = document.createElement('div');
            blockIcon.className = 'block-icon';
            
            const count = document.createElement('div');
            count.className = 'count';
            
            slot.appendChild(blockIcon);
            slot.appendChild(count);
            inventory.appendChild(slot);
        }
    }
    
    initCrafting() {
        // 初始化合成槽位点击事件
        for (let i = 0; i < 4; i++) {
            const slot = document.getElementById(`craft-slot-${i}`);
            slot.addEventListener('click', (e) => {
                e.stopPropagation();
                this.emit('craftingSlotClick', i);
            });
        }
        
        // 初始化合成结果点击事件
        const resultSlot = document.getElementById('craft-result');
        resultSlot.addEventListener('click', (e) => {
            e.stopPropagation();
            this.emit('craftingResultClick');
        });
    }
    
    initMobileControls() {
        // 初始化移动设备控制
        // ...（移动设备控制代码）
    }
    
    updateHealthDisplay(health, maxHealth) {
        const hearts = document.querySelectorAll('.heart');
        hearts.forEach((heart, index) => {
            if (index < health) {
                heart.classList.remove('empty');
            } else {
                heart.classList.add('empty');
            }
        });
    }
    
    updateHotbarDisplay(inventorySystem) {
        const hotbar = inventorySystem.hotbar;
        
        for (let i = 0; i < hotbar.length; i++) {
            const slot = document.querySelector(`.hotbar-slot[data-slot="${i}"]`);
            if (!slot) continue;
            
            const blockIcon = slot.querySelector('.block-icon');
            const countElement = slot.querySelector('.count');
            
            const item = hotbar[i];
            if (item) {
                const texture = TextureGenerator.getTexture(item.type);
                blockIcon.style.backgroundImage = `url(${texture.image.src})`;
                blockIcon.style.display = 'block';
                countElement.textContent = item.count > 1 ? item.count : '';
            } else {
                blockIcon.style.backgroundImage = '';
                blockIcon.style.display = 'none';
                countElement.textContent = '';
            }
        }
    }
    
    updateInventoryDisplay(inventorySystem) {
        const inventoryArray = inventorySystem.getInventoryArray();
        
        // 更新所有物品栏槽位
        const slots = document.querySelectorAll('.inventory-slot');
        slots.forEach((slot, index) => {
            const blockIcon = slot.querySelector('.block-icon');
            const countElement = slot.querySelector('.count');
            
            if (index < inventoryArray.length) {
                const item = inventoryArray[index];
                const texture = TextureGenerator.getTexture(item.type);
                blockIcon.style.backgroundImage = `url(${texture.image.src})`;
                blockIcon.style.display = 'block';
                countElement.textContent = item.count > 1 ? item.count : '';
            } else {
                blockIcon.style.backgroundImage = '';
                blockIcon.style.display = 'none';
                countElement.textContent = '';
            }
        });
        
        // 更新快捷栏
        this.updateHotbarDisplay(inventorySystem);
    }
    
    updateCrafting(inventorySystem) {
        const recipe = inventorySystem.checkCraftingRecipe();
        const resultSlot = document.getElementById('craft-result');
        
        if (recipe) {
            const texture = TextureGenerator.getTexture(recipe.result);
            resultSlot.innerHTML = `
                <div class="block-icon" style="background-image: url(${texture.image.src})"></div>
                <div class="count">${recipe.count > 1 ? recipe.count : ''}</div>
            `;
            resultSlot.dataset.recipe = JSON.stringify(recipe);
        } else {
            resultSlot.innerHTML = '';
            resultSlot.dataset.recipe = '';
        }
    }
    
    selectHotbarSlot(slotIndex) {
        document.querySelectorAll('.hotbar-slot').forEach(slot => {
            slot.classList.remove('selected');
        });
        
        const selectedSlot = document.querySelector(`.hotbar-slot[data-slot="${slotIndex}"]`);
        if (selectedSlot) {
            selectedSlot.classList.add('selected');
        }
    }
    
    openInventory() {
        this.inventoryOpen = true;
        document.getElementById('inventory').style.display = 'grid';
        document.getElementById('crafting').style.display = 'block';
    }
    
    closeInventory() {
        this.inventoryOpen = false;
        document.getElementById('inventory').style.display = 'none';
        document.getElementById('crafting').style.display = 'none';
    }
    
    showBlockInfo(blockName) {
        const blockInfo = document.getElementById('blockInfo');
        const blockNameElement = document.getElementById('blockName');
        
        blockNameElement.textContent = blockName;
        blockInfo.style.display = 'block';
    }
    
    hideBlockInfo() {
        document.getElementById('blockInfo').style.display = 'none';
    }
    
    showHint(message) {
        // 创建提示元素
        const hint = document.createElement('div');
        hint.id = 'hint';
        hint.textContent = message;
        hint.style.cssText = `
            position: absolute;
            top: 15px;
            right: 15px;
            background-color: rgba(0, 0, 0, 0.7);
            padding: 10px 15px;
            border-radius: 10px;
            max-width: 250px;
            z-index: 100;
            backdrop-filter: blur(5px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            animation: pulse 2s infinite;
        `;
        
        document.getElementById('ui').appendChild(hint);
        
        // 3秒后自动消失
        setTimeout(() => {
            if (hint.parentNode) {
                hint.remove();
            }
        }, 3000);
    }
    
    toggleNightOverlay(show) {
        document.getElementById('nightOverlay').style.display = show ? 'block' : 'none';
    }
    
    onWindowResize() {
        // 响应窗口大小变化
        if (window.innerWidth <= 768) {
            document.getElementById('mobileControls').style.display = 'flex';
        } else {
            document.getElementById('mobileControls').style.display = 'none';
        }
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