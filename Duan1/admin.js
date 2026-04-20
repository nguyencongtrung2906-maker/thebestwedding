// admin.js

// Mock Categories Data
let categories = [
    { id: 1, name: "Váy Cưới", slug: "vay-cuoi", count: 12 },
    { id: 2, name: "Vest Nam", slug: "vest-nam", count: 10 },
    { id: 3, name: "Cặp Đôi", slug: "cap-doi", count: 5 },
    { id: 4, name: "Áo Dài", slug: "ao-dai", count: 8 }
];

document.addEventListener('DOMContentLoaded', () => {
    renderAdminProducts();
    renderAdminCategories();
    updateDashboardStats();
});

function switchAdminTab(tabId) {
    // 1. Update Title
    const titles = {
        'dashboard': 'Tổng Quan Hệ Thống',
        'products': 'Quản Lý Sản Phẩm',
        'categories': 'Quản Lý Danh Mục',
        'orders': 'Quản Lý Đơn Hàng',
        'customers': 'Quản Lý Khách Hàng'
    };
    document.getElementById('pageTitle').textContent = titles[tabId];

    // 2. Toggle Navigation Active Class
    document.querySelectorAll('.admin-nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.textContent.toLowerCase().includes(tabId.replace('-', ' '))) {
            link.classList.add('active');
        }
    });

    // 3. Toggle Panes
    document.querySelectorAll('.admin-pane').forEach(pane => {
        pane.style.display = 'none';
        pane.classList.remove('active');
    });
    
    const activePane = document.getElementById(`pane-${tabId}`);
    if (activePane) {
        activePane.style.display = 'block';
        setTimeout(() => activePane.classList.add('active'), 10);
    }
}

function renderAdminProducts() {
    const list = document.getElementById('adminProductList');
    if (!list || typeof products === 'undefined') return;

    list.innerHTML = products.map(product => {
        const totalStock = product.inventory.reduce((sum, item) => sum + item.stock, 0);
        return `
            <tr>
                <td>
                    <div class="product-cell">
                        <img src="${product.img}" alt="${product.name}">
                        <div>
                            <strong>${product.name}</strong>
                            <p style="font-size: 11px; color: #888;">ID: #PW-${product.id}</p>
                        </div>
                    </div>
                </td>
                <td>${product.gender === 'nu' ? 'Váy Cưới' : product.gender === 'nam' ? 'Vest Nam' : 'Cặp Đôi'}</td>
                <td><strong>${product.price.toLocaleString()} ₫</strong></td>
                <td>
                    <span class="status-badge ${totalStock > 0 ? 'status-active' : 'status-inactive'}">
                        Tổng kho: ${totalStock}
                    </span>
                    <div style="font-size: 10px; color: #888; margin-top: 4px;">
                        ${product.inventory.map(i => `${i.size}:${i.stock}`).join(' | ')}
                    </div>
                </td>
                <td>
                    <div class="action-btns">
                        <button class="btn-sm btn-edit" style="background: #fff3e0; color: #ef6c00;" onclick="openInventoryModal(${product.id})" title="Quản lý kho">
                            <i class="fa-solid fa-boxes-stacked"></i>
                        </button>
                        <button class="btn-sm btn-edit" onclick="openProductModal(${product.id})">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="btn-sm btn-delete" onclick="deleteProduct(${product.id})">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function updateDashboardStats() {
    if (typeof products !== 'undefined') {
        document.getElementById('totalProductCount').textContent = products.length;
    }
}

function renderAdminCategories() {
    const list = document.getElementById('adminCategoryList');
    if (!list) return;

    list.innerHTML = categories.map(cat => `
        <tr>
            <td>#DM-0${cat.id}</td>
            <td><strong>${cat.name}</strong></td>
            <td>${cat.count}</td>
            <td><span class="status-badge status-active">Hoạt động</span></td>
            <td>
                <div class="action-btns">
                    <button class="btn-sm btn-edit" onclick="openCategoryModal(${cat.id})"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn-sm btn-delete" onclick="deleteCategory(${cat.id})"><i class="fa-solid fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

function deleteProduct(id) {
    if (confirm(`Bạn có chắc chắn muốn xóa sản phẩm ID #${id} không?`)) {
        const index = products.findIndex(p => p.id === id);
        if (index !== -1) {
            products.splice(index, 1);
            alert(`Sản phẩm #${id} đã được xóa.`);
            renderAdminProducts();
            updateDashboardStats();
        }
    }
}

function deleteCategory(id) {
    if (confirm(`Bạn có chắc chắn muốn xóa danh mục này không? Các sản phẩm thuộc danh mục này có thể bị ảnh hưởng.`)) {
        const index = categories.findIndex(c => c.id === id);
        if (index !== -1) {
            categories.splice(index, 1);
            renderAdminCategories();
        }
    }
}

// Product CRUD Logic
let currentEditProductId = null;

function openProductModal(id = null) {
    currentEditProductId = id;
    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');
    const title = document.getElementById('productModalTitle');
    
    // Populate Categories Dropdown
    const catSelect = document.getElementById('prodCategory');
    catSelect.innerHTML = categories.map(c => `<option value="${c.slug}">${c.name}</option>`).join('');

    let currentInventory = [{ size: 'Freesize', stock: 10 }];

    if (id) {
        title.textContent = "Chỉnh Sửa Sản Phẩm";
        const product = products.find(p => p.id === id);
        if (product) {
            document.getElementById('prodName').value = product.name;
            document.getElementById('prodPrice').value = product.price;
            document.getElementById('prodImg').value = product.img;
            document.getElementById('prodCategory').value = product.category;
            document.getElementById('prodGender').value = product.gender;
            document.getElementById('prodDesc').value = product.desc || '';
            currentInventory = JSON.parse(JSON.stringify(product.inventory)); // deep copy
        }
    } else {
        title.textContent = "Thêm Sản Phẩm Mới";
        form.reset();
        document.getElementById('prodDesc').value = '';
    }
    
    // Render inventory table in form
    renderFormInventoryList(currentInventory);
    modal.style.display = 'flex';
}

function renderFormInventoryList(inventory) {
    const list = document.getElementById('formInventoryList');
    list.innerHTML = inventory.map((item, index) => `
        <tr>
            <td><input type="text" class="status-select" style="width: 80px;" value="${item.size}" data-form-index="${index}" data-field="size"></td>
            <td><input type="number" class="status-select" style="width: 100px;" value="${item.stock}" data-form-index="${index}" data-field="stock"></td>
            <td style="text-align:center;">
                <button type="button" class="btn-sm btn-delete" onclick="removeSizeFromForm(${index})">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function addSizeToForm() {
    // Get existing data from current inputs to preserve them
    const currentInv = getFormInventoryData();
    currentInv.push({ size: 'M mới', stock: 0 });
    renderFormInventoryList(currentInv);
}

function removeSizeFromForm(index) {
    const currentInv = getFormInventoryData();
    currentInv.splice(index, 1);
    renderFormInventoryList(currentInv);
}

function getFormInventoryData() {
    const rows = document.querySelectorAll('#formInventoryList tr');
    const inv = [];
    rows.forEach(row => {
        const size = row.querySelector('[data-field="size"]').value;
        const stock = parseInt(row.querySelector('[data-field="stock"]').value) || 0;
        if (size.trim() !== '') inv.push({ size, stock });
    });
    return inv;
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
}

function saveProduct(event) {
    event.preventDefault();
    
    const productData = {
        name: document.getElementById('prodName').value,
        price: parseInt(document.getElementById('prodPrice').value),
        img: document.getElementById('prodImg').value,
        category: document.getElementById('prodCategory').value,
        gender: document.getElementById('prodGender').value,
        desc: document.getElementById('prodDesc').value,
        inventory: getFormInventoryData()
    };

    if (currentEditProductId) {
        // Edit
        const index = products.findIndex(p => p.id === currentEditProductId);
        if (index !== -1) {
            products[index] = { ...products[index], ...productData };
        }
    } else {
        // Add
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        products.push({ id: newId, ...productData, date: new Date().toISOString().split('T')[0] });
    }

    renderAdminProducts();
    updateDashboardStats();
    closeProductModal();
    alert(currentEditProductId ? 'Đã cập nhật sản phẩm thành công!' : 'Đã thêm sản phẩm mới thành công!');
}

// Category CRUD Logic
let currentEditCategoryId = null;

function openCategoryModal(id = null) {
    currentEditCategoryId = id;
    const modal = document.getElementById('categoryModal');
    const form = document.getElementById('categoryForm');
    const title = document.getElementById('categoryModalTitle');

    if (id) {
        title.textContent = "Chỉnh Sửa Danh Mục";
        const cat = categories.find(c => c.id === id);
        if (cat) {
            document.getElementById('catName').value = cat.name;
        }
    } else {
        title.textContent = "Thêm Danh Mục Mới";
        form.reset();
    }
    
    modal.style.display = 'flex';
}

function closeCategoryModal() {
    document.getElementById('categoryModal').style.display = 'none';
}

function generateSlug(text) {
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')           // Replace spaces with -
        .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
        .replace(/\-\-+/g, '-')         // Replace multiple - with single -
        .replace(/^-+/, '')             // Trim - from start of text
        .replace(/-+$/, '');            // Trim - from end of text
}

function saveCategory(event) {
    event.preventDefault();
    
    const catName = document.getElementById('catName').value;
    const catData = {
        name: catName,
        slug: generateSlug(catName)
    };

    if (currentEditCategoryId) {
        const index = categories.findIndex(c => c.id === currentEditCategoryId);
        if (index !== -1) {
            categories[index] = { ...categories[index], ...catData };
        }
    } else {
        const newId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1;
        categories.push({ id: newId, ...catData, count: 0 });
    }

    renderAdminCategories();
    closeCategoryModal();
}

// Order Detail Modal Logic
function viewOrderDetail(orderID) {
    const modal = document.getElementById('orderDetailModal');
    if (!modal) return;

    // Hardcoded mock data logic based on orderID
    const orderData = {
        '#BW-1209': { name: 'Nguyễn Văn A', date: '28/03/2024', total: '15.000.000 ₫', status: 'Đang xử lý' },
        '#BW-1208': { name: 'Trần Thị B', date: '27/03/2024', total: '8.500.000 ₫', status: 'Đã hoàn thành' },
        '#BW-1207': { name: 'Lê Văn C', date: '26/03/2024', total: '22.500.000 ₫', status: 'Đã hủy' }
    };

    const data = orderData[orderID] || { name: 'Khách hàng', date: 'N/A', total: '0 ₫', status: 'N/A' };

    document.getElementById('modalOrderID').textContent = `Chi Tiết Đơn Hàng ${orderID}`;
    document.getElementById('modalCustomerName').textContent = data.name;
    document.getElementById('modalOrderDate').textContent = data.date;
    document.getElementById('modalOrderTotal').textContent = data.total;
    
    const statusBadge = document.getElementById('modalOrderStatus');
    statusBadge.textContent = data.status;
    
    // Simple status style update
    if (data.status === 'Đã hoàn thành') statusBadge.style.background = '#e8f5e9', statusBadge.style.color = '#2e7d32';
    else if (data.status === 'Đã hủy') statusBadge.style.background = '#ffebee', statusBadge.style.color = '#d32f2f';
    else { statusBadge.style.background = '#e3f2fd', statusBadge.style.color = '#1565c0'; }

    modal.style.display = 'flex';
}

function closeAdminModal() {
    document.getElementById('orderDetailModal').style.display = 'none';
}

// Customer Orders Modal Logic
function viewCustomerOrders(customerID) {
    const modal = document.getElementById('customerOrdersModal');
    const list = document.getElementById('customerOrdersList');
    if (!modal || !list) return;

    // Hardcoded mock data for customer orders
    const customerData = {
        '#KH-001': { 
            name: 'Nguyễn Văn A', 
            orders: [
                { id: '#BW-1209', date: '28/03/2024', total: '15.000.000 ₫', status: 'Đang xử lý' },
                { id: '#BW-1150', date: '10/02/2024', total: '8.500.000 ₫', status: 'Đã hoàn thành' }
            ]
        },
        '#KH-002': { 
            name: 'Trần Thị B', 
            orders: [
                { id: '#BW-1208', date: '27/03/2024', total: '8.500.000 ₫', status: 'Đã hoàn thành' }
            ]
        },
        '#KH-003': { name: 'Phạm Minh D', orders: [] }
    };

    const data = customerData[customerID] || { name: 'Khách hàng', orders: [] };
    document.getElementById('modalCustomerTitle').textContent = `Đơn Hàng Của ${data.name}`;

    if (data.orders.length === 0) {
        list.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 20px;">Khách hàng này chưa có đơn hàng nào.</td></tr>';
    } else {
        list.innerHTML = data.orders.map(order => `
            <tr>
                <td>${order.id}</td>
                <td>${order.date}</td>
                <td><strong style="color: var(--primary-color);">${order.total}</strong></td>
                <td><span class="status-badge status-active" style="${order.status === 'Đã hoàn thành' ? 'background: #e8f5e9; color: #2e7d32;' : ''}">${order.status}</span></td>
            </tr>
        `).join('');
    }

    modal.style.display = 'flex';
}

function closeCustomerModal() {
    document.getElementById('customerOrdersModal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const detailModal = document.getElementById('orderDetailModal');
    const customerModal = document.getElementById('customerOrdersModal');
    
    if (event.target == detailModal) {
        detailModal.style.display = 'none';
    }
    if (event.target == customerModal) {
        customerModal.style.display = 'none';
    }
    const invModal = document.getElementById('inventoryModal');
    if (event.target == invModal) {
        invModal.style.display = 'none';
    }
    const prodModal = document.getElementById('productModal');
    if (event.target == prodModal) {
        prodModal.style.display = 'none';
    }
    const catModal = document.getElementById('categoryModal');
    if (event.target == catModal) {
        catModal.style.display = 'none';
    }
}

// Inventory Management Logic
let currentEditingProductId = null;

function openInventoryModal(id) {
    currentEditingProductId = id;
    const product = products.find(p => p.id === id);
    if (!product) return;

    document.getElementById('invProductInfo').textContent = `Sản phẩm: ${product.name}`;
    renderInventoryRows(product.inventory);
    document.getElementById('inventoryModal').style.display = 'flex';
}

function renderInventoryRows(inventory) {
    const list = document.getElementById('inventoryList');
    list.innerHTML = inventory.map((item, index) => `
        <tr>
            <td><input type="text" class="status-select" style="width: 80px;" value="${item.size}" data-index="${index}" data-field="size"></td>
            <td><input type="number" class="status-select" style="width: 100px;" value="${item.stock}" data-index="${index}" data-field="stock"></td>
            <td>
                <button class="btn-sm btn-delete" onclick="deleteSizeRow(${index})">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function addNewSizeRow() {
    const product = products.find(p => p.id === currentEditingProductId);
    if (!product) return;
    
    product.inventory.push({ size: 'New', stock: 0 });
    renderInventoryRows(product.inventory);
}

function deleteSizeRow(index) {
    const product = products.find(p => p.id === currentEditingProductId);
    if (!product) return;
    
    product.inventory.splice(index, 1);
    renderInventoryRows(product.inventory);
}

function saveInventoryChanges() {
    const product = products.find(p => p.id === currentEditingProductId);
    if (!product) return;

    const rows = document.querySelectorAll('#inventoryList tr');
    const newInventory = [];
    
    rows.forEach(row => {
        const size = row.querySelector('[data-field="size"]').value;
        const stock = parseInt(row.querySelector('[data-field="stock"]').value) || 0;
        if (size.trim() !== "") {
            newInventory.push({ size, stock });
        }
    });

    product.inventory = newInventory;
    alert('Đã cập nhật tồn kho thành công!');
    closeInventoryModal();
    renderAdminProducts();
}

function closeInventoryModal() {
    document.getElementById('inventoryModal').style.display = 'none';
    currentEditingProductId = null;
}

