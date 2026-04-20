// Mock Data - Multi-Size Inventory
const INITIAL_PRODUCTS = [
    { id: 1, name: "Váy Cưới Silk Minimalist", category: "dress", gender: "nu", price: 15000000, inventory: [{size: "S", stock: 10}, {size: "M", stock: 5}, {size: "L", stock: 2}], date: "2024-03-25", img: "assets/product1.png" },
    { id: 2, name: "Váy Cưới Lace Editorial", category: "dress", gender: "nu", price: 22500000, inventory: [{size: "M", stock: 8}, {size: "L", stock: 12}], date: "2024-03-20", img: "assets/hero_1.png" },
    { id: 3, name: "Áo Dài Cưới Phượng Hoàng", category: "aodai", gender: "nu", price: 12000000, inventory: [{size: "S", stock: 4}, {size: "M", stock: 6}], date: "2024-03-15", img: "assets/hero_1.png" },
    { id: 4, name: "Váy Cưới Princess Dream", category: "dress", gender: "nu", price: 28000000, inventory: [{size: "M", stock: 15}, {size: "L", stock: 20}, {size: "XL", stock: 5}], date: "2024-03-10", img: "assets/product1.png" },
    { id: 5, name: "Áo Dài Cưới Song Hỷ", category: "aodai", gender: "nam", price: 9500000, inventory: [{size: "M", stock: 3}, {size: "L", stock: 2}], date: "2024-03-05", img: "assets/hero_2.png" },
    { id: 6, name: "Váy Cưới Vintage Boho", category: "dress", gender: "nu", price: 16500000, inventory: [{size: "M", stock: 10}, {size: "L", stock: 5}], date: "2024-03-01", img: "assets/hero_1.png" },
    { id: 7, name: "Váy Cưới Royal Lace", category: "dress", gender: "nu", price: 35000000, inventory: [{size: "S", stock: 2}, {size: "M", stock: 4}, {size: "L", stock: 6}, {size: "XL", stock: 8}], date: "2024-02-25", img: "assets/product1.png" },
    { id: 8, name: "Áo Dài Cưới Nhật Bình", category: "aodai", gender: "nu", price: 18500000, inventory: [{size: "S", stock: 12}, {size: "M", stock: 18}], date: "2024-02-20", img: "assets/hero_1.png" },
    { id: 9, name: "Vest Nâu Bespoke", category: "suit", gender: "nam", price: 8500000, inventory: [{size: "M", stock: 7}, {size: "L", stock: 10}, {size: "XL", stock: 14}], date: "2024-03-22", img: "assets/hero_2.png" },
    { id: 10, name: "Vest Classic Charcoal", category: "suit", gender: "nam", price: 7200000, inventory: [{size: "L", stock: 9}, {size: "XL", stock: 11}], date: "2024-03-18", img: "assets/hero_2.png" },
    { id: 11, name: "Vest Midnight Blue", category: "suit", gender: "nam", price: 9800000, inventory: [{size: "S", stock: 6}, {size: "M", stock: 8}], date: "2024-03-12", img: "assets/hero_2.png" },
    { id: 12, name: "Vest Royal Tuxedo", category: "suit", gender: "nam", price: 11500000, inventory: [{size: "M", stock: 5}, {size: "L", stock: 7}, {size: "XL", stock: 10}], date: "2024-03-08", img: "assets/hero_2.png" },
    { id: 13, name: "Áo Dài Cưới Gấm", category: "aodai", gender: "nam", price: 6500000, inventory: [{size: "M", stock: 4}, {size: "L", stock: 6}], date: "2024-03-02", img: "assets/hero_2.png" },
    { id: 14, name: "Vest Black Tie Event", category: "suit", gender: "nam", price: 14000000, inventory: [{size: "L", stock: 3}, {size: "XL", stock: 5}], date: "2024-02-28", img: "assets/hero_2.png" },
    { id: 15, name: "Vest Velvet Premium", category: "suit", gender: "nam", price: 18000000, inventory: [{size: "M", stock: 8}, {size: "L", stock: 12}], date: "2024-02-22", img: "assets/hero_2.png" },
    { id: 16, name: "Vest Linen Summer", category: "suit", gender: "nam", price: 5500000, inventory: [{size: "S", stock: 10}, {size: "M", stock: 15}, {size: "L", stock: 20}, {size: "XL", stock: 25}], date: "2024-02-15", img: "assets/hero_2.png" },
    { id: 17, name: "Set Hoàng Gia Cặp Đôi", category: "dress", gender: "couple", price: 42000000, inventory: [{size: "M", stock: 2}, {size: "L", stock: 4}, {size: "XL", stock: 6}], date: "2024-03-28", img: "assets/hero_3.png" },
    { id: 18, name: "Set Áo Dài Uyên Ương", category: "aodai", gender: "couple", price: 18500000, inventory: [{size: "S", stock: 5}, {size: "M", stock: 8}, {size: "L", stock: 10}], date: "2024-03-27", img: "assets/hero_1.png" },
    { id: 19, name: "Set Váy Vest Lễ Điếm", category: "dress", gender: "couple", price: 38000000, inventory: [{size: "S", stock: 4}, {size: "M", stock: 7}, {size: "L", stock: 9}, {size: "XL", stock: 11}], date: "2024-03-29", img: "assets/hero_1.png" },
    { id: 20, name: "Set Thanh Lịch Hiện Đại", category: "dress", gender: "couple", price: 34500000, inventory: [{size: "M", stock: 6}, {size: "L", stock: 10}], date: "2024-03-29", img: "assets/product1.png" },
    { id: 21, name: "Set Áo Dài Hỷ Tước", category: "aodai", gender: "couple", price: 21000000, inventory: [{size: "M", stock: 12}, {size: "L", stock: 18}], date: "2024-03-30", img: "assets/hero_2.png" },
    { id: 22, name: "Set Minimalism Nàng Thơ", category: "dress", gender: "couple", price: 29000000, inventory: [{size: "S", stock: 5}, {size: "M", stock: 9}, {size: "L", stock: 15}], date: "2024-03-26", img: "assets/hero_3.png" }
];

// Ensure global accessibility
window.products = INITIAL_PRODUCTS;
const products = INITIAL_PRODUCTS;

let filteredProducts = [...products];
let currentPage = 1;
const productsPerPage = 9;

// Selectors
const productGrid = document.querySelector('.products-grid');
const paginationContainer = document.querySelector('.pagination');

// State for filters
let currentFilters = {
    gender: [],
    category: [],
    size: [],
    searchQuery: '',
    sort: 'newest'
};

// Initial Render
function init() {
    window.updateCartCount();
    if (!productGrid) return;
    applyFiltersAndSort();
    setupEventListeners();
}

function setupEventListeners() {
    // Accordion for Filters
    document.querySelectorAll('.filter-group h3').forEach(header => {
        if (!header.querySelector('i')) {
            const icon = document.createElement('i');
            icon.className = 'fa-solid fa-chevron-up toggle-icon';
            icon.style.pointerEvents = 'none';
            header.appendChild(icon);
        }
        header.addEventListener('click', () => {
            const group = header.parentElement;
            group.classList.toggle('collapsed');
        });
    });

    // Filters & Sorting
    document.querySelectorAll('.filter-item input').forEach(input => {
        input.addEventListener('change', (e) => {
            const group = e.target.closest('.filter-group');
            if(!group) return;
            const type = group.dataset.type;
            const value = e.target.value;
            
            if (e.target.type === 'checkbox') {
                if (e.target.checked) {
                    currentFilters[type].push(value);
                } else {
                    currentFilters[type] = currentFilters[type].filter(v => v !== value);
                }
            } else if (e.target.type === 'radio') {
                currentFilters[type] = value;
            }
            
            currentPage = 1;
            applyFiltersAndSort();
        });
    });

    // Search
    const searchInputHeader = document.querySelector('.search-input');
    if (searchInputHeader) {
        searchInputHeader.addEventListener('input', (e) => {
            currentFilters.searchQuery = e.target.value.toLowerCase();
            currentPage = 1;
            applyFiltersAndSort();
        });
    }
}

function updateCategoryVisibility() {
    const genders = currentFilters.gender;
    const categoryLabels = document.querySelectorAll('.filter-group[data-type="category"] .filter-item');
    if(categoryLabels.length === 0) return;

    let validCategories = new Set();
    if (genders.length === 0) {
        products.forEach(p => validCategories.add(p.category));
    } else {
        products.forEach(p => {
            if (genders.includes(p.gender)) {
                validCategories.add(p.category);
            }
        });
    }

    categoryLabels.forEach(label => {
        const input = label.querySelector('input');
        const cat = input.value;
        const isVisible = validCategories.has(cat);
        label.style.display = isVisible ? 'flex' : 'none';
        if (!isVisible && input.checked) {
            input.checked = false;
            currentFilters.category = currentFilters.category.filter(c => c !== cat);
        }
    });
}

function applyFiltersAndSort() {
    updateCategoryVisibility();

    filteredProducts = products.filter(p => {
        const genderMatch = currentFilters.gender.length === 0 || currentFilters.gender.includes(p.gender);
        const categoryMatch = currentFilters.category.length === 0 || currentFilters.category.includes(p.category);
        
        // Multi-size stock check
        const sizeMatch = currentFilters.size.length === 0 || currentFilters.size.some(s => 
            p.inventory.some(i => i.size === s && i.stock > 0)
        );
        
        const nameMatch = p.name.toLowerCase().includes(currentFilters.searchQuery);
        return genderMatch && categoryMatch && sizeMatch && nameMatch;
    });

    const sortBy = currentFilters.sort;
    if (sortBy === 'price-asc') filteredProducts.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') filteredProducts.sort((a, b) => b.price - a.price);
    else if (sortBy === 'newest') filteredProducts.sort((a, b) => new Date(b.date) - new Date(a.date));
    else if (sortBy === 'oldest') filteredProducts.sort((a, b) => new Date(a.date) - new Date(b.date));
    else if (sortBy === 'name-az') filteredProducts.sort((a, b) => a.name.localeCompare(b.name));

    renderProducts();
    renderPagination();
}

function renderPagination() {
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    if (!paginationContainer) return;
    paginationContainer.innerHTML = '';
    if (totalPages <= 1) return;
    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
        btn.innerText = i;
        btn.onclick = () => {
            currentPage = i;
            renderProducts();
            renderPagination();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };
        paginationContainer.appendChild(btn);
    }
}

// Global Utility Functions
window.getCart = function() { try { return JSON.parse(localStorage.getItem('weddingCart')) || []; } catch { return []; } };
window.saveCart = function(cart) { localStorage.setItem('weddingCart', JSON.stringify(cart)); window.updateCartCount(); };

window.updateCartCount = function() {
    const cart = window.getCart();
    const count = cart.reduce((total, item) => total + item.qty, 0);
    document.querySelectorAll('.cart-count').forEach(span => { 
        span.innerText = count; 
        span.style.display = count > 0 ? 'flex' : 'none'; 
    });
};

window.generateProductCardHTML = function(p) {
    const totalStock = p.inventory.reduce((sum, i) => sum + i.stock, 0);
    const genderLabels = { 'nam': 'Nam', 'nu': 'Nữ', 'couple': 'Cặp Đôi' };
    
    return `
        <div class="product-card scroll-reveal">
            <div class="product-img">
                <img src="${p.img}" alt="${p.name}">
                <div class="gender-badge ${p.gender}">${genderLabels[p.gender]}</div>
                <div class="product-overlay">
                    <button class="action-btn cart-btn" title="Thêm vào giỏ hàng" onclick="window.quickAddToCart(${p.id})"><i class="fa-solid fa-cart-shopping"></i></button>
                    <button class="action-btn view-btn" title="Xem chi tiết" onclick="window.location.href='product-detail.html?id=${p.id}'"><i class="fa-solid fa-eye"></i></button>
                </div>
                ${totalStock === 0 ? '<div class="out-of-stock-badge">Hết hàng</div>' : ''}
            </div>
            <div class="product-info">
                <h3>${p.name}</h3>
                <div class="sizes-container">
                    ${p.inventory.map(i => `
                        <span class="size-tag ${i.stock === 0 ? 'out' : ''}">${i.size}</span>
                    `).join('')}
                </div>
                <p class="price">${p.price.toLocaleString('vi-VN')} ₫</p>
            </div>
        </div>
    `.trim();
};

window.addToGlobalCart = function(product, size, qty) {
    let cart = window.getCart();
    const inv = product.inventory.find(i => i.size === size);
    if (!inv || inv.stock < qty) { 
        alert(`Xin lỗi, Size ${size} hiện không còn đủ hàng.`); 
        return false; 
    }

    let existingIndex = cart.findIndex(item => item.id === product.id && item.size === size);
    if (existingIndex > -1) cart[existingIndex].qty += qty;
    else cart.push({ id: product.id, name: product.name, price: product.price, img: product.img, size: size, qty: qty });
    
    window.saveCart(cart);
    return true;
};

window.quickAddToCart = function(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    // Instead of auto-picking, show the Quick Selection Modal
    window.showQuickSizeModal(product);
};

window.showQuickSizeModal = function(product) {
    // 1. Remove existing modal if any
    window.closeQuickSizeModal();

    // 2. Create Modal Overlay
    const overlay = document.createElement('div');
    overlay.className = 'quick-add-overlay';
    overlay.id = 'quickAddModal';
    overlay.onclick = (e) => { if(e.target === overlay) window.closeQuickSizeModal(); };

    // 3. Create Modal Box
    const modal = document.createElement('div');
    modal.className = 'quick-add-modal';
    
    // 4. Fill Content
    const genderLabels = { 'nam': 'Nam', 'nu': 'Nữ', 'couple': 'Cặp Đôi' };
    const hasStock = product.inventory.some(i => i.stock > 0);
    const stockMsg = hasStock ? '' : '<p class="out-msg">Hiện tại sản phẩm đã hết hàng!</p>';

    modal.innerHTML = `
        <button class="close-quick-add" onclick="window.closeQuickSizeModal()">&times;</button>
        <div class="quick-modal-info">
            <span class="quick-badge ${product.gender}">${genderLabels[product.gender]}</span>
            <h3>${product.name}</h3>
            <p class="quick-price">${product.price.toLocaleString('vi-VN')} ₫</p>
        </div>
        <div class="quick-size-header">Chọn kích cỡ:</div>
        <div class="quick-size-options">
            ${product.inventory.map(i => `
                <button class="size-btn ${i.stock === 0 ? 'disabled' : ''}" 
                        onclick="if(${i.stock > 0}) { window.selectQuickSize(this, '${i.size}') }">
                    ${i.size}
                </button>
            `).join('')}
        </div>
        <button id="quickConfirmBtn" class="btn" style="width: 100%; margin-top: 10px; opacity: 0.5; cursor: not-allowed;" disabled onclick="window.confirmQuickAdd()">
            Xác Nhận Thêm Vào Giỏ
        </button>
        ${stockMsg}
    `;

    window.selectedQuickSize = null;
    window.currentQuickProduct = product;

    window.selectQuickSize = function(btn, size) {
        document.querySelectorAll('.quick-size-options .size-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        window.selectedQuickSize = size;
        const confirmBtn = document.getElementById('quickConfirmBtn');
        if (confirmBtn) {
            confirmBtn.style.opacity = '1';
            confirmBtn.style.cursor = 'pointer';
            confirmBtn.disabled = false;
        }
    };

    window.confirmQuickAdd = function() {
        if (!window.selectedQuickSize || !window.currentQuickProduct) return;
        if (window.addToGlobalCart(window.currentQuickProduct, window.selectedQuickSize, 1)) {
            window.closeQuickSizeModal();
            alert(`Đã thêm ${window.currentQuickProduct.name} (Size ${window.selectedQuickSize}) vào giỏ hàng!`);
        }
    };

    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    setTimeout(() => overlay.classList.add('active'), 10);
};

window.closeQuickSizeModal = function() {
    const modal = document.getElementById('quickAddModal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    }
};

// Responsive Reveal Observer
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.1 });

window.initScrollReveal = function() {
    document.querySelectorAll('.scroll-reveal').forEach(el => {
        revealObserver.observe(el);
    });
};

// Global UI Listeners
window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    if (header) {
        if (window.scrollY > 100) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
    }
});

function renderProducts() {
    const start = (currentPage - 1) * productsPerPage;
    const end = start + productsPerPage;
    const pageProducts = filteredProducts.slice(start, end);

    if (!productGrid) return;
    productGrid.innerHTML = '';
    
    if (pageProducts.length === 0) {
        productGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 50px;">Không tìm thấy sản phẩm phù hợp.</p>';
        return;
    }

    pageProducts.forEach(p => {
        const cardContainer = document.createElement('div');
        cardContainer.innerHTML = window.generateProductCardHTML(p);
        productGrid.appendChild(cardContainer.firstElementChild);
    });

    // Reveal newly added products
    window.initScrollReveal();
}

init();
