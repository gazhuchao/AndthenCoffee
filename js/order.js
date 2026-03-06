// ========================================
// Andthen 咖啡屋 - 订单页交互脚本
// 文件：js/order.js
// ========================================

// 订单数据存储（实际项目中应使用后端 API）
let orderHistory = [
    {
        id: 'ORD20260301001',
        date: '2026-03-01',
        items: '拿铁 x2',
        amount: '¥56',
        status: 'completed'
    },
    {
        id: 'ORD20260302001',
        date: '2026-03-02',
        items: '卡布奇诺 x1',
        amount: '¥30',
        status: 'pending'
    }
];

// DOM 元素
const orderForm = document.getElementById('orderForm');
const orderHistoryBody = document.getElementById('orderHistoryBody');
const productSelect = document.getElementById('product');
const quantityInput = document.getElementById('quantity');
const phoneInput = document.getElementById('phone');
const noteInput = document.getElementById('note');
const pickupRadios = document.getElementsByName('pickup');

// 初始化：加载订单历史
document.addEventListener('DOMContentLoaded', function() {
    renderOrderHistory();
});

// 表单提交事件
orderForm.addEventListener('submit', function(event) {
    event.preventDefault(); // 阻止默认提交
    
    // 获取表单数据
    const product = productSelect.value;
    const productName = productSelect.options[productSelect.selectedIndex].text;
    const quantity = quantityInput.value;
    const phone = phoneInput.value;
    const note = noteInput.value;
    
    // 获取取餐方式
    let pickupMethod = '店内取餐';
    for (let radio of pickupRadios) {
        if (radio.checked) {
            pickupMethod = radio.value === 'store' ? '店内取餐' : '外卖配送';
            break;
        }
    }
    
    // 获取规格选项
    const sizeLarge = document.querySelector('input[name="size"]:checked');
    const sugarLess = document.querySelector('input[name="sugar"]:checked');
    const iceNo = document.querySelector('input[name="ice"]:checked');
    
    const specs = [];
    if (sizeLarge) specs.push('大杯');
    if (sugarLess) specs.push('少糖');
    if (iceNo) specs.push('去冰');
    
    // 计算金额（简化版）
    const basePrice = parseFloat(productName.split('¥')[1]) || 25;
    const sizePrice = sizeLarge ? 5 : 0;
    const total = (basePrice + sizePrice) * quantity;
    
    // 生成订单号
    const orderId = generateOrderId();
    const orderDate = new Date().toISOString().split('T')[0];
    
    // 创建新订单对象
    const newOrder = {
        id: orderId,
        date: orderDate,
        items: `${productName.split(' - ')[0]} x${quantity}`,
        amount: `¥${total}`,
        status: 'pending',
        details: {
            phone: phone,
            note: note,
            pickup: pickupMethod,
            specs: specs
        }
    };
    
    // 添加到订单历史
    orderHistory.unshift(newOrder); // 添加到数组开头
    
    // 重新渲染订单历史表格
    renderOrderHistory();
    
    // 显示成功提示
    alert(`✅ 订单已提交！\n\n订单号：${orderId}\n金额：${newOrder.amount}\n\n请稍后查看订单历史`);
    
    // 重置表单
    orderForm.reset();
    
    // 可选：保存到 localStorage
    saveToLocalStorage();
});

// 渲染订单历史表格
function renderOrderHistory() {
    if (!orderHistoryBody) return;
    
    orderHistoryBody.innerHTML = ''; // 清空现有内容
    
    orderHistory.forEach(order => {
        const row = document.createElement('tr');
        
        // 状态文本映射
        const statusText = {
            'completed': '已完成',
            'pending': '处理中',
            'cancelled': '已取消'
        };
        
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${order.date}</td>
            <td>${order.items}</td>
            <td>${order.amount}</td>
            <td><span class="status ${order.status}">${statusText[order.status]}</span></td>
        `;
        
        orderHistoryBody.appendChild(row);
    });
}

// 生成订单号
function generateOrderId() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    
    return `ORD${year}${month}${day}${random}`;
}

// 保存到 localStorage（可选）
function saveToLocalStorage() {
    localStorage.setItem('orderHistory', JSON.stringify(orderHistory));
}

// 从 localStorage 加载（可选）
function loadFromLocalStorage() {
    const saved = localStorage.getItem('orderHistory');
    if (saved) {
        orderHistory = JSON.parse(saved);
    }
}

// 页面加载时尝试从 localStorage 恢复数据
window.addEventListener('load', function() {
    loadFromLocalStorage();
    renderOrderHistory();
});