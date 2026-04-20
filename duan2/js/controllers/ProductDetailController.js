import ProductModel from "../models/ProductModel.js";
import { baseController } from "./BaseController.js";

class ProductDetailController {
  constructor() {
    this.productId = new URLSearchParams(window.location.search).get("id");
    this.product = null;
    this.selectedSize = null;
    this.quantity = 1;

    // Các phần tử UI
    this.mainImage = document.getElementById("mainImage");
    this.thumbnailList = document.getElementById("thumbnailList");
    this.productName = document.getElementById("productName");
    this.productPrice = document.getElementById("productPrice");
    this.productGender = document.getElementById("productGender");
    this.productCategory = document.getElementById("productCategory");
    this.breadcrumbCategory = document.getElementById("breadcrumbCategory");
    this.sizeSelector = document.getElementById("sizeSelector");
    this.selectedSizeLabel = document.getElementById("selectedSizeLabel");
    this.qtyInput = document.getElementById("productQty");
    this.stockInfo = document.getElementById("stockInfo");
    this.relatedGrid = document.getElementById("relatedProductsGrid");
  }

  async init() {
    if (!this.productId) {
      window.location.href = "products.html";
      return;
    }

    this.product = await ProductModel.getProductById(this.productId);
    if (!this.product) {
      alert("Sản phẩm không tồn tại!");
      window.location.href = "products.html";
      return;
    }

    this.renderProductDetails();
    this.renderRelatedProducts();
    this.setupEventListeners();
  }

  setupEventListeners() {
    // Các nút thay đổi số lượng
    const qtyBtns = document.querySelectorAll(".qty-btn");
    qtyBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const icon = btn.querySelector("i");
        if (icon.classList.contains("fa-plus")) this.updateQty(1);
        else this.updateQty(-1);
      });
    });

    // Nút Thêm vào giỏ hàng (nút lớn)
    const addToCartBtn = document.querySelector(".add-to-cart-large");
    if (addToCartBtn) {
      addToCartBtn.addEventListener("click", () => this.handleAddToCart());
    }

    // Hiệu ứng đóng/mở nội dung (Accordion)
    window.toggleAcc = (header) => {
      const item = header.parentElement;
      item.classList.toggle("active");
    };
  }

  renderProductDetails() {
    document.title = `${this.product.name} | The Best Wedding`;

    // Hình ảnh sản phẩm
    if (this.product.images && this.product.images.length > 0) {
      this.mainImage.src = `assets/${this.product.images[0]}`;
      this.mainImage.onerror = () => handleImageError(this.mainImage);
      this.thumbnailList.innerHTML = this.product.images
        .map(
          (img, index) => `
                <img src="assets/${img}" alt="Thumb ${index}" 
                     class="thumb-img ${index === 0 ? "active" : ""}" 
                     onerror="handleImageError(this)"
                     onclick="document.getElementById('mainImage').src = this.src; 
                              document.querySelectorAll('.thumb-img').forEach(t => t.classList.remove('active')); 
                              this.classList.add('active');">
            `,
        )
        .join("");
    }

    // Thông tin sản phẩm
    this.productName.innerText = this.product.name;
    this.productPrice.innerText = formatPrice(this.product.price);

    const genderLabels = {
      nam: "Nam",
      nữ: "Nữ",
      "cặp đôi": "Cặp Đôi",
      nu: "Nữ",
      couple: "Cặp Đôi",
    };
    this.productGender.innerText =
      genderLabels[this.product.gender] || this.product.gender;
    this.productGender.className = `badge-item primary ${this.product.gender === "nữ" || this.product.gender === "nu" ? "nu" : this.product.gender === "cặp đôi" || this.product.gender === "couple" ? "couple" : "nam"}`;

    const catName =
      this.product.category ||
      (this.product.categoryId ? this.product.categoryId.name : "Trang phục");
    this.productCategory.innerText = catName;
    this.breadcrumbCategory.innerText = catName;

    // Các kích cỡ (Sizes)
    if (this.product.variants) {
      this.sizeSelector.innerHTML = this.product.variants
        .map(
          (v) => `
                <button class="size-btn ${v.stock === 0 ? "disabled" : ""}" 
                        data-size="${v.size}" 
                        ${v.stock === 0 ? "disabled" : ""}>
                    ${v.size}
                </button>
            `,
        )
        .join("");

      this.sizeSelector.querySelectorAll(".size-btn").forEach((btn) => {
        if (!btn.classList.contains("disabled")) {
          btn.addEventListener("click", () => {
            this.sizeSelector
              .querySelectorAll(".size-btn")
              .forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            this.selectedSize = btn.getAttribute("data-size");
            this.selectedSizeLabel.innerText = `Size: ${this.selectedSize}`;
            this.quantity = 1;
            if (this.qtyInput) this.qtyInput.value = this.quantity;
            this.updateStockInfo();
          });
        }
      });

      const firstAvailableBtn = this.sizeSelector.querySelector(
        ".size-btn:not(.disabled)",
      );
      if (firstAvailableBtn) {
        firstAvailableBtn.click();
      }
    }
  }

  getSelectedVariant() {
    if (!this.product || !this.product.variants || !this.selectedSize)
      return null;
    return (
      this.product.variants.find((v) => v.size === this.selectedSize) || null
    );
  }

  updateStockInfo() {
    if (!this.stockInfo) return;

    const variant = this.getSelectedVariant();
    if (!variant) {
      this.stockInfo.innerText = "";
      return;
    }

    if (variant.stock <= 0) {
      this.stockInfo.innerText = `Size ${this.selectedSize} hiện đã hết hàng.`;
      return;
    }

    if (this.quantity >= variant.stock) {
      this.stockInfo.innerText = `Chỉ còn ${variant.stock} sản phẩm cho size ${this.selectedSize}.`;
    } else {
      this.stockInfo.innerText = "";
    }
  }

  async renderRelatedProducts() {
    if (!this.relatedGrid) return;

    const allProducts = await ProductModel.getAllProducts();
    const currentCatId =
      this.product.categoryId?._id || this.product.categoryId;
    const related = allProducts
      .filter((p) => {
        const pCatId = p.categoryId?._id || p.categoryId;
        return (
          p._id !== this.product._id && String(pCatId) === String(currentCatId)
        );
      })
      .sort(() => 0.5 - Math.random())
      .slice(0, 4);

    this.relatedGrid.innerHTML = related
      .map((p) => {
        const genderKey =
          p.gender === "nữ" || p.gender === "nu"
            ? "nu"
            : p.gender === "cặp đôi" || p.gender === "couple"
              ? "couple"
              : "nam";
        const genderLabel =
          {
            nam: "Nam",
            nữ: "Nữ",
            "cặp đôi": "Cặp Đôi",
            nu: "Nữ",
            couple: "Cặp Đôi",
          }[p.gender] || p.gender;

        const totalStock = p.variants ? p.variants.reduce((sum, v) => sum + v.stock, 0) : 0;
        
        return `
                <div class="product-card scroll-reveal">
                    <div class="product-img">
                        <img src="assets/${p.images[0]}" alt="${p.name}" onerror="handleImageError(this)">
                        <div class="gender-badge ${genderKey}">${genderLabel}</div>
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
            `;
      })
      .join("");

    if (baseController && baseController.initScrollReveal) {
      baseController.initScrollReveal();
    }
  }

  updateQty(delta) {
    const variant = this.getSelectedVariant();
    const maxQty = variant ? variant.stock : 10;
    this.quantity = Math.max(1, Math.min(maxQty, this.quantity + delta));
    if (this.qtyInput) this.qtyInput.value = this.quantity;
    this.updateStockInfo();
  }

  handleAddToCart() {
    if (!baseController.checkAuthAndRedirect()) return;

    if (!this.selectedSize) {
      alert("Vui lòng chọn kích cỡ trước khi thêm vào giỏ hàng!");
      return;
    }

    const variant = this.getSelectedVariant();
    if (!variant || variant.stock <= 0) {
      alert("Sản phẩm này hiện đã hết hàng. Vui lòng chọn size khác.");
      return;
    }

    if (this.quantity > variant.stock) {
      this.quantity = variant.stock;
      if (this.qtyInput) this.qtyInput.value = this.quantity;
      this.updateStockInfo();
      alert(
        `Số lượng chọn vượt quá tồn kho. Chỉ còn ${variant.stock} sản phẩm.`,
      );
      return;
    }

    const cart = baseController.getCart();
    const existingIndex = cart.findIndex(
      (item) => item.id === this.product._id && item.size === this.selectedSize,
    );

    if (existingIndex > -1) {
      cart[existingIndex].qty += this.quantity;
    } else {
      cart.push({
        id: this.product._id,
        name: this.product.name,
        price: this.product.price,
        img: this.product.images[0],
        size: this.selectedSize,
        qty: this.quantity,
      });
    }

    localStorage.setItem("weddingCart", JSON.stringify(cart));
    baseController.updateCartCount();
    alert(
      `Đã thêm ${this.quantity} sản phẩm "${this.product.name}" (Size ${this.selectedSize}) vào giỏ hàng!`,
    );
  }
}

const productDetailController = new ProductDetailController();
document.addEventListener("DOMContentLoaded", () =>
  productDetailController.init(),
);
export default productDetailController;
