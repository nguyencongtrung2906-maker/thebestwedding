// product-detail.js

document.addEventListener('DOMContentLoaded', () => {
    // Read ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));

    if (typeof products === 'undefined') {
        console.error('Products data not loaded');
        return;
    }

    // Find product in the global 'products' array from products.js
    const product = products.find(p => p.id === productId);
    window.currentProduct = product;

    const container = document.querySelector('.product-detail-container');
    if (!product) {
        if (container) {
            container.innerHTML = `
                <div style="text-align: center; padding: 100px 0; width: 100%;">
                    <h2>Không tìm thấy sản phẩm!</h2>
                    <a href="products.html" class="btn" style="margin-top: 20px; display: inline-block;">Quay Lại Cửa Hàng</a>
                </div>
            `;
        }
        const relatedSection = document.querySelector('.related-products-section');
        if (relatedSection) relatedSection.style.display = 'none';
        return;
    }

    // Populate Breadcrumbs
    const breadcrumb = document.getElementById('breadcrumbCategory');
    if (breadcrumb) {
        const categoryName = getCategoryName(product.category);
        breadcrumb.innerText = categoryName;
    }

    // Populate Data
    const nameEl = document.getElementById('productName');
    if (nameEl) nameEl.innerText = product.name;
    
    const priceEl = document.getElementById('productPrice');
    if (priceEl) priceEl.innerText = product.price.toLocaleString('vi-VN') + ' ₫';
    
    // Main Image Setting
    const mainImg = document.getElementById('mainImage');
    if (mainImg) {
        mainImg.src = product.img;
        mainImg.alt = product.name;
    }

    // Thumbnails
    const thumbnailList = document.getElementById('thumbnailList');
    if (thumbnailList) {
        thumbnailList.innerHTML = '';
        const demoImgs = [product.img, 'assets/hero_1.png', 'assets/hero_2.png', 'assets/hero_3.png'];
        demoImgs.forEach((src, idx) => {
            const thumb = document.createElement('img');
            thumb.src = src;
            thumb.className = `thumbnail ${idx === 0 ? 'active' : ''}`;
            thumb.onclick = () => {
                document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
                thumb.classList.add('active');
                if (mainImg) mainImg.src = src;
            };
            thumbnailList.appendChild(thumb);
        });
    }

    // Populate Badges
    const genderBadge = document.getElementById('productGender');
    if (genderBadge) {
        const genderText = product.gender === 'nam' ? 'Nam' : (product.gender === 'couple' ? 'Cặp Đôi' : 'Nữ');
        genderBadge.innerText = 'Giới tính: ' + genderText;
        genderBadge.className = `badge-item primary gender-style-${product.gender}`;
    }

    const catEl = document.getElementById('productCategory');
    if (catEl) catEl.innerText = 'Danh mục: ' + getCategoryName(product.category);

    // Populate Sizes
    const sizeSelector = document.getElementById('sizeSelector');
    if (sizeSelector) {
        sizeSelector.innerHTML = '';
        if(product.inventory && product.inventory.length > 0) {
            product.inventory.forEach(item => {
                const sizeBtn = document.createElement('button');
                sizeBtn.className = `size-btn ${item.stock === 0 ? 'disabled' : ''}`;
                sizeBtn.innerText = item.size;
                if (item.stock > 0) {
                    sizeBtn.onclick = () => {
                        document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
                        sizeBtn.classList.add('active');
                        const label = document.getElementById('selectedSizeLabel');
                        if (label) {
                            label.innerText = item.size;
                            label.style.color = '#333';
                            label.style.fontWeight = '600';
                        }
                    };
                }
                sizeSelector.appendChild(sizeBtn);
            });
        } else {
            sizeSelector.innerHTML = '<p>Freesize</p>';
        }
    }

    // Render Related Products
    const relatedGrid = document.getElementById('relatedProductsGrid');
    if (relatedGrid && typeof window.generateProductCardHTML === 'function') {
        relatedGrid.innerHTML = '';
        let relatedProducts = products.filter(p => p.id !== product.id && p.gender === product.gender);
        relatedProducts = relatedProducts.sort(() => 0.5 - Math.random()).slice(0, 4);

        if (relatedProducts.length > 0) {
            relatedProducts.forEach(p => {
                const card = document.createElement('div');
                card.innerHTML = window.generateProductCardHTML(p);
                relatedGrid.appendChild(card.firstElementChild);
            });
            // Reveal related products
            if (typeof window.initScrollReveal === 'function') window.initScrollReveal();
        } else {
            const section = document.querySelector('.related-products-section');
            if (section) section.style.display = 'none';
        }
    }
});

function getCategoryName(catStr) {
    if(catStr === 'dress') return 'Váy Cưới';
    if(catStr === 'suit') return 'Vest Chú Rể';
    if(catStr === 'aodai') return 'Áo Dài Cưới';
    return catStr;
}

// Quantity Controller
window.updateQty = function (change) {
    const input = document.getElementById('productQty');
    if (!input) return;
    let newVal = parseInt(input.value) + change;
    if (newVal >= 1 && newVal <= 10) {
        input.value = newVal;
    }
};

// Add to Cart Logic
window.addToCart = function() {
    const product = window.currentProduct;
    if (!product) return;

    const label = document.getElementById('selectedSizeLabel');
    const selectedSizeLabel = label ? label.innerText : '';
    const isSizeNeeded = document.querySelectorAll('.size-btn:not(.disabled)').length > 0;

    if (isSizeNeeded && (selectedSizeLabel === 'Vui lòng chọn kích cỡ' || selectedSizeLabel === '')) {
        alert('Vui lòng chọn kích cỡ trang phục trước khi thêm vào giỏ hàng!');
        return;
    }

    const qtyInp = document.getElementById('productQty');
    const qty = qtyInp ? parseInt(qtyInp.value) : 1;
    const size = isSizeNeeded ? selectedSizeLabel : 'Freesize';

    if (typeof window.addToGlobalCart === 'function') {
        if (window.addToGlobalCart(product, size, qty)) {
            alert(`Đã thêm ${qty} ${product.name} (Size: ${size}) vào giỏ hàng!`);
        }
    }
};

// Accordion Toggles
window.toggleAcc = function(headerElem) {
    const item = headerElem.parentElement;
    item.classList.toggle('active');
    
    const icon = headerElem.querySelector('i');
    if(icon) {
        if(item.classList.contains('active')) {
            icon.classList.replace('fa-chevron-down', 'fa-chevron-up');
        } else {
            icon.classList.replace('fa-chevron-up', 'fa-chevron-down');
        }
    }
};
