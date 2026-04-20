import { baseController } from "./BaseController.js";

class CartController {
    constructor() {
        this.cartItemsBody = document.getElementById('cartItemsBody');
        this.emptyCartMessage = document.getElementById('emptyCartMessage');
        this.cartTable = document.getElementById('cartTable');
        this.subtotalEl = document.getElementById('subtotal');
        this.finalTotalEl = document.getElementById('finalTotal');
        this.cart = [];
    }

    init() {
        this.renderCart();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Nút thanh toán toàn cục
        const checkoutBtn = document.querySelector('.checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => this.goToCheckout());
        }
    }

    renderCart() {
        this.cart = baseController.getCart();

        if (this.cart.length === 0) {
            if (this.cartTable) this.cartTable.style.display = 'none';
            if (this.emptyCartMessage) this.emptyCartMessage.style.display = 'block';
            this.updateTotals(0);
            return;
        }

        if (this.cartTable) this.cartTable.style.display = 'table';
        if (this.emptyCartMessage) this.emptyCartMessage.style.display = 'none';
        
        if (this.cartItemsBody) {
            this.cartItemsBody.innerHTML = this.cart.map((item, index) => `
                <tr>
                    <td data-label="Sản Phẩm">
                        <div class="cart-item-info">
                            <img src="assets/${item.img}" alt="${item.name}" class="cart-item-img" onerror="handleImageError(this)">
                            <div class="cart-item-details">
                                <h4>${item.name}</h4>
                                <p>Kích cỡ: ${item.size}</p>
                            </div>
                        </div>
                    </td>
                    <td data-label="Giá" class="cart-item-price">${formatPrice(item.price)}</td>
                    <td data-label="Số Lượng">
                        <div class="qty-cart-control">
                            <button class="qty-cart-btn minus" data-index="${index}"><i class="fa-solid fa-minus"></i></button>
                            <input type="number" value="${item.qty}" readonly class="qty-cart-input">
                            <button class="qty-cart-btn plus" data-index="${index}"><i class="fa-solid fa-plus"></i></button>
                        </div>
                    </td>
                    <td data-label="Tổng" class="cart-item-total">${formatPrice(item.price * item.qty)}</td>
                    <td data-label="Xoá">
                        <button class="remove-item-btn" data-index="${index}"><i class="fa-solid fa-trash-can"></i></button>
                    </td>
                </tr>
            `).join('');

            // Thêm sự kiện cho các nút động
            this.cartItemsBody.querySelectorAll('.qty-cart-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const index = parseInt(btn.getAttribute('data-index'));
                    const delta = btn.classList.contains('plus') ? 1 : -1;
                    this.updateItemQty(index, delta);
                });
            });

            this.cartItemsBody.querySelectorAll('.remove-item-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const index = parseInt(btn.getAttribute('data-index'));
                    this.removeItem(index);
                });
            });
        }

        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        this.updateTotals(subtotal);
    }

    updateItemQty(index, delta) {
        if (this.cart[index]) {
            this.cart[index].qty = Math.max(1, this.cart[index].qty + delta);
            this.saveAndRender();
        }
    }

    removeItem(index) {
        if (confirm('Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?')) {
            this.cart.splice(index, 1);
            this.saveAndRender();
        }
    }

    saveAndRender() {
        localStorage.setItem('weddingCart', JSON.stringify(this.cart));
        baseController.updateCartCount();
        this.renderCart();
    }

    updateTotals(subtotal) {
        if (this.subtotalEl) this.subtotalEl.innerText = formatPrice(subtotal);
        if (this.finalTotalEl) this.finalTotalEl.innerText = formatPrice(subtotal);
    }

    goToCheckout() {
        if (this.cart.length === 0) {
            alert('Giỏ hàng của bạn đang trống!');
            return;
        }
        window.location.href = 'checkout.html';
    }
}

const cartController = new CartController();
document.addEventListener('DOMContentLoaded', () => cartController.init());
export default cartController;
