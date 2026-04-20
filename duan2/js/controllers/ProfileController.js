import { baseController } from "./BaseController.js";
import authController from "./AuthController.js";
import UserModel from "../models/UserModel.js";
import OrderModel from "../models/OrderModel.js";

class ProfileController {
  constructor() {
    this.user = null;

    // Các phần tử UI
    this.displayUsername = document.getElementById("displayUsername");
    this.displayEmail = document.getElementById("displayEmail");
    this.avatarInitial = document.getElementById("avatarInitial");

    this.profileForm = document.querySelector(".profile-content form");
    this.profileNameInput = document.getElementById("profile-name");
    this.profileEmailInput = document.getElementById("profile-email");
    this.profilePhoneInput = document.getElementById("profile-phone");
    this.profileAddressInput = document.getElementById("profile-address");

    this.navLinks = document.querySelectorAll(".profile-nav-link");
    this.contentPanes = document.querySelectorAll(".content-pane");
    this.orderTableBody = document.querySelector(".order-table tbody");
    this.statCards = document.querySelectorAll(".stat-card p");

    // Các phần tử trong tab Bảo mật
    this.securityForm = document.querySelector("#security form");
    this.currentPwInput = document.getElementById("current-pw");
    this.newPwInput = document.getElementById("new-pw");
    this.confirmPwInput = document.getElementById("confirm-new-pw");
    this.adminLinkItem = document.getElementById("adminLinkItem");
  }

  async init() {
    this.user = JSON.parse(localStorage.getItem("weddingUser"));
    if (!this.user || (!this.user._id && !this.user.id)) {
      window.location.href = "login.html";
      return;
    }

    this.loadUserData();
    this.showAdminLink();
    this.setupEventListeners();

    // Đăng ký các phương thức toàn cục cho nút bấm TRƯỚC khi load dữ liệu
    window.openOrderDetails = (id) => this.openOrderDetails(id);
    window.cancelOrder = (id) => this.handleCancelOrder(id);
    window.closeAdminModal = () => this.closeModal();

    await this.loadOrderHistory();
  }

  setupEventListeners() {
    // Chuyển đổi tab công cụ
    this.navLinks.forEach((link) => {
      const tabId = link.getAttribute("data-tab");
      if (tabId) {
        link.addEventListener("click", () => {
          this.switchTab(tabId);
        });
      }
    });

    // Form Cập nhật hồ sơ
    if (this.profileForm) {
      this.profileForm.addEventListener("submit", (e) =>
        this.saveProfileData(e),
      );
    }

    // Form Bảo mật (Đổi mật khẩu)
    if (this.securityForm) {
      this.securityForm.addEventListener("submit", (e) =>
        this.handlePasswordChange(e),
      );
    }

    // Liên kết Đăng xuất
    const logoutLink = document.querySelector(".logout-link");
    if (logoutLink) {
      logoutLink.addEventListener("click", (e) => {
        e.preventDefault();
        authController.handleLogout();
      });
    }

    // Đóng modal khi nhấn ra ngoài vùng nội dung
    const modalOverlay = document.getElementById("orderDetailModal");
    if (modalOverlay) {
      modalOverlay.addEventListener("click", (e) => {
        if (e.target === modalOverlay) this.closeModal();
      });
    }
  }

  loadUserData() {
    if (this.profileNameInput)
      this.profileNameInput.value = this.user.name || "";
    if (this.profileEmailInput)
      this.profileEmailInput.value = this.user.email || "";
    if (this.profilePhoneInput)
      this.profilePhoneInput.value = this.user.phone || "";
    if (this.profileAddressInput)
      this.profileAddressInput.value = this.user.address || "";

    if (this.displayUsername) this.displayUsername.textContent = this.user.name;
    if (this.displayEmail) this.displayEmail.textContent = this.user.email;
    if (this.avatarInitial)
      this.avatarInitial.textContent = this.user.name
        ? this.user.name.charAt(0).toUpperCase()
        : "U";
  }

  showAdminLink() {
    if (!this.adminLinkItem) return;
    if (this.user && this.user.role === "admin") {
      this.adminLinkItem.style.display = "list-item";
    } else {
      this.adminLinkItem.style.display = "none";
    }
  }

  switchTab(tabId) {
    this.navLinks.forEach((link) => link.classList.remove("active"));
    this.contentPanes.forEach((pane) => pane.classList.remove("active"));

    const targetPane = document.getElementById(tabId);
    const targetLink = Array.from(this.navLinks).find(
      (link) => link.getAttribute("data-tab") === tabId,
    );

    if (targetPane) targetPane.classList.add("active");
    if (targetLink) targetLink.classList.add("active");
  }

  async loadOrderHistory() {
    if (!this.orderTableBody) return;
    const uId = this.user._id || this.user.id;
    console.log("Đang tải đơn hàng cho UserId:", uId);
    const orders = await OrderModel.getOrdersByUserId(uId);
    this.orders = orders; 
    console.log("Tìm thấy", orders.length, "đơn hàng.");

    // Cập nhật các thông số thống kê
    if (this.statCards.length >= 3) {
      this.statCards[0].innerText = String(orders.length).padStart(2, "0");
      this.statCards[1].innerText = String(
        orders.filter((o) => o.status === "Hoàn thành").length,
      ).padStart(2, "0");
      this.statCards[2].innerText = String(
        orders.filter(
          (o) => o.status === "Đang giao" || o.status === "Đang xử lý",
        ).length,
      ).padStart(2, "0");
    }

    if (orders.length === 0) {
      this.orderTableBody.innerHTML =
        '<tr><td colspan="5" style="text-align: center; padding: 30px;">Bạn chưa có đơn hàng nào.</td></tr>';
      return;
    }

    this.orderTableBody.innerHTML = orders
      .map((order) => {
        const date = new Date(order.createdAt).toLocaleDateString("vi-VN");
        const total =
          order.totalPrice ||
          order.items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0,
          );

        let statusClass = "status-pending";
        if (order.status === "Hoàn thành") statusClass = "status-completed";
        else if (order.status === "Đang giao") statusClass = "status-shipped";
        else if (order.status === "Đã hủy") statusClass = "status-cancelled";

        return `
                <tr>
                    <td data-label="Mã đơn hàng">#BW-${(order._id || order.id).substring((order._id || order.id).length - 6).toUpperCase()}</td>
                    <td data-label="Ngày đặt">${date}</td>
                    <td data-label="Trạng thái"><span class="status-badge ${statusClass}">${order.status}</span></td>
                    <td data-label="Tổng tiền">${formatPrice(total)}</td>
                    <td data-label="Thao tác" style="text-align: right; display: flex; gap: 5px; justify-content: flex-end;">
                        <button class="btn-detail" onclick="openOrderDetails('${order._id || order.id}')">Chi tiết</button>
                        ${order.status === "Chờ xác nhận" ? `<button class="btn-detail" style="background: #f44336;" onclick="cancelOrder('${order._id || order.id}')">Hủy đơn</button>` : ""}
                    </td>
                </tr>
            `;
      })
      .join("");
  }

  openOrderDetails(orderId) {
    const order = this.orders.find((o) => (o._id || o.id) === orderId);
    if (!order) return;

    const modal = document.getElementById("orderDetailModal");
    const title = document.getElementById("orderDetailTitle");
    const content = modal.querySelector(".order-detail-content");

    title.innerText = `Chi Tiết Đơn Hàng #BW-${(order._id || order.id).substring((order._id || order.id).length - 6).toUpperCase()}`;

    const subtotal =
      order.totalPrice ||
      order.items.reduce((s, i) => s + i.price * i.quantity, 0);

    content.innerHTML = `
            <div class="order-detail-grid">
                <div class="detail-info-section">
                    <h4>Thông Tin Giao Hàng</h4>
                    <p><strong>Người nhận:</strong> ${order.customerName || this.user.name}</p>
                    <p><strong>Điện thoại:</strong> ${order.customerPhone || "N/A"}</p>
                    <p><strong>Địa chỉ:</strong> ${order.customerAddress || "N/A"}</p>
                    <p><strong>Ghi chú:</strong> ${order.note || "Không có"}</p>
                    <p><strong>Trình trạng:</strong> <span class="status-badge">${order.status}</span></p>
                </div>
                <div class="detail-items-section">
                    <h4>Sản Phẩm</h4>
                    <div class="order-detail-items">
                        ${order.items
                          .map(
                            (item) => `
                            <div class="detail-item-row">
                                <img src="assets/${item.productId?.images?.[0] || "default.png"}" alt="product">
                                <div class="item-info">
                                    <h5>${item.productId?.name || "Sản phẩm"}</h5>
                                    <p>Size: ${item.size} | SL: ${item.quantity}</p>
                                    <span class="item-price">${(item.price * item.quantity).toLocaleString("vi-VN")} ₫</span>
                                </div>
                            </div>
                        `,
                          )
                          .join("")}
                    </div>
                    <div class="order-detail-footer">
                        <div class="footer-row">
                            <span>Tạm tính:</span>
                            <span>${subtotal.toLocaleString("vi-VN")} ₫</span>
                        </div>
                        <div class="footer-row">
                            <span>Phí vận chuyển:</span>
                            <span>Miễn phí</span>
                        </div>
                        <div class="footer-row total">
                            <span>Tổng thanh toán:</span>
                            <span>${subtotal.toLocaleString("vi-VN")} ₫</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    
    // Thêm nút hủy đơn vào modal nếu trạng thái là chờ xác nhận
    if (order.status === "Chờ xác nhận") {
        const footer = content.querySelector(".order-detail-footer");
        const cancelBtn = document.createElement("button");
        cancelBtn.className = "btn auth-btn";
        cancelBtn.style.marginTop = "20px";
        cancelBtn.style.background = "#f44336";
        cancelBtn.style.width = "100%";
        cancelBtn.innerText = "HỦY ĐƠN HÀNG NÀY";
        cancelBtn.onclick = () => this.handleCancelOrder(order._id || order.id);
        content.querySelector(".detail-items-section").appendChild(cancelBtn);
    }

    modal.classList.add("active");
  }

  closeModal() {
    const modal = document.getElementById("orderDetailModal");
    if (modal) modal.classList.remove("active");
  }

  async saveProfileData(event) {
    event.preventDefault();

    const updateData = {
      name: this.profileNameInput.value,
      phone: this.profilePhoneInput.value,
      address: this.profileAddressInput.value,
    };

    try {
      const uId = this.user._id || this.user.id;
      const updatedUser = await UserModel.updateUser(uId, updateData);
      this.user = updatedUser;
      localStorage.setItem("weddingUser", JSON.stringify(this.user));

      this.loadUserData();
      alert("Thông tin cá nhân đã được cập nhật thành công!");
    } catch (error) {
      alert("Cập nhật thất bại. Vui lòng thử lại sau!");
      console.error(error);
    }
  }

  async handlePasswordChange(event) {
    event.preventDefault();

    const currentPw = this.currentPwInput.value;
    const newPw = this.newPwInput.value;
    const confirmPw = this.confirmPwInput.value;

    try {
      // Lấy dữ liệu người dùng mới nhất từ DB để xác thực mật khẩu chính xác
      const uId = this.user._id || this.user.id;
      const freshUser = await UserModel.getUserById(uId);
      if (!freshUser) {
        alert("Không thể xác thực thông tin người dùng!");
        return;
      }

      // Kiểm tra các điều kiện cơ bản
      if (currentPw !== freshUser.password) {
        alert("Mật khẩu hiện tại không chính xác!");
        return;
      }

      if (newPw.length < 6) {
        alert("Mật khẩu mới phải có ít nhất 6 ký tự!");
        return;
      }

      if (newPw !== confirmPw) {
        alert("Xác nhận mật khẩu mới không khớp!");
        return;
      }

      const updatedUser = await UserModel.updateUser(uId, {
        password: newPw,
      });
      this.user = updatedUser;
      localStorage.setItem("weddingUser", JSON.stringify(this.user));

      this.securityForm.reset();
      alert("Mật khẩu đã được thay đổi thành công!");
    } catch (error) {
      alert("Thay đổi mật khẩu thất bại. Vui lòng thử lại sau!");
      console.error(error);
    }
  }

  async handleCancelOrder(orderId) {
    if (!orderId) {
        console.error("Không nhận được orderId để hủy");
        return;
    }
    
    if (!confirm("Bạn có chắc chắn muốn hủy đơn hàng này không?")) return;

    try {
      console.log("Đang yêu cầu hủy đơn hàng ID:", orderId);
      await OrderModel.updateOrder(orderId, { status: "Đã hủy" });
      alert("Đơn hàng của bạn đã được hủy thành công!");
      
      // Đóng modal chi tiết nếu đang mở
      this.closeModal();
      
      // Tải lại dữ liệu lịch sử
      await this.loadOrderHistory();
    } catch (error) {
      console.error("Lỗi chi tiết khi hủy đơn:", error);
      alert("Hủy đơn hàng thất bại: " + (error.message || "Vui lòng thử lại sau!"));
    }
  }
}

const profileController = new ProfileController();
document.addEventListener("DOMContentLoaded", () => profileController.init());
export default profileController;
