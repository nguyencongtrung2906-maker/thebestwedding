class CategoryModel {
  constructor() {
    this.apiUrl = "http://localhost:3000/categories";
  }

  async getAllCategories() {
    try {
      const response = await fetch(this.apiUrl);
      if (!response.ok) throw new Error("Network response was not ok");
      return await response.json();
    } catch (error) {
      console.error("Lỗi khi lấy danh sách danh mục:", error);
      return [];
    }
  }

  async getCategoryById(id) {
    try {
      const response = await fetch(`${this.apiUrl}/${id}`);
      if (!response.ok) throw new Error("Network response was not ok");
      return await response.json();
    } catch (error) {
      console.error(`Lỗi khi lấy danh mục ${id}:`, error);
      return null;
    }
  }

  async createCategory(categoryData) {
    try {
      const response = await fetch(this.apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(categoryData),
      });
      if (!response.ok) throw new Error("Thêm danh mục thất bại");
      return await response.json();
    } catch (error) {
      console.error("Lỗi khi tạo danh mục:", error);
      throw error;
    }
  }

  async updateCategory(id, categoryData) {
    try {
      const response = await fetch(`${this.apiUrl}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(categoryData),
      });
      if (!response.ok) throw new Error("Cập nhật danh mục thất bại");
      return await response.json();
    } catch (error) {
      console.error(`Lỗi khi cập nhật danh mục ${id}:`, error);
      throw error;
    }
  }

  async deleteCategory(id) {
    try {
      const response = await fetch(`${this.apiUrl}/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Xóa danh mục thất bại");
      return true;
    } catch (error) {
      console.error(`Lỗi khi xóa danh mục ${id}:`, error);
      throw error;
    }
  }
}

export default new CategoryModel();
