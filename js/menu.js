// ========================================
// Andthen 咖啡屋 - 菜单页交互脚本
// 文件：js/menu.js
// ========================================

// DOM 元素
const categoryBtns = document.querySelectorAll('.category-btn');
const menuItems = document.querySelectorAll('.menu-item');
const searchInput = document.querySelector('.search-input');
const priceFilter = document.querySelector('.price-filter select');
const cartCountEl = document.querySelector('.cart-count');

// 购物车数据
let cart = [];

// ========================================
// 1. 分类筛选功能
// ========================================

// 为每个分类按钮添加点击事件
categoryBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        // 移除所有按钮的 active 类
        categoryBtns.forEach(b => b.classList.remove('active'));
        // 当前按钮添加 active 类
        this.classList.add('active');
        
        // 获取选中的分类
        const category = this.getAttribute('data-category');
        
        // 筛选菜单项
        filterMenuByCategory(category);
    });
});

// 按分类筛选菜单项
function filterMenuByCategory(category) {
    menuItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');
        
        if (category === 'all' || itemCategory === category) {
            item.classList.remove('hidden');
            // 添加淡入动画
            item.style.animation = 'none';
            item.offsetHeight; // 触发重绘
            item.style.animation = 'fadeIn 0.5s ease';
        } else {
            item.classList.add('hidden');
        }
    });
    
    // 检查是否有可见项
    checkEmptyState();
}

// ========================================
// 2. 搜索功能
// ========================================

if (searchInput) {
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase().trim();
        filterMenuBySearch(searchTerm);
    });
}

// 按搜索词筛选菜单项
function filterMenuBySearch(searchTerm) {
    const activeCategory = document.querySelector('.category-btn.active');
    const currentCategory = activeCategory ? activeCategory.getAttribute('data-category') : 'all';
    
    menuItems.forEach(item => {
        const name = item.querySelector('h3').textContent.toLowerCase();
        const description = item.querySelector('.description').textContent.toLowerCase();
        const itemCategory = item.getAttribute('data-category');
        
        // 同时满足分类和搜索条件
        const categoryMatch = currentCategory === 'all' || itemCategory === currentCategory;
        const searchMatch = name.includes(searchTerm) || description.includes(searchTerm);
        
        if (categoryMatch && searchMatch) {
            item.classList.remove('hidden');
        } else {
            item.classList.add('hidden');
        }
    });
    
    checkEmptyState();
}

// ========================================
// 3. 价格筛选功能
// ========================================

if (priceFilter) {
    priceFilter.addEventListener('change', function() {
        const priceRange = this.value;
        filterMenuByPrice(priceRange);
    });
}

// 按价格范围筛选菜单项
function filterMenuByPrice(priceRange) {
    const activeCategory = document.querySelector('.category-btn.active');
    const currentCategory = activeCategory ? activeCategory.getAttribute('data-category') : 'all';
    
    menuItems.forEach(item => {
        const priceText = item.querySelector('.price').textContent;
        const price = parseFloat(priceText.replace('¥', ''));
        const itemCategory = item.getAttribute('data-category');
        
        let priceMatch = true;
        
        switch (priceRange) {
            case '0-25':
                priceMatch = price <= 25;
                break;
            case '26-35':
                priceMatch = price >= 26 && price <= 35;
                break;
            case '36-50':
                priceMatch = price >= 36 && price <= 50;
                break;
            case '50+':
                priceMatch = price > 50;
                break;
            default:
                priceMatch = true;
        }
        
        const categoryMatch = currentCategory === 'all' || itemCategory === currentCategory;
        
        if (categoryMatch && priceMatch) {
            item.classList.remove('hidden');
        } else {
            item.classList.add('hidden');
        }
    });
    
    checkEmptyState();
}

// ========================================
// 4. 添加到购物车功能
// ========================================

// 为每个添加按钮添加点击事件
document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.stopPropagation(); // 防止触发卡片点击事件
        
        const menuItem = this.closest('.menu-item');
        const name = menuItem.querySelector('h3').textContent;
        const priceText = menuItem.querySelector('.price').textContent;
        const price = parseFloat(priceText.replace('¥', ''));
        
        // 添加到购物车
        addToCart(name, price);
        
        // 添加动画效果
        this.classList.add('added');
        setTimeout(() => {
            this.classList.remove('added');
        }, 500);
    });
});

// 添加商品到购物车
function addToCart(name, price) {
    // 检查是否已存在
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }
    
    // 更新购物车数量显示
    updateCartCount();
    
    // 显示提示
    showNotification(`✅ ${name} 已添加到购物车`);
    
    // 保存到 localStorage
    saveCartToLocalStorage();
}

// 更新购物车数量显示
function updateCartCount() {
    if (cartCountEl) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountEl.textContent = totalItems;
        
        // 添加动画
        cartCountEl.style.animation = 'none';
        cartCountEl.offsetHeight;
        cartCountEl.style.animation = 'bounce 0.5s ease';
    }
}

// ========================================
// 5. 空状态检查
// ========================================

function checkEmptyState() {
    const visibleItems = document.querySelectorAll('.menu-item:not(.hidden)');
    let emptyMsg = document.querySelector('.menu-empty');
    
    if (visibleItems.length === 0) {
        if (!emptyMsg) {
            emptyMsg = document.createElement('div');
            emptyMsg.className = 'menu-empty';
            emptyMsg.innerHTML = `
                <div class="icon">🔍</div>
                <p>没有找到符合条件的商品</p>
            `;
            document.querySelector('.menu-list').appendChild(emptyMsg);
        }
    } else {
        if (emptyMsg) {
            emptyMsg.remove();
        }
    }
}

// ========================================
// 6. 通知提示
// ========================================

function showNotification(message) {
    // 检查是否已存在通知
    let notification = document.querySelector('.notification');
    
    if (!notification) {
        notification = document.createElement('div');
        notification.className = 'notification';
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background-color: #7CB342;
            color: #fff;
            padding: 1rem 2rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 9999;
            animation: fadeIn 0.3s ease;
        `;
        document.body.appendChild(notification);
    }
    
    notification.textContent = message;
    notification.style.display = 'block';
    
    // 3 秒后自动消失
    setTimeout(() => {
        notification.style.animation = 'fadeIn 0.3s ease reverse';
        setTimeout(() => {
            notification.style.display = 'none';
        }, 300);
    }, 3000);
}

// ========================================
// 7. LocalStorage 数据持久化
// ========================================

// 保存购物车到 localStorage
function saveCartToLocalStorage() {
    localStorage.setItem('coffeeCart', JSON.stringify(cart));
}

// 从 localStorage 加载购物车
function loadCartFromLocalStorage() {
    const saved = localStorage.getItem('coffeeCart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartCount();
    }
}

// ========================================
// 8. 页面初始化
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    // 加载购物车数据
    loadCartFromLocalStorage();
    
    // 添加卡片点击事件（可选：点击卡片查看详情）
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            // 可在此添加查看详情逻辑
            console.log('点击商品:', this.querySelector('h3').textContent);
        });
    });
    
    // 初始化显示所有商品
    filterMenuByCategory('all');
});

// ========================================
// 9. 工具函数
// ========================================

// 清空购物车
function clearCart() {
    cart = [];
    updateCartCount();
    saveCartToLocalStorage();
    showNotification('🛒 购物车已清空');
}

// 获取购物车总金额
function getCartTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

// 导出购物车数据（用于订单页）
function getCartData() {
    return {
        items: cart,
        total: getCartTotal(),
        itemCount: cart.reduce((sum, item) => sum + item.quantity, 0)
    };
}

// 使函数全局可用（供其他页面调用）
window.menuFunctions = {
    addToCart,
    clearCart,
    getCartData,
    updateCartCount
};