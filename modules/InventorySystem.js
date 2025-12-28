// 物品栏系统模块 - 负责物品栏管理和合成系统
class InventorySystem {
    constructor() {
        this.inventory = {};
        this.hotbar = Array(9).fill(null);
        this.selectedSlot = 0;
        
        this.recipes = [
            { pattern: ['wood', 'wood', 'wood', 'wood'], result: 'planks', count: 4 },
            { pattern: ['planks', 'planks', 'planks', 'planks'], result: 'craft_table', count: 1 },
            { pattern: ['stone', 'stone', 'stone', 'stone'], result: 'cobblestone', count: 4 }
        ];
        
        this.craftingSlots = Array(4).fill(null);
    }
    
    addToInventory(type, count = 1) {
        if (!this.inventory[type]) {
            this.inventory[type] = 0;
        }
        
        this.inventory[type] += count;
        
        // 尝试添加到快捷栏
        this.updateHotbar();
        
        return true;
    }
    
    removeFromInventory(type, count = 1) {
        if (!this.inventory[type] || this.inventory[type] < count) {
            return false;
        }
        
        this.inventory[type] -= count;
        if (this.inventory[type] <= 0) {
            delete this.inventory[type];
        }
        
        // 更新快捷栏
        this.updateHotbar();
        
        return true;
    }
    
    updateHotbar() {
        // 确保快捷栏中有物品
        const inventoryArray = Object.entries(this.inventory);
        
        for (let i = 0; i < this.hotbar.length; i++) {
            if (!this.hotbar[i] && inventoryArray.length > 0) {
                const [type, count] = inventoryArray[0];
                this.hotbar[i] = { type, count: Math.min(count, 64) };
            } else if (this.hotbar[i]) {
                // 更新快捷栏物品数量
                const item = this.hotbar[i];
                if (this.inventory[item.type]) {
                    item.count = Math.min(this.inventory[item.type], 64);
                } else {
                    this.hotbar[i] = null;
                }
            }
        }
    }
    
    getSelectedItem() {
        return this.hotbar[this.selectedSlot];
    }
    
    selectSlot(slotIndex) {
        if (slotIndex >= 0 && slotIndex < this.hotbar.length) {
            this.selectedSlot = slotIndex;
        }
    }
    
    getInventoryArray() {
        return Object.entries(this.inventory).map(([type, count]) => ({ type, count }));
    }
    
    getItemCount(type) {
        return this.inventory[type] || 0;
    }
    
    canCraft(recipe) {
        // 检查是否有足够的材料
        const materialCounts = {};
        
        recipe.pattern.forEach(material => {
            if (material) {
                materialCounts[material] = (materialCounts[material] || 0) + 1;
            }
        });
        
        for (const [material, required] of Object.entries(materialCounts)) {
            if (this.getItemCount(material) < required) {
                return false;
            }
        }
        
        return true;
    }
    
    consumeCraftingMaterials(recipe) {
        // 消耗合成材料
        const materialCounts = {};
        
        recipe.pattern.forEach(material => {
            if (material) {
                materialCounts[material] = (materialCounts[material] || 0) + 1;
            }
        });
        
        for (const [material, required] of Object.entries(materialCounts)) {
            this.removeFromInventory(material, required);
        }
    }
    
    setCraftingSlot(slotIndex, itemType) {
        if (slotIndex >= 0 && slotIndex < this.craftingSlots.length) {
            this.craftingSlots[slotIndex] = itemType;
            
            // 检查是否有匹配的配方
            return this.checkCraftingRecipe();
        }
        return null;
    }
    
    clearCraftingSlot(slotIndex) {
        if (slotIndex >= 0 && slotIndex < this.craftingSlots.length) {
            const itemType = this.craftingSlots[slotIndex];
            this.craftingSlots[slotIndex] = null;
            return itemType;
        }
        return null;
    }
    
    clearCraftingSlots() {
        this.craftingSlots = Array(4).fill(null);
    }
    
    checkCraftingRecipe() {
        // 检查当前合成槽位是否匹配任何配方
        for (const recipe of this.recipes) {
            let match = true;
            for (let i = 0; i < 4; i++) {
                if (recipe.pattern[i] !== this.craftingSlots[i]) {
                    match = false;
                    break;
                }
            }
            
            if (match) {
                return recipe;
            }
        }
        
        return null;
    }
    
    resetInventory() {
        this.inventory = {};
        this.hotbar = Array(9).fill(null);
        this.selectedSlot = 0;
        this.clearCraftingSlots();
    }
}