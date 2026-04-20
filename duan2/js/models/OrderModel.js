class OrderModel {
  constructor() {
    this.apiUrl = "http://localhost:3000/orders";
  }

  async getAllOrders() {
    try {
      const response = await fetch(this.apiUrl);
      if (!response.ok) throw new Error("Network response was not ok");
      return await response.json();
    } catch (error) {
      console.error("Lỗi khi lấy danh sách đơn hàng:", error);
      return [];
    }
  }

  async getOrderById(id) {
    try {
      const response = await fetch(`${this.apiUrl}/${id}`);
      if (!response.ok) throw new Error("Network response was not ok");
      return await response.json();
    } catch (error) {
      console.error(`Lỗi khi lấy thông tin đơn hàng ${id}:`, error);
      return null;
    }
  }

  async getOrdersByUserId(userId) {
    try {
      const response = await fetch(`${this.apiUrl}/user/${userId}`);
      if (!response.ok) throw new Error("Network response was not ok");
      return await response.json();
    } catch (error) {
      console.error(`Lỗi khi lấy danh sách đơn hàng của người dùng ${userId}:`, error);
      return [];
    }
  }

  async createOrder(orderData) {
    try {
      const response = await fetch(this.apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });
      if (!response.ok) throw new Error("Đặt hàng thất bại");
      return await response.json();
    } catch (error) {
      console.error("Lỗi khi tạo đơn hàng:", error);
      throw error;
    }
  }

  async updateOrder(id, orderData) {
    try {
      const response = await fetch(`${this.apiUrl}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });
      if (!response.ok) throw new Error("Cập nhật thất bại");
      return await response.json();
    } catch (error) {
      console.error(`Lỗi khi cập nhật đơn hàng ${id}:`, error);
      throw error;
    }
  }
}

export default new OrderModel();
