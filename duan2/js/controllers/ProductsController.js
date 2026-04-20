import ProductModel from "../models/ProductModel.js";
import CategoryModel from "../models/CategoryModel.js";
import { baseController } from "./BaseController.js";

class ProductsController {
  constructor() {
    this.productGrid = document.querySelector(".products-grid");
    this.paginationContainer = document.querySelector(".pagination");
    this.products = [];
    this.filteredProducts = [];
    this.currentPage = 1;
    this.productsPerPage = 9;

    this.currentFilters = {
      gender: [],
      category: [],
      size: [],
      searchQuery: "",
      sort: "newest",
    };

    this.genderContainer = document.querySelector(
      '[data-type="gender"] .filter-list',
    );
    this.categoryContainer = document.querySelector(
      '[data-type="category"] .filter-list',
    );
    this.sizeContainer = document.querySelector(
      '[data-type="size"] .filter-list',
    );
  }

  async init() {
    const [products, categories] = await Promise.all([
      ProductModel.getAllProducts(),
      CategoryModel.getAllCategories(),
    ]);

    this.products = products;
    this.categories = categories;
    this.filteredProducts = [...this.products];

    // Xử lý các tham số tìm kiếm từ URL
    const urlParams = new URLSearchParams(window.location.search);
    const searchParam = urlParams.get("search");
    if (searchParam) {
      this.currentFilters.searchQuery = searchParam.toLowerCase();
      const searchInput = document.querySelector(".search-input");
      if (searchInput) searchInput.value = searchParam;
    }

    this.renderFilters();
    this.setupEventListeners();
    this.applyFiltersAndSort();
  }

  renderFilters() {
    // 1. Bộ lọc Giới tính
    if (this.genderContainer) {
      const uniqueGenders = [...new Set(this.products.map((p) => p.gender))];
      const genderLabelMap = {
        nam: "Nam",
        nữ: "Nữ",
        "cặp đôi": "Cặp Đôi",
        nu: "Nữ",
        couple: "Cặp Đôi",
      };

      this.genderContainer.innerHTML = uniqueGenders
        .map((g) => {
          const value =
            g === "nữ" || g === "nu"
              ? "nu"
              : g === "cặp đôi" || g === "couple"
                ? "couple"
                : "nam";
          return `
                    <label class="filter-item">
                        <input type="checkbox" value="${value}"> ${genderLabelMap[g] || g}
                    </label>
                `;
        })
        .join("");
    }

    // 2. Bộ lọc Danh mục
    if (this.categoryContainer) {
      // Hiển thị tất cả các danh mục từ API, kể cả những danh mục mới chưa có sản phẩm.
      const categoryMap = new Map();
      this.categories.forEach((cat) => {
        const name = String(cat.name || "").trim();
        if (name && !categoryMap.has(name)) {
          categoryMap.set(name, cat);
        }
      });

      if (categoryMap.size === 0) {
        this.products.forEach((p) => {
          const name = String(p.categoryId?.name || p.category || "").trim();
          if (name && !categoryMap.has(name)) {
            categoryMap.set(name, { name });
          }
        });
      }

      const displayCategories = Array.from(categoryMap.values()).sort((a, b) =>
        a.name.localeCompare(b.name, "vi", { sensitivity: "base" }),
      );

      this.categoryContainer.innerHTML = displayCategories
        .map(
          (cat) => `
                <label class="filter-item">
                    <input type="checkbox" value="${cat.name}"> ${cat.name}
                </label>
            `,
        )
        .join("");
    }

    // 3. Bộ lọc Kích cỡ
    if (this.sizeContainer) {
      const allSizes = [];
      this.products.forEach((p) => {
        if (p.variants)
          p.variants.forEach((v) => {
            if (v.stock > 0 && v.size) allSizes.push(v.size);
          });
      });
      const uniqueSizes = [...new Set(allSizes)].sort((a, b) => {
        const order = ["S", "M", "L", "XL", "XXL"];
        return order.indexOf(a) - order.indexOf(b);
      });

      this.sizeContainer.innerHTML = uniqueSizes
        .map(
          (size) => `
                <label class="filter-item">
                    <input type="checkbox" value="${size}"> ${size}
                </label>
            `,
        )
        .join("");
    }
  }

  setupEventListeners() {
    // Bộ lọc
    document.querySelectorAll(".filter-item input").forEach((input) => {
      input.addEventListener("change", (e) => {
        const group = e.target.closest(".filter-group");
        if (!group) return;
        const type = group.dataset.type;
        const value = e.target.value;

        if (e.target.type === "checkbox") {
          if (e.target.checked) {
            this.currentFilters[type].push(value);
          } else {
            this.currentFilters[type] = this.currentFilters[type].filter(
              (v) => v !== value,
            );
          }
        } else if (e.target.type === "radio") {
          this.currentFilters[type] = value;
        }

        this.currentPage = 1;
        this.applyFiltersAndSort();
      });
    });

    // Tìm kiếm
    const searchInput = document.querySelector(".search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.currentFilters.searchQuery = e.target.value.toLowerCase();
        this.currentPage = 1;
        this.applyFiltersAndSort();
      });
    }

    // Hiệu ứng đóng/mở (Accordion) cho bộ lọc
    document.querySelectorAll(".filter-group h3").forEach((header) => {
      header.addEventListener("click", () => {
        header.parentElement.classList.toggle("collapsed");
      });
    });
  }

  applyFiltersAndSort() {
    this.filteredProducts = this.products.filter((p) => {
      // Chuẩn hóa giới tính
      const pGender =
        p.gender === "nữ" ? "nu" : p.gender === "cặp đôi" ? "couple" : p.gender;

      const genderMatch =
        this.currentFilters.gender.length === 0 ||
        this.currentFilters.gender.includes(pGender);

      // Kiểm tra danh mục
      const pCategory = p.categoryId ? p.categoryId.name : p.category || "";
      const categoryMatch =
        this.currentFilters.category.length === 0 ||
        this.currentFilters.category.includes(pCategory);

      // Kiểm tra kích cỡ
      const sizeMatch =
        this.currentFilters.size.length === 0 ||
        (p.variants &&
          this.currentFilters.size.some((s) =>
            p.variants.some((v) => v.size === s && v.stock > 0),
          ));

      const nameMatch = p.name
        .toLowerCase()
        .includes(this.currentFilters.searchQuery);

      return genderMatch && categoryMatch && sizeMatch && nameMatch;
    });

    // Sắp xếp
    const sortBy = this.currentFilters.sort;
    if (sortBy === "price-asc")
      this.filteredProducts.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc")
      this.filteredProducts.sort((a, b) => b.price - a.price);
    else if (sortBy === "newest")
      this.filteredProducts.sort(
        (a, b) =>
          new Date(b.createdAt || Date.now()) -
          new Date(a.createdAt || Date.now()),
      );
    else if (sortBy === "name-az")
      this.filteredProducts.sort((a, b) => a.name.localeCompare(b.name));

    this.renderProducts();
    this.renderPagination();
  }

  renderProducts() {
    if (!this.productGrid) return;

    const start = (this.currentPage - 1) * this.productsPerPage;
    const end = start + this.productsPerPage;
    const pageProducts = this.filteredProducts.slice(start, end);

    this.productGrid.innerHTML = "";

    if (pageProducts.length === 0) {
      this.productGrid.innerHTML =
        '<p style="grid-column: 1/-1; text-align: center; padding: 50px;">Không tìm thấy sản phẩm phù hợp.</p>';
      return;
    }

    pageProducts.forEach((p) => {
      const card = this.generateProductCardHTML(p);
      this.productGrid.insertAdjacentHTML("beforeend", card);
    });

    if (baseController && baseController.initScrollReveal) {
      baseController.initScrollReveal();
    }
  }

  renderPagination() {
    if (!this.paginationContainer) return;
    const totalPages = Math.ceil(
      this.filteredProducts.length / this.productsPerPage,
    );

    this.paginationContainer.innerHTML = "";
    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
      const btn = document.createElement("button");
      btn.className = `page-btn ${i === this.currentPage ? "active" : ""}`;
      btn.innerText = i;
      btn.onclick = () => {
        this.currentPage = i;
        this.renderProducts();
        this.renderPagination();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
      this.paginationContainer.appendChild(btn);
    }
  }

  generateProductCardHTML(p) {
    const totalStock = p.variants
      ? p.variants.reduce((sum, v) => sum + v.stock, 0)
      : 0;
    const genderLabels = {
      nam: "Nam",
      nữ: "Nữ",
      "cặp đôi": "Cặp Đôi",
      nu: "Nữ",
      couple: "Cặp Đôi",
    };

    let genderKey = p.gender;
    if (genderKey === "nữ" || genderKey === "nu") genderKey = "nu";
    else if (genderKey === "cặp đôi" || genderKey === "couple")
      genderKey = "couple";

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
                                ${
                                  p.variants
                                    ? p.variants
                                        .map(
                                          (v) => `
                                    <button class="size-option-btn ${v.stock <= 0 ? "out" : ""}" 
                                        title="${v.stock <= 0 ? "Hết hàng" : `Chọn size ${v.size}`}"
                                        onclick="${v.stock > 0 ? `window.baseController.quickAddToCart('${p._id}', '${v.size}')` : ""}"
                                        ${v.stock <= 0 ? "disabled" : ""}>
                                        ${v.size}
                                    </button>
                                `,
                                        )
                                        .join("")
                                    : ""
                                }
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

const productsController = new ProductsController();
document.addEventListener("DOMContentLoaded", () => productsController.init());
export default productsController;
