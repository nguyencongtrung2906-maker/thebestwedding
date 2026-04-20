import { baseController } from "./BaseController.js";
import OrderModel from "../models/OrderModel.js";

class CheckoutController {
    constructor() {
        this.cart = [];
        this.summaryItems = document.getElementById('summaryItems');
        this.summarySubtotal = document.getElementById('summarySubtotal');
        this.summaryTotal = document.getElementById('summaryTotal');
        this.checkoutForm = document.getElementById('checkoutForm');
        this.successOverlay = document.getElementById('orderSuccess');
    }

    init() {
        this.cart = baseController.getCart();
        if (this.cart.length === 0) {
            alert('Giỏ hàng của bạn đang trống!');
            window.location.href = 'products.html';
            return;
        }

        this.renderSummary();
        this.prefillUserData();
        this.setupEventListeners();
    }

    setupEventListeners() {
        const checkoutBtnFinal = document.querySelector('.checkout-btn-final');
        if (checkoutBtnFinal) {
            checkoutBtnFinal.addEventListener('click', () => this.processOrder());
        }
    }

    prefillUserData() {
        const user = JSON.parse(localStorage.getItem('weddingUser'));
        if (user) {
            if (document.getElementById('checkoutName')) document.getElementById('checkoutName').value = user.name || '';
            if (document.getElementById('checkoutEmail')) document.getElementById('checkoutEmail').value = user.email || '';
            if (document.getElementById('checkoutPhone')) document.getElementById('checkoutPhone').value = user.phone || '';
            if (document.getElementById('checkoutAddress')) document.getElementById('checkoutAddress').value = user.address || '';
        }
    }

    renderSummary() {
        if (!this.summaryItems) return;

        this.summaryItems.innerHTML = this.cart.map(item => `
            <div class="summary-item">
                <div class="item-info">
                    <span class="item-name">${item.name}</span>
                    <span class="item-meta">Size: ${item.size} | SL: ${item.qty}</span>
                </div>
                <span class="item-price">${(item.price * item.qty).toLocaleString('vi-VN')} ₫</span>
            </div>
        `).join('');

        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        if (this.summarySubtotal) this.summarySubtotal.innerText = `${subtotal.toLocaleString('vi-VN')} ₫`;
        if (this.summaryTotal) this.summaryTotal.innerText = `${subtotal.toLocaleString('vi-VN')} ₫`;
    }

    async processOrder() {
        // 1. Kiểm tra Đăng nhập
        const user = JSON.parse(localStorage.getItem('weddingUser'));
        if (!user || !user._id) {
            alert('Bạn cần đăng nhập để thực hiện đặt hàng!');
            window.location.href = 'login.html';
            return;
        }

        // 2. Kiểm tra các trường bắt buộc
        const required = ['checkoutName', 'checkoutPhone', 'checkoutEmail', 'checkoutAddress'];
        for (let id of required) {
            const el = document.getElementById(id);
            if (!el || !el.value) {
                alert('Vui lòng điền đầy đủ thông tin giao hàng!');
                if (el) el.focus();
                return;
            }
        }

        const checkoutBtn = document.querySelector('.checkout-btn-final');
        const originalText = checkoutBtn.innerText;

        try {
            // 3. Hiển thị trạng thái đang tải
            checkoutBtn.disabled = true;
            checkoutBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> ĐANG XỬ LÝ...';

            // 4. Chuẩn bị dữ liệu đơn hàng
            const note = document.getElementById('checkoutNote')?.value || "";
            const orderData = {
                userId: user._id,
                items: this.cart.map(item => ({
                    productId: item.id,
                    size: item.size,
                    quantity: item.qty,
                    price: item.price
                })),
                note: note,
                customerName: document.getElementById('checkoutName').value,
                customerPhone: document.getElementById('checkoutPhone').value,
                customerAddress: document.getElementById('checkoutAddress').value,
                totalPrice: this.cart.reduce((sum, item) => sum + (item.price * item.qty), 0)
            };

            // 5. Gửi lên Backend
            const result = await OrderModel.createOrder(orderData);
            
            // 6. Xử lý thành công
            const orderIdEl = document.getElementById('orderID');
            if (orderIdEl) {
                // Tạo một mã đơn hàng đẹp từ ID MongoDB hoặc sử dụng mã tùy chỉnh
                const shortId = result._id ? result._id.substring(result._id.length - 6).toUpperCase() : Math.random().toString(36).substr(2, 6).toUpperCase();
                orderIdEl.innerText = `#BW-${shortId}`;
            }

            if (this.successOverlay) {
                this.successOverlay.classList.add('active');
                // Cuộn lên đầu trang để đảm bảo modal hiển thị
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            // 7. Xóa giỏ hàng
            localStorage.removeItem('weddingCart');
            if (window.baseController) {
                window.baseController.updateCartCount();
            }

        } catch (error) {
            console.error(error);
            alert('Đặt hàng thất bại. Vui lòng kiểm tra lại kết nối hoặc thử lại sau!');
            checkoutBtn.disabled = false;
            checkoutBtn.innerText = originalText;
        }
    }
}

const checkoutController = new CheckoutController();
document.addEventListener('DOMContentLoaded', () => checkoutController.init());
export default checkoutController;
