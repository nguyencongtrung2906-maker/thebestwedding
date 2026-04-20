import ProductModel from "../models/ProductModel.js";
import CategoryModel from "../models/CategoryModel.js";
import UserModel from "../models/UserModel.js";
import OrderModel from "../models/OrderModel.js";
import { baseController } from "./BaseController.js";

class AdminController {
  constructor() {
    this.products = [];
    this.categories = [];
    this.orders = [];
    this.users = [];

    // Các phần tử UI
    this.panes = document.querySelectorAll(".admin-pane");
    this.navLinks = document.querySelectorAll(".admin-nav-link");
    this.pageTitle = document.getElementById("pageTitle");

    // Các phần tử Modal
    this.productModal = document.getElementById("productModal");
    this.categoryModal = document.getElementById("categoryModal");
    this.orderDetailModal = document.getElementById("orderDetailModal");
    this.customerOrdersModal = document.getElementById("customerOrdersModal");
  }

  async init() {
    // Đăng ký các phương thức toàn cục NGAY LẬP TỨC để đảm bảo UI phản hồi nhanh
    this.exposeGlobals();

    this.setupEventListeners();

    try {
      await this.loadAllData();
      this.renderDashboard();
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu admin:", error);
    }
  }

  exposeGlobals() {
    window.switchAdminTab = (tab) => this.switchTab(tab);
    window.openProductModal = (id) => this.openProductModal(id);
    window.openCategoryModal = (id) => this.openCategoryModal(id);
    window.saveProduct = (e) => this.saveProduct(e);
    window.saveCategory = (e) => this.saveCategory(e);
    window.closeAdminModal = () => this.closeModals();
    window.closeProductModal = () => this.closeModals();
    window.closeCategoryModal = () => this.closeModals();
    window.deleteProduct = (id) => this.handleDeleteProduct(id);
    window.deleteCategory = (id) => this.handleDeleteCategory(id);
    window.openOrderDetailModal = (id) => this.openOrderDetailModal(id);
    window.updateOrderStatus = (id, status) =>
      this.handleUpdateOrderStatus(id, status);

    // Mới: Quản lý Size và Ảnh
    window.addSizeToForm = () => this.addSizeToForm();
    window.removeSizeRow = (btn) => this.removeSizeRow(btn);
    window.triggerImageUpload = (id) => document.getElementById(id || "prodImgFile")?.click();
    window.handleImageSelection = (input, targetId, spanId) => this.handleImageSelection(input, targetId, spanId);
    window.viewCustomerOrders = (id) => this.openCustomerOrdersModal(id);
    window.closeCustomerModal = () => this.closeModals();
  }

  handleImageSelection(input, targetId = "prodImg", spanId = "chosenFileName") {
    if (input.files && input.files[0]) {
      const fileName = input.files[0].name;
      document.getElementById(spanId).innerText = fileName;
      document.getElementById(targetId).value = fileName; // Lưu tạm tên file
    }
  }

  addSizeToForm(size = "", stock = 0) {
    const list = document.getElementById("formInventoryList");
    if (!list) return;

    const tr = document.createElement("tr");
    tr.innerHTML = `
        <td>
            <select class="status-select" style="width: 100%;" name="size">
                <option value="S" ${size === "S" ? "selected" : ""}>S</option>
                <option value="M" ${size === "M" ? "selected" : ""}>M</option>
                <option value="L" ${size === "L" ? "selected" : ""}>L</option>
                <option value="XL" ${size === "XL" ? "selected" : ""}>XL</option>
            </select>
        </td>
        <td>
            <input type="number" class="status-select" style="width: 100%;" value="${stock}" min="0" name="stock">
        </td>
        <td>
            <button type="button" class="btn-sm btn-delete" onclick="removeSizeRow(this)">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </td>
    `;
    list.appendChild(tr);
  }

  removeSizeRow(button) {
    button.closest("tr").remove();
  }

  async loadAllData() {
    try {
      const [products, categories, orders, users] = await Promise.all([
        ProductModel.getAllProducts(),
        CategoryModel.getAllCategories(),
        OrderModel.getAllOrders(),
        UserModel.getAllUsers(),
      ]);
      this.products = products || [];
      this.categories = categories || [];
      this.orders = orders || [];
      this.users = users || [];
    } catch (err) {
      console.error("Không thể lấy dữ liệu từ server:", err);
    }
  }

  setupEventListeners() {
    // Chuyển đổi Tab bằng Event Listener (bổ sung cho onclick)
    this.navLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        const tabId = link.dataset.tab;
        if (tabId) {
          e.preventDefault();
          this.switchTab(tabId);
        }
      });
    });
  }

  switchTab(tabId) {
    if (!tabId) return;

    this.panes.forEach((pane) => {
      pane.classList.remove("active");
      pane.style.display = "none";
    });
    this.navLinks.forEach((link) => link.classList.remove("active"));

    const targetPane = document.getElementById(`pane-${tabId}`);
    const targetLink = Array.from(this.navLinks).find(
      (l) => l.dataset.tab === tabId
    );

    if (targetPane) {
      targetPane.classList.add("active");
      targetPane.style.display = "block";
    }
    if (targetLink) targetLink.classList.add("active");

    // Cập nhật Tiêu đề Header
    const titles = {
      dashboard: "Tổng Quan Hệ Thống",
      products: "Quản Lý Sản Phẩm",
      categories: "Quản Lý Danh Mục",
      orders: "Danh Sách Đơn Hàng",
      customers: "Danh Sách Khách Hàng",
    };
    if (this.pageTitle) this.pageTitle.innerText = titles[tabId] || "Quản Trị";

    // Hiển thị nội dung riêng cho từng Tab với try-catch an toàn
    try {
      if (tabId === "products") this.renderProducts();
      if (tabId === "categories") this.renderCategories();
      if (tabId === "orders") this.renderOrders();
      if (tabId === "customers") this.renderCustomers();
      if (tabId === "dashboard") this.renderDashboard();
    } catch (err) {
      console.error(`Lỗi khi render tab ${tabId}:`, err);
    }
  }

  renderDashboard() {
    const safeOrders = this.orders || [];
    const totalSales = safeOrders
      .filter((o) => o && o.status === "Hoàn thành") // Chỉ doanh thu Đã hoàn thành
      .reduce((sum, o) => {
        const total = o.totalPrice || (o.items || []).reduce((s, i) => s + (i.price || 0) * (i.quantity || 0), 0);
        return sum + total;
      }, 0);

    // Cập nhật Thống kê
    const statValues = document.querySelectorAll(".admin-stat-card p");
    if (statValues.length >= 4) {
      statValues[0].innerText = `${totalSales.toLocaleString("vi-VN")} ₫`;
      statValues[1].innerText = safeOrders.filter(
        (o) => o && o.status === "Chờ xác nhận"
      ).length;
      statValues[2].innerText = (this.users || []).length;
      statValues[3].innerText = (this.products || []).length;
    }

    // Đơn hàng gần đây
    const dashboardTableBody = document.querySelector("#pane-dashboard tbody");
    if (dashboardTableBody && safeOrders.length > 0) {
      const recent = [...safeOrders]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 5);
      dashboardTableBody.innerHTML = recent
        .map((o) => {
          if (!o || !o._id) return "";
          const customerName =
            o.customerName ||
            (this.users || []).find((u) => u._id === o.userId)?.name ||
            "Khách vãng lai";
          const items = o.items || [];
          const total = o.totalPrice || items.reduce((s, i) => s + (i.price || 0) * (i.quantity || 0), 0);
          return `
                    <tr>
                        <td>#BW-${o._id.substring(o._id.length - 6).toUpperCase()}</td>
                        <td>${this.getCustomerName(o)}</td>
                        <td>${items[0]?.productId?.name || "Sản phẩm..."} ${items.length > 1 ? `(+${items.length - 1})` : ""}</td>
                        <td>${new Date(o.createdAt || Date.now()).toLocaleDateString("vi-VN")}</td>
                        <td><span class="status-badge status-${this.getStatusKey(o.status)}">${o.status || "Chờ xử lý"}</span></td>
                        <td>${(total || 0).toLocaleString("vi-VN")} ₫</td>
                    </tr>
                `;
        })
        .join("");
    }
  }

  getStatusKey(status) {
    const map = {
      "Chờ xác nhận": "pending",
      "Đang xử lý": "processing",
      "Đang giao": "shipping",
      "Hoàn thành": "completed",
      "Đã hủy": "cancelled",
    };
    return map[status] || "pending";
  }

  // Helper để lấy tên khách hàng từ đơn hàng một cách ổn định nhất
  getCustomerName(order) {
    if (!order) return "Khách vãng lai";

    // 1. Ưu tiên tên khách hàng được nhập lúc checkout (trong db.json thường là customerName)
    if (order.customerName) return order.customerName;

    // 2. Nếu userId là một object (do populate hoặc gán trực tiếp)
    if (order.userId && typeof order.userId === "object" && order.userId.name) {
      return order.userId.name;
    }

    // 3. Nếu userId là ID chuỗi, thực hiện tra cứu trong danh sách người dùng
    if (order.userId) {
      const user = this.users.find(u => u._id === order.userId || u.id === order.userId);
      if (user) return user.name;
    }

    return "Khách vãng lai";
  }

  renderProducts() {
    const list = document.getElementById("adminProductList");
    if (!list) return;
    const safeProducts = this.products || [];
    list.innerHTML = safeProducts
      .map((p) => {
        if (!p) return "";
        const variants = p.variants || [];
        const totalStock = variants.reduce((s, v) => s + (v.stock || 0), 0);
        const categoryName = p.categoryId?.name || p.category || "N/A";
        const images = p.images || [];
        const imgSrc = images[0] ? `assets/${images[0]}` : "https://via.placeholder.com/40";
        
        return `
                <tr>
                    <td>#${p._id.substring(p._id.length - 6).toUpperCase()}</td>
                    <td><img src="${imgSrc}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;" src="${imgSrc}" onerror="handleImageError(this)"></td>
                    <td><strong>${p.name || "Không tên"}</strong></td>
                    <td>${categoryName}</td>
                    <td>${formatPrice(p.price || 0)}</td>
                    <td>${totalStock}</td>
                    <td>${new Date(p.createdAt || Date.now()).toLocaleDateString("vi-VN")}</td>
                    <td>
                        <button class="btn-sm btn-edit" title="Sửa" onclick="openProductModal('${p._id}')"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn-sm btn-delete" title="Xóa" style="background: #ffebee; color: #d32f2f;" onclick="deleteProduct('${p._id}')"><i class="fa-solid fa-trash"></i></button>
                    </td>
                </tr>
            `;
      })
      .join("");
  }

  renderCategories() {
    const list = document.getElementById("adminCategoryList");
    if (!list) return;
    const safeCategories = this.categories || [];
    const safeProducts = this.products || [];
    list.innerHTML = safeCategories
      .map((c) => {
        if (!c || !c._id) return "";
        const count = safeProducts.filter(
          (p) => p && (p.categoryId?._id === c._id || (typeof p.categoryId === "string" && p.categoryId === c._id) || p.category === c.name)
        ).length;
        return `
            <tr>
                <td>#${c._id.substring(c._id.length - 4).toUpperCase()}</td>
                <td><strong>${c.name || "N/A"}</strong></td>
                <td>${count}</td>
                <td><span class="status-badge status-active">Đang hiện</span></td>
                <td>
                    <button class="btn-sm btn-edit" onclick="openCategoryModal('${c._id}')"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn-sm btn-delete" style="background: #ffebee; color: #d32f2f;" onclick="deleteCategory('${c._id}')"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `;
      })
      .join("");
  }

  // Xử lý Modal
  closeModals() {
    document
      .querySelectorAll(".admin-modal-overlay")
      .forEach((m) => m.classList.remove("active"));
  }

  openProductModal(id = null) {
    const modal = document.getElementById("productModal");
    const title = document.getElementById("productModalTitle");
    const form = document.getElementById("productForm");
    const inventoryList = document.getElementById("formInventoryList");
    if (!modal || !form) return;

    // Reset inventory list
    if (inventoryList) inventoryList.innerHTML = "";

    // Đổ dữ liệu Danh mục vào Select
    const catSelect = document.getElementById("prodCategory");
    if (catSelect) {
      catSelect.innerHTML = (this.categories || [])
        .map((c) => `<option value="${c._id}">${c.name}</option>`)
        .join("");
    }

    if (id) {
      title.innerText = "Chỉnh Sửa Sản Phẩm";
      const p = (this.products || []).find((item) => item._id === id);
      if (p) {
        form.dataset.id = id;
        document.getElementById("prodName").value = p.name || "";
        document.getElementById("prodPrice").value = p.price || 0;
        
        // Cập nhật 3 ảnh
        const imgs = p.images || [];
        document.getElementById("prodImg").value = imgs[0] || "";
        document.getElementById("chosenFileName").innerText = imgs[0] || "Chưa chọn file";
        
        document.getElementById("prodImg2").value = imgs[1] || "";
        document.getElementById("chosenFileName2").innerText = imgs[1] || "Chưa chọn file";
        
        document.getElementById("prodImg3").value = imgs[2] || "";
        document.getElementById("chosenFileName3").innerText = imgs[2] || "Chưa chọn file";
        
        document.getElementById("prodCategory").value = p.categoryId?._id || p.categoryId || "";
        
        // Map Database value back to UI value
        const genderVal = p.gender === "nữ" ? "nu" : (p.gender === "cặp đôi" ? "couple" : "nam");
        document.getElementById("prodGender").value = genderVal;
        
        document.getElementById("prodDesc").value = p.description || "";

        // Tải các size hiện có
        if (p.variants && p.variants.length > 0) {
            p.variants.forEach(v => this.addSizeToForm(v.size, v.stock));
        } else {
            this.addSizeToForm("M", 10); // Mặc định nếu không có
        }
      }
    } else {
      title.innerText = "Thêm Sản Phẩm Mới";
      form.reset();
      delete form.dataset.id;
      document.getElementById("chosenFileName").innerText = "Chưa chọn file";
      document.getElementById("prodImg").value = "";
      
      document.getElementById("chosenFileName2").innerText = "Chưa chọn file";
      document.getElementById("prodImg2").value = "";
      
      document.getElementById("chosenFileName3").innerText = "Chưa chọn file";
      document.getElementById("prodImg3").value = "";
      this.addSizeToForm("M", 10);
    }
    modal.classList.add("active");
  }

  async saveProduct(event) {
    event.preventDefault();
    const form = event.target;
    const id = form.dataset.id;

    // Thu thập variants từ table
    const variants = [];
    const rows = document.querySelectorAll("#formInventoryList tr");
    rows.forEach(row => {
        const size = row.querySelector("select[name='size']").value;
        const stock = Number(row.querySelector("input[name='stock']").value);
        variants.push({ size, stock });
    });

    // Bộ lọc giới tính thông minh (nu -> nữ, couple -> cặp đôi)
    const genderMap = {
        "nu": "nữ",
        "nữ": "nữ",
        "couple": "cặp đôi",
        "cặp đôi": "cặp đôi",
        "nam": "nam"
    };
    const rawGender = document.getElementById("prodGender").value;
    const finalGender = genderMap[rawGender] || "nam";

    const data = {
      name: document.getElementById("prodName").value,
      price: Number(document.getElementById("prodPrice").value),
      images: [
        document.getElementById("prodImg").value,
        document.getElementById("prodImg2").value,
        document.getElementById("prodImg3").value
      ].filter(img => img !== ""),
      categoryId: document.getElementById("prodCategory").value,
      gender: finalGender,
      description: document.getElementById("prodDesc").value,
      variants: variants
    };

    try {
      if (id) {
        await ProductModel.updateProduct(id, data);
      } else {
        await ProductModel.createProduct(data);
      }
      alert("Lưu sản phẩm thành công!");
      this.closeModals();
      await this.init();
    } catch (error) {
      console.error("Lỗi khi lưu sản phẩm:", error);
      // Hiển thị thông báo lỗi chi tiết từ server nếu có
      const errorMsg = error.response ? await error.response.json() : null;
      alert(`Lỗi khi lưu sản phẩm: ${errorMsg?.message || error.message || "Không xác định"}`);
    }
  }

  async handleDeleteProduct(id) {
    if (confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) {
      try {
        await ProductModel.deleteProduct(id);
        alert("Đã xóa sản phẩm!");
        await this.loadAllData();
        this.renderProducts();
      } catch (error) {
        alert("Lỗi khi xóa sản phẩm!");
      }
    }
  }

  openCategoryModal(id = null) {
    const modal = document.getElementById("categoryModal");
    const title = document.getElementById("categoryModalTitle");
    const form = document.getElementById("categoryForm");
    if (!modal || !form) return;

    if (id) {
      title.innerText = "Chỉnh Sửa Danh Mục";
      const c = (this.categories || []).find((item) => item._id === id);
      if (c) {
        form.dataset.id = id;
        document.getElementById("catName").value = c.name || "";
      }
    } else {
      title.innerText = "Thêm Danh Mục Mới";
      form.reset();
      delete form.dataset.id;
    }
    modal.classList.add("active");
  }

  async saveCategory(event) {
    event.preventDefault();
    const form = event.target;
    const id = form.dataset.id;

    const data = {
      name: document.getElementById("catName").value,
    };

    try {
      if (id) {
        await CategoryModel.updateCategory(id, data);
      } else {
        await CategoryModel.createCategory(data);
      }
      alert("Lưu danh mục thành công!");
      this.closeModals();
      await this.init();
      if (typeof this.renderCategories === "function") this.renderCategories();
    } catch (error) {
      console.error("Lỗi khi lưu danh mục:", error);
      const errorMsg = error.response ? await error.response.json() : null;
      alert(`Lỗi khi lưu danh mục: ${errorMsg?.message || error.message || "Không xác định"}`);
    }
  }

  async handleDeleteCategory(id) {
    // Tìm danh mục để lấy tên (phòng trường hợp so khớp bằng tên)
    const category = (this.categories || []).find(c => c._id === id);
    if (!category) return;

    // Kiểm tra xem có sản phẩm nào thuộc danh mục này không
    const hasProducts = (this.products || []).some(p => 
      p && (
        p.categoryId?._id === id || 
        (typeof p.categoryId === "string" && p.categoryId === id) ||
        p.category === category.name
      )
    );

    if (hasProducts) {
      alert("Không thể xóa danh mục này vì vẫn còn sản phẩm thuộc danh mục. Vui lòng xóa sản phẩm hoặc đổi danh mục cho sản phẩm trước khi xóa danh mục này.");
      return;
    }

    if (confirm("Bạn có chắc chắn muốn xóa danh mục này?")) {
      try {
        await CategoryModel.deleteCategory(id);
        alert("Đã xóa danh mục thành công!");
        await this.loadAllData();
        this.renderCategories();
      } catch (error) {
        console.error("Lỗi khi xóa danh mục:", error);
        alert("Lỗi khi xóa danh mục!");
      }
    }
  }

  renderOrders() {
    const list = document.querySelector("#pane-orders tbody");
    if (!list) return;
    const safeOrders = this.orders || [];
    list.innerHTML = safeOrders
      .map((o) => {
        if (!o || !o._id) return "";
        const customerName = o.customerName || (this.users || []).find((u) => u._id === o.userId)?.name || "Khách hàng";
        const items = o.items || [];
        const total = o.totalPrice || items.reduce((s, i) => s + (i.price || 0) * (i.quantity || 0), 0);
        
        const statuses = ["Chờ xác nhận", "Đang xử lý", "Đang giao", "Hoàn thành", "Đã hủy"];
        const statusOptions = statuses.map(s => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s}</option>`).join("");
        const statusKey = this.getStatusKey(o.status || "Chờ xác nhận");

        return `
                <tr>
                    <td>#BW-${o._id.substring(o._id.length - 6).toUpperCase()}</td>
                    <td><strong>${this.getCustomerName(o)}</strong></td>
                    <td>${new Date(o.createdAt || Date.now()).toLocaleDateString("vi-VN")}</td>
                    <td>${(total || 0).toLocaleString("vi-VN")} ₫</td>
                    <td>
                        <select class="status-select status-${statusKey}" onchange="this.className = 'status-select status-' + (this.value === 'Chờ xác nhận' ? 'pending' : this.value === 'Đang xử lý' ? 'processing' : this.value === 'Đang giao' ? 'shipping' : this.value === 'Hoàn thành' ? 'completed' : 'cancelled'); updateOrderStatus('${o._id}', this.value)" style="padding: 8px 45px 8px 18px; font-size: 13px; min-width: 140px;">
                            ${statusOptions}
                        </select>
                    </td>
                    <td><button class="btn-sm btn-edit" onclick="openOrderDetailModal('${o._id}')"><i class="fa-solid fa-eye"></i> Chi tiết</button></td>
                </tr>
            `;
      })
      .join("");
  }

  async openOrderDetailModal(id) {
    const order = (this.orders || []).find((o) => o._id === id);
    if (!order) return;

    const modal = document.getElementById("orderDetailModal");
    const container = modal.querySelector(".admin-modal-body");
    if (!modal || !container) return;

    const customerName = order.customerName || (this.users || []).find((u) => u._id === order.userId)?.name || "N/A";
    const items = order.items || [];
    const total = order.totalPrice || items.reduce((s, i) => s + (i.price || 0) * (i.quantity || 0), 0);

    const statuses = ["Chờ xác nhận", "Đang xử lý", "Đang giao", "Hoàn thành", "Đã hủy"];
    const statusOptions = statuses.map(s => `<option value="${s}" ${order.status === s ? "selected" : ""}>${s}</option>`).join("");
    const statusKey = this.getStatusKey(order.status || "Chờ xác nhận");

    container.innerHTML = `
        <div class="detail-row">
            <span class="detail-label">Mã đơn hàng:</span>
            <span class="detail-value">#BW-${order._id.substring(order._id.length - 8).toUpperCase()}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Khách hàng:</span>
            <span class="detail-value">${this.getCustomerName(order)}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Ngày đặt:</span>
            <span class="detail-value">${new Date(order.createdAt || Date.now()).toLocaleString("vi-VN")}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Trạng thái:</span>
            <span class="detail-value">
                <select class="status-select status-${statusKey}" onchange="this.className = 'status-select status-' + (this.value === 'Chờ xác nhận' ? 'pending' : this.value === 'Đang xử lý' ? 'processing' : this.value === 'Đang giao' ? 'shipping' : this.value === 'Hoàn thành' ? 'completed' : 'cancelled'); updateOrderStatus('${order._id}', this.value)">
                    ${statusOptions}
                </select>
            </span>
        </div>

        <div class="modal-order-items">
            <h4 style="margin-bottom: 15px;">Danh sách sản phẩm</h4>
            <div id="modalItemsList">
                ${items.map(item => `
                    <div class="modal-item-card">
                        <img src="${item.productId?.images?.[0] ? `/duan2/assets/${item.productId.images[0]}` : 'https://via.placeholder.com/50'}" alt="Sản phẩm">
                        <div class="modal-item-info">
                            <h4>${item.productId?.name || "Sản phẩm đã xóa"}</h4>
                            <p>SL: ${item.quantity} x ${(item.price || 0).toLocaleString("vi-VN")} ₫</p>
                            <p style="font-size: 11px; color: #999;">Size: ${item.size || "M"}</p>
                        </div>
                        <strong>${((item.price || 0) * (item.quantity || 0)).toLocaleString("vi-VN")} ₫</strong>
                    </div>
                `).join("")}
            </div>
        </div>

        <div class="detail-row" style="margin-top: 25px; border-top: 1px dashed #ddd; padding-top: 15px;">
            <span class="detail-label" style="font-size: 18px;">Tổng thanh toán:</span>
            <span class="detail-value" style="font-size: 20px; color: var(--primary-color);">${(total || 0).toLocaleString("vi-VN")} ₫</span>
        </div>
    `;

    document.getElementById("modalOrderID").innerText = `Chi Tiết Đơn Hàng #BW-${order._id.substring(order._id.length - 6).toUpperCase()}`;
    modal.classList.add("active");
  }

  async handleUpdateOrderStatus(id, newStatus) {
    try {
      await OrderModel.updateOrder(id, { status: newStatus });
      alert("Cập nhật trạng thái thành công!");
      await this.loadAllData();
      this.renderOrders();
      this.renderDashboard();
    } catch (error) {
      alert("Lỗi khi cập nhật trạng thái đơn hàng!");
    }
  }

  renderCustomers() {
    const list = document.querySelector("#pane-customers tbody");
    if (!list) return;

    // Sắp xếp người dùng theo chi tiêu giảm dần để quản trị viên thấy khách hàng tiềm năng nhất trước
    const safeUsers = [...(this.users || [])];
    const safeOrders = this.orders || [];

    list.innerHTML = safeUsers
      .map((u) => {
        if (!u || (!u._id && !u.id)) return "";
        const uId = u._id || u.id;

        // Lọc các đơn hàng của người dùng này (xử lý cả userId dạng string và object)
        const userOrders = safeOrders.filter(o => {
            const orderUserId = (o.userId && typeof o.userId === 'object') ? o.userId._id : o.userId;
            return orderUserId === uId;
        });

        const totalSpent = userOrders
            .filter(o => o.status === "Hoàn thành")
            .reduce((sum, o) => {
                const total = o.totalPrice || (o.items || []).reduce((s, i) => s + (i.price || 0) * (i.quantity || 0), 0);
                return sum + total;
            }, 0);

        return `
            <tr>
                <td>#KH-${uId.substring(uId.length - 4).toUpperCase()}</td>
                <td><strong>${u.name || "N/A"}</strong></td>
                <td>${u.email || "N/A"}</td>
                <td>${u.phone || "N/A"}</td>
                <td>${new Date(u.createdAt || Date.now()).toLocaleDateString("vi-VN")}</td>
                <td>${userOrders.length} đơn</td>
                <td><button class="btn-sm btn-edit" title="Xem lịch sử mua hàng" onclick="viewCustomerOrders('${uId}')"><i class="fa-solid fa-file-invoice"></i></button></td>
            </tr>
        `;
      })
      .join("");
  }

  openCustomerOrdersModal(userId) {
    const user = this.users.find(u => (u._id || u.id) === userId);
    if (!user) return;

    const modal = document.getElementById("customerOrdersModal");
    const title = document.getElementById("modalCustomerTitle");
    const list = document.getElementById("customerOrdersList");
    
    if (!modal || !list) return;

    title.innerText = `Đơn Hàng Của: ${user.name}`;
    
    const userOrders = this.orders.filter(o => {
        const orderUserId = (o.userId && typeof o.userId === 'object') ? o.userId._id : o.userId;
        return orderUserId === userId;
    });

    if (userOrders.length === 0) {
        list.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 20px;">Khách hàng này chưa có đơn hàng nào.</td></tr>`;
    } else {
        list.innerHTML = userOrders.map(o => {
            const items = o.items || [];
            const total = o.totalPrice || items.reduce((s, i) => s + (i.price || 0) * (i.quantity || 0), 0);
            return `
                <tr>
                    <td>#BW-${o._id.substring(o._id.length - 6).toUpperCase()}</td>
                    <td>${new Date(o.createdAt || Date.now()).toLocaleDateString("vi-VN")}</td>
                    <td>${total.toLocaleString("vi-VN")} ₫</td>
                    <td><span class="status-badge status-${this.getStatusKey(o.status)}">${o.status}</span></td>
                </tr>
            `;
        }).join("");
    }

    modal.classList.add("active");
  }
}

const adminController = new AdminController();
document.addEventListener("DOMContentLoaded", () => adminController.init());
export default adminController;
