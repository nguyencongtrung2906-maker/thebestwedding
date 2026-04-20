import ProductModel from "../models/ProductModel.js";
import { baseController } from "./BaseController.js";

class HomeController {
  constructor() {
    this.latestGrid = document.getElementById("latest-products-grid");
    this.tabs = document.querySelectorAll("#latest-tabs .tab-btn");

    // Các thuộc tính của Slider
    this.currentSlide = 0;
    this.slideInterval = null;
    this.sliderContainer = document.querySelector(".slider-container");
    this.slides = document.querySelectorAll(".slide");
    this.dots = document.querySelectorAll(".dot");
  }

  async init() {
    if (this.latestGrid) {
      await this.renderLatestProducts("all");
      this.setupEventListeners();
    }

    if (this.sliderContainer) {
      this.setupSlider();
    }
  }

  setupSlider() {
    this.updateSliderUI();
    this.startAutoSlide();

    // Các nút mũi tên điều hướng
    const prevBtn = document.querySelector(".slider-btn.prev");
    const nextBtn = document.querySelector(".slider-btn.next");

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        this.changeSlide(-1);
        this.resetAutoSlide();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        this.changeSlide(1);
        this.resetAutoSlide();
      });
    }

    // Điều hướng bằng các chấm (Dots)
    this.dots.forEach((dot, index) => {
      dot.addEventListener("click", () => {
        this.goToSlide(index);
        this.resetAutoSlide();
      });
      // Xóa các thuộc tính onclick cũ để tránh xung đột
      dot.removeAttribute("onclick");
    });
  }

  startAutoSlide() {
    this.slideInterval = setInterval(() => {
      this.changeSlide(1);
    }, 3000);
  }

  resetAutoSlide() {
    clearInterval(this.slideInterval);
    this.startAutoSlide();
  }

  changeSlide(direction) {
    this.currentSlide = (this.currentSlide + direction + this.slides.length) % this.slides.length;
    this.updateSliderUI();
  }

  goToSlide(index) {
    this.currentSlide = index;
    this.updateSliderUI();
  }

  updateSliderUI() {
    if (!this.sliderContainer) return;

    // Chuyển đổi slide (transform)
    this.sliderContainer.style.transform = `translateX(-${this.currentSlide * (100 / this.slides.length)}%)`;

    // Thêm class active để kích hoạt hiệu ứng nội dung
    this.slides.forEach((slide, index) => {
      slide.classList.toggle("active", index === this.currentSlide);
    });

    // Cập nhật trạng thái các chấm (dots)
    this.dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === this.currentSlide);
    });
  }

  setupEventListeners() {
    // Chuyển đổi tab danh mục sản phẩm mới
    this.tabs.forEach((tab) => {
      tab.addEventListener("click", async () => {
        const category = tab.getAttribute("data-category");
        await this.renderLatestProducts(category);
      });
    });

    // Các nút trên banner chính (Hero buttons)
    const filterNuHero = document.getElementById("filter-nu-hero");
    const filterNamHero = document.getElementById("filter-nam-hero");
    const filterAllHero = document.getElementById("filter-all-hero");

    if (filterNuHero) {
      filterNuHero.addEventListener("click", (e) => {
        e.preventDefault();
        this.renderLatestProducts("nu");
        this.scrollToLatest();
      });
    }

    if (filterNamHero) {
      filterNamHero.addEventListener("click", (e) => {
        e.preventDefault();
        this.renderLatestProducts("nam");
        this.scrollToLatest();
      });
    }

    if (filterAllHero) {
      filterAllHero.addEventListener("click", (e) => {
        e.preventDefault();
        this.renderLatestProducts("all");
        this.scrollToLatest();
      });
    }
  }

  scrollToLatest() {
    const section = document.getElementById("new-products");
    if (section) section.scrollIntoView({ behavior: "smooth" });
  }

  async renderLatestProducts(category = "all") {
    // Cập nhật trạng thái hiển thị của các tab UI
    this.tabs.forEach((tab) => {
      tab.classList.remove("active");
      if (tab.getAttribute("data-category") === category) {
        tab.classList.add("active");
      }
    });

    const products = await ProductModel.getAllProducts();
    if (!products || products.length === 0) return;

    // Sắp xếp theo ngày mới nhất trước
    const sortedProducts = products.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    let selected = [];
    const genders = ["nam", "nu", "couple"];

    if (category === "all") {
      genders.forEach((gender) => {
        const genderPool = sortedProducts.filter((p) => {
          const pGender = p.gender === "nữ" ? "nu" : p.gender === "cặp đôi" ? "couple" : p.gender;
          return pGender === gender;
        });
        selected = [...selected, ...genderPool.slice(0, 3)];
      });
      // Sắp xếp danh sách tổng hợp theo ngày
      selected.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    } else {
      const pool = sortedProducts.filter((p) => {
        const pGender = p.gender === "nữ" ? "nu" : p.gender === "cặp đôi" ? "couple" : p.gender;
        return pGender === category;
      });
      selected = pool.slice(0, 3);
    }

    this.latestGrid.innerHTML = "";
    selected.forEach((product) => {
      const card = this.generateProductCardHTML(product);
      this.latestGrid.insertAdjacentHTML("beforeend", card);
    });

    // Đồng bộ với hiệu ứng cuộn (Scroll Reveal) của BaseController
    if (baseController && baseController.initScrollReveal) {
      baseController.initScrollReveal();
    }
  }

  generateProductCardHTML(p) {
    const totalStock = p.variants ? p.variants.reduce((sum, v) => sum + v.stock, 0) : 0;
    const genderLabels = { nam: "Nam", nữ: "Nữ", "cặp đôi": "Cặp Đôi", nu: "Nữ", couple: "Cặp Đôi" };
    
    // Chuẩn hóa giới tính để hiển thị badge
    let genderKey = p.gender;
    if (genderKey === "nữ" || genderKey === "nu") genderKey = "nu";
    else if (genderKey === "cặp đôi" || genderKey === "couple") genderKey = "couple";

    return `
        <div class="product-card scroll-reveal">
            <div class="product-img">
                <img src="assets/${p.images[0]}" alt="${p.name}" onerror="handleImageError(this)">
                <div class="gender-badge ${genderKey}">${genderLabels[p.gender] || p.gender}</div>
                <div class="product-overlay">
                    <div class="overlay-content">
                        <div class="overlay-actions">
                            <button class="action-btn cart-btn" title="Thêm vào giỏ hàng" onclick="window.baseController.toggleQuickSizePick(this, true)"><i class="fa-solid fa-cart-shopping"></i></button>
                            <button class="action-btn view-btn" title="Xem chi tiết" onclick="window.location.href='product-detail.html?id=${p._id}'"><i class="fa-solid fa-eye"></i></button>
                        </div>
                        <div class="overlay-sizes">
                            <i class="fa-solid fa-arrow-left btn-back-actions" title="Quay lại" onclick="window.baseController.toggleQuickSizePick(this, false)"></i>
                            ${p.variants ? p.variants.map((v) => `
                                <button class="size-option-btn ${v.stock <= 0 ? 'out' : ''}" 
                                    title="${v.stock <= 0 ? 'Hết hàng' : `Chọn size ${v.size}`}"
                                    onclick="${v.stock > 0 ? `window.baseController.quickAddToCart('${p._id}', '${v.size}')` : ''}"
                                    ${v.stock <= 0 ? 'disabled' : ''}>
                                    ${v.size}
                                </button>
                            `).join("") : ""}
                        </div>
                    </div>
                </div>
                ${totalStock === 0 ? '<div class="out-of-stock-badge">Hết hàng</div>' : ""}
            </div>
            <div class="product-info">
                <h3>${p.name}</h3>
                <div class="sizes-container">
                    ${p.variants ? p.variants.map((v) => `<span class="size-tag ${v.stock === 0 ? "out" : ""}">${v.size}</span>`).join("") : ""}
                </div>
                <p class="price">${formatPrice(p.price)}</p>
            </div>
        </div>
    `.trim();
  }
}

const homeController = new HomeController();
document.addEventListener("DOMContentLoaded", () => homeController.init());
export default homeController;
