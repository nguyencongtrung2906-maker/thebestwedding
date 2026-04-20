class UserModel {
  constructor() {
    this.apiUrl = "http://localhost:3000/users";
  }

  async getAllUsers() {
    try {
      const response = await fetch(this.apiUrl);
      if (!response.ok) throw new Error("Network response was not ok");
      return await response.json();
    } catch (error) {
      console.error("Lỗi khi lấy danh sách người dùng:", error);
      return [];
    }
  }

  async getUserById(id) {
    try {
      const response = await fetch(`${this.apiUrl}/${id}`);
      if (!response.ok) throw new Error("Network response was not ok");
      return await response.json();
    } catch (error) {
      console.error(`Lỗi khi lấy thông tin người dùng ${id}:`, error);
      return null;
    }
  }

  async registerUser(userData) {
    try {
      // Đảm bảo mọi user mới đều có role là 'user'
      const newUser = {
        ...userData,
        role: "user",
        createdAt: new Date().toISOString()
      };

      const response = await fetch(this.apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newUser),
      });
      if (!response.ok) throw new Error("Đăng ký thất bại");
      return await response.json();
    } catch (error) {
      console.error("Lỗi khi đăng ký người dùng:", error);
      throw error;
    }
  }

  async updateUser(id, userData) {
    try {
      const response = await fetch(`${this.apiUrl}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });
      if (!response.ok) throw new Error("Cập nhật thất bại");
      return await response.json();
    } catch (error) {
      console.error(`Lỗi khi cập nhật người dùng ${id}:`, error);
      throw error;
    }
  }

  async login(email, password) {
    try {
      const users = await this.getAllUsers();
      const user = users.find((u) => u.email === email && u.password === password);
      return user || null;
    } catch (error) {
      console.error("Lỗi trong quá trình đăng nhập:", error);
      return null;
    }
  }
}

export default new UserModel();
