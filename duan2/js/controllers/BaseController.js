import ProductModel from "../models/ProductModel.js";

class BaseController {
  constructor() {
    this.header = document.querySelector(".header");
    this.menuToggle = document.querySelector(".menu-toggle");
    this.nav = document.querySelector(".nav");
    this.cartCountElements = document.querySelectorAll(".cart-count");
    this.revealObserver = null;

    // Đăng ký toàn cục để các template có thể sử dụng
    window.handleImageError = (img) => {
      img.onerror = null; 
      img.src = "assets/product1.png"; // Fallback to an existing asset
      img.style.opacity = "0.5";
    };
    
    window.formatPrice = (price) => {
      if (price === undefined || price === null || price === 0) return "Liên hệ";
      return `${price.toLocaleString("vi-VN")} ₫`;
    };
  }

  init() {
    this.setupHeaderScroll(); // Thiết lập hiệu ứng cuộn header
    this.setupMobileMenu(); // Thiết lập menu điện thoại
    this.setupScrollReveal(); // Thiết lập hiệu ứng hiển thị khi cuộn
    this.updateCartCount(); // Cập nhật số lượng giỏ hàng
    this.checkAuthStatus(); // Kiểm tra trạng thái đăng nhập
    this.setupSlider(); // Thiết lập slider (trình trình chiếu)
    this.setupGlobalSearch(); // Thiết lập tìm kiếm toàn cục
    this.setupGlobalCartListener(); // Thiết lập lắng nghe sự kiện giỏ hàng
  }

  getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem("weddingUser")) || null;
    } catch (error) {
      return null;
    }
  }

  isLoggedIn() {
    return !!this.getCurrentUser();
  }

  isAdmin() {
    const user = this.getCurrentUser();
    return user && user.role === "admin";
  }

  checkAuthAndRedirect() {
    if (!this.isLoggedIn()) {
      alert("Vui lòng đăng nhập để sử dụng tính năng này!");
      window.location.href = "login.html";
      return false;
    }

    if (this.isAdmin()) {
      alert("Tài khoản admin không được phép mua hàng.");
      return false;
    }

    return true;
  }

  setupGlobalCartListener() {
    document.body.addEventListener("click", (e) => {
      const btn = e.target.closest(".cart-btn");
      if (btn) {
        e.preventDefault();

        const prodId = btn.dataset.id;
        if (prodId) {
          this.openQuickAddModal(prodId);
        }
      }
    });
  }

  // --- LOGIC THÊM NHANH TRÊN THẺ SẢN PHẨM ---
  toggleQuickSizePick(btn, show) {
    const overlay = btn.closest(".product-overlay");
    if (overlay) {
      overlay.classList.toggle("show-sizes", show);
    }
  }

  async quickAddToCart(prodId, size) {
    if (!this.checkAuthAndRedirect()) return;

    const product = await ProductModel.getProductById(prodId);
    if (!product) return;

    this.handleQuickAddProduct(product, size);
  }
  // ------------------------------------------

  async openQuickAddModal(prodId) {
    // Tạo modal tải dữ liệu ngay lập tức
    const modalId = `quick-add-${Date.now()}`;
    const modalHTML = `
            <div id="${modalId}" class="quick-add-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); backdrop-filter: blur(5px); z-index: 9999; display: flex; align-items: center; justify-content: center;">
                <div class="quick-add-modal" style="background: white; padding: 40px; border-radius: 20px; width: 450px; max-width: 90%; position: relative; box-shadow: 0 20px 50px rgba(0,0,0,0.3); text-align: center;">
                    <button class="close-modal" style="position: absolute; top: 20px; right: 20px; border: none; background: none; font-size: 20px; cursor: pointer; color: #888;"><i class="fa-solid fa-xmark"></i></button>
                    <div class="modal-loading">
                        <i class="fa-solid fa-spinner fa-spin" style="font-size: 30px; color: var(--primary-color);"></i>
                        <p style="margin-top: 15px;">Đang tải thông tin sản phẩm...</p>
                    </div>
                </div>
            </div>
        `;
    document.body.insertAdjacentHTML("beforeend", modalHTML);
    const modal = document.getElementById(modalId);
    modal.querySelector(".close-modal").onclick = () => modal.remove();
    modal.onclick = (e) => {
      if (e.target === modal) modal.remove();
    };

    try {
      const product = await ProductModel.getProductById(prodId);
      if (!product) {
        modal.querySelector(".quick-add-modal").innerHTML = `
                    <button class="close-modal" style="position: absolute; top: 20px; right: 20px; border: none; background: none; font-size: 20px; cursor: pointer; color: #888;"><i class="fa-solid fa-xmark"></i></button>
                    <p>Không tìm thấy thông tin sản phẩm.</p>
                `;
        modal.querySelector(".close-modal").onclick = () => modal.remove();
        return;
      }

      const sizes = product.variants
        ? [...new Set(product.variants.map((v) => v.size))]
        : [];
      const productImage =
        product.images && product.images.length > 0
          ? `assets/${product.images[0]}`
          : "";

      const contentHTML = `
                <button class="close-modal" style="position: absolute; top: 20px; right: 20px; border: none; background: none; font-size: 20px; cursor: pointer; color: #888;"><i class="fa-solid fa-xmark"></i></button>
                <div style="display: flex; gap: 20px; margin-bottom: 30px; text-align: left;">
                    <img src="${productImage}" alt="${product.name}" style="width: 100px; height: 130px; object-fit: cover; border-radius: 10px;">
                    <div>
                        <h3 style="margin-bottom: 10px; font-size: 18px;">${product.name}</h3>
                        <p style="color: var(--second-color); font-weight: 600;">${(product.price || 0).toLocaleString("vi-VN")} ₫</p>
                    </div>
                </div>
                
                <div style="text-align: left; margin-bottom: 25px;">
                    <h4 style="margin-bottom: 5px; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Chọn kích cỡ <span style="color: #e53e3e;">*</span></h4>
                    <p style="font-size: 12px; color: #888;">Quý khách vui lòng chọn size trước khi thêm vào giỏ.</p>
                </div>

                <div class="quick-size-options" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 30px;">
                    ${sizes
                      .map((size) => {
                        const variant = product.variants.find(
                          (v) => v.size === size,
                        );
                        const isOutOfStock = variant && variant.stock <= 0;
                        return `<button class="size-btn ${isOutOfStock ? "disabled" : ""}" data-size="${size}" ${isOutOfStock ? "disabled" : ""} style="height: 45px; border: 1.5px solid #eee; background: transparent; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.3s ease;">${size}</button>`;
                      })
                      .join("")}
                </div>
                
                <button class="confirm-add-btn btn" style="width: 100%; padding: 15px; background: #ccc; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: not-allowed; transition: all 0.3s ease;" disabled>Vui lòng chọn kích cỡ</button>
            `;

      const modalContainer = modal.querySelector(".quick-add-modal");
      modalContainer.innerHTML = contentHTML;
      modalContainer.style.textAlign = "left";

      const addBtn = modalContainer.querySelector(".confirm-add-btn");
      let selectedSize = null;

      // Logic chọn Kích cỡ
      modalContainer
        .querySelectorAll(".size-btn:not(.disabled)")
        .forEach((btn) => {
          btn.onclick = () => {
            modalContainer.querySelectorAll(".size-btn").forEach((b) => {
              b.style.borderColor = "#eee";
              b.style.color = "var(--text-color)";
              b.style.background = "transparent";
            });
            btn.style.borderColor = "var(--primary-color)";
            btn.style.color = "var(--primary-color)";
            btn.style.background = "#fdfaf7";
            selectedSize = btn.dataset.size;

            // Kích hoạt và định dạng nút
            addBtn.disabled = false;
            addBtn.style.background = "var(--primary-color)";
            addBtn.style.cursor = "pointer";
            addBtn.innerText = "Thêm vào giỏ hàng ngay";
          };
        });

      // Liên kết lại logic đóng modal
      modalContainer.querySelector(".close-modal").onclick = () =>
        modal.remove();

      // Logic Thêm vào giỏ hàng
      addBtn.onclick = () => {
        if (!this.checkAuthAndRedirect()) return;
        if (!selectedSize) return;
        this.handleQuickAddProduct(product, selectedSize);
        modal.remove();
      };
    } catch (error) {
      console.error(error);
      modal.remove();
    }
  }

  handleQuickAddProduct(product, size) {
    const cart = this.getCart();
    const existingItem = cart.find(
      (item) => item.id === product._id && item.size === size,
    );

    if (existingItem) {
      existingItem.qty += 1;
    } else {
      cart.push({
        id: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        size: size,
        qty: 1,
      });
    }

    localStorage.setItem("weddingCart", JSON.stringify(cart));
    this.updateCartCount();

    // Thông báo thành công
    alert(`Đã thêm ${product.name} (Size ${size}) vào giỏ hàng!`);
  }

  setupHeaderScroll() {
    if (!this.header) return;
    window.addEventListener("scroll", () => {
      if (window.scrollY > 100) this.header.classList.add("scrolled");
      else this.header.classList.remove("scrolled");
    });
  }

  setupGlobalSearch() {
    const searchInput = document.querySelector(".search-input");
    const searchBtn = document.querySelector(".search-btn");
    if (!searchInput || !searchBtn) return;

    const performSearch = () => {
      const query = searchInput.value.trim();
      if (!query) return;

      if (window.location.pathname.includes("products.html")) {
        // Nếu đang ở trang sản phẩm, ProductsController xử lý tìm kiếm trực tiếp,
        // nhưng chúng ta kích hoạt sự kiện hoặc cập nhật bộ lọc nếu cần.
        // Trong MVC hiện tại, ProductsController lắng nghe sự kiện 'input',
        // nên ta chỉ cần kích hoạt nó nếu nó chưa chạy.
        searchInput.dispatchEvent(new Event("input"));
      } else {
        window.location.href = `products.html?search=${encodeURIComponent(query)}`;
      }
    };

    searchBtn.addEventListener("click", performSearch);
    searchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") performSearch();
    });
  }

  setupMobileMenu() {
    if (!this.menuToggle || !this.nav) return;
    this.menuToggle.addEventListener("click", () => {
      this.nav.classList.toggle("active");
    });
  }

  setupScrollReveal() {
    this.revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
      },
    );

    this.initScrollReveal();
  }

  initScrollReveal() {
    document.querySelectorAll(".scroll-reveal").forEach((el) => {
      if (this.revealObserver) this.revealObserver.observe(el);
    });
  }

  getCart() {
    try {
      return JSON.parse(localStorage.getItem("weddingCart")) || [];
    } catch {
      return [];
    }
  }

  updateCartCount() {
    const cart = this.getCart();
    const count = cart.reduce((total, item) => total + item.qty, 0);
    this.cartCountElements.forEach((span) => {
      span.innerText = count;
      span.style.display = count > 0 ? "flex" : "none";
    });
  }

  checkAuthStatus() {
    const user = this.getCurrentUser();
    const userIconLink =
      document.querySelector('.icon-link[title="Đăng nhập"]') ||
      document.getElementById("userIconLink");
    const navList = document.querySelector(".nav-list");

    if (user && userIconLink) {
      userIconLink.innerHTML = `<i class="fa-solid fa-user-check" style="color: var(--second-color);"></i>`;
      userIconLink.title = `Chào, ${user.name}`;
      userIconLink.href = "profile.html";

      // Nếu là admin, thêm link Quản trị vào nav
      if (this.isAdmin() && navList) {
        const existingAdminLink = navList.querySelector('a[href="admin.html"]');
        if (!existingAdminLink) {
          const li = document.createElement("li");
          li.innerHTML = `<a href="admin.html" class="nav-link" style="color: var(--primary-color); font-weight: 700;">Quản Trị</a>`;
          navList.appendChild(li);
        }
      }
    }
  }

  setupSlider() {
    // Hiệu ứng trình chiếu (Slider)
    const slides = document.querySelectorAll(".slide");
    const dots = document.querySelectorAll(".dot");
    const container = document.querySelector(".slider-container");
    if (!slides.length || !container) return;

    let currentIndex = 0;
    let autoSlider;

    const showSlide = (index) => {
      if (index >= slides.length) currentIndex = 0;
      else if (index < 0) currentIndex = slides.length - 1;
      else currentIndex = index;

      container.style.transform = `translateX(-${(currentIndex * 100) / slides.length}%)`;
      dots.forEach((dot) => dot.classList.remove("active"));
      if (dots[currentIndex]) dots[currentIndex].classList.add("active");

      slides.forEach((slide) => slide.classList.remove("active"));
      slides[currentIndex].classList.add("active");
    };

    const startAutoSlider = () => {
      autoSlider = setInterval(() => showSlide(currentIndex + 1), 3000);
    };

    const stopAutoSlider = () => clearInterval(autoSlider);

    // Điều hướng Slider
    document.querySelectorAll(".slider-btn.prev").forEach((btn) => {
      btn.onclick = () => showSlide(currentIndex - 1);
    });
    document.querySelectorAll(".slider-btn.next").forEach((btn) => {
      btn.onclick = () => showSlide(currentIndex + 1);
    });
    dots.forEach((dot, i) => {
      dot.onclick = () => showSlide(i);
    });

    // Tạm dừng khi di chuột qua
    const heroSlider = document.querySelector(".hero-slider");
    if (heroSlider) {
      heroSlider.addEventListener("mouseenter", stopAutoSlider);
      heroSlider.addEventListener("mouseleave", startAutoSlider);
    }

    showSlide(0);
    startAutoSlider();
  }
}

export const baseController = new BaseController();
window.baseController = baseController;
baseController.init();
