class ProductModel {
  constructor() {
    this.apiUrl = "http://localhost:3000/products";
  }

  async getAllProducts() {
    try {
      const response = await fetch(this.apiUrl);
      if (!response.ok) throw new Error("Network response was not ok");
      return await response.json();
    } catch (error) {
      console.error("Lỗi khi lấy danh sách sản phẩm:", error);
      return [];
    }
  }

  async getProductById(id) {
    try {
      const response = await fetch(`${this.apiUrl}/${id}`);
      if (!response.ok) throw new Error("Network response was not ok");
      return await response.json();
    } catch (error) {
      console.error(`Lỗi khi lấy thông tin sản phẩm ${id}:`, error);
      return null;
    }
  }

  async getProductsByCategory(categoryId) {
    try {
      const response = await fetch(`${this.apiUrl}/category/${categoryId}`);
      if (!response.ok) throw new Error("Network response was not ok");
      return await response.json();
    } catch (error) {
      console.error(`Lỗi khi lấy danh sách sản phẩm của danh mục ${categoryId}:`, error);
      return [];
    }
  }

  async createProduct(productData) {
    try {
      const response = await fetch(this.apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...productData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }),
      });
      if (!response.ok) throw new Error("Thêm sản phẩm thất bại");
      return await response.json();
    } catch (error) {
      console.error("Lỗi khi tạo sản phẩm:", error);
      throw error;
    }
  }

  async updateProduct(id, productData) {
    try {
      const response = await fetch(`${this.apiUrl}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...productData,
          updatedAt: new Date().toISOString()
        }),
      });
      if (!response.ok) throw new Error("Cập nhật sản phẩm thất bại");
      return await response.json();
    } catch (error) {
      console.error(`Lỗi khi cập nhật sản phẩm ${id}:`, error);
      throw error;
    }
  }

  async deleteProduct(id) {
    try {
      const response = await fetch(`${this.apiUrl}/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Xóa sản phẩm thất bại");
      return true;
    } catch (error) {
      console.error(`Lỗi khi xóa sản phẩm ${id}:`, error);
      throw error;
    }
  }
}

export default new ProductModel();
