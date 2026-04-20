import { baseController } from "./BaseController.js";
import UserModel from "../models/UserModel.js";

class AuthController {
    constructor() {
        this.loginForm = document.querySelector('form.auth-form');
        this.isRegisterPage = window.location.pathname.includes('register.html');
    }

    init() {
        if (this.loginForm) {
            this.loginForm.addEventListener('submit', (e) => this.handleAuth(e));
        }
        // Xử lý Đăng xuất trên trang cá nhân nếu cần
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }
    }

    async handleAuth(event) {
        event.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const fullnameEl = document.getElementById('fullname');
        const isRegistering = !!fullnameEl;

        console.log("Loại xác thực:", isRegistering ? "Đăng ký" : "Đăng nhập");

        try {
            if (isRegistering) {
                const fullname = fullnameEl.value;
                const phone = document.getElementById('phone').value;
                const address = document.getElementById('address').value;
                const confirmPassword = document.getElementById('confirm-password').value;

                console.log("Đang xử lý đăng ký cho:", email);

                if (password !== confirmPassword) {
                    alert('Mật khẩu xác nhận không khớp! Vui lòng kiểm tra lại.');
                    return;
                }

                if (password.length < 6) {
                    alert('Mật khẩu phải có ít nhất 6 ký tự!');
                    return;
                }

                await UserModel.registerUser({
                    name: fullname,
                    email: email,
                    phone: phone,
                    address: address,
                    password: password
                });

                console.log("Đăng ký thành công. Đang xóa mọi phiên đăng nhập hiện có.");
                localStorage.removeItem('weddingUser'); // Đảm bảo không còn phiên cũ nào tồn tại
                
                alert(`Chào mừng ${fullname}! Tài khoản của bạn đã được khởi tạo thành công. Vui lòng đăng nhập lại.`);
                window.location.href = 'login.html';
            } else {
                console.log("Đang xử lý đăng nhập cho:", email);
                const user = await UserModel.login(email, password);
                if (user) {
                    localStorage.setItem('weddingUser', JSON.stringify(user));
                    console.log("Đăng nhập thành công, đang chuyển hướng về trang chủ");
                    alert(`Đăng nhập thành công! Chào mừng ${user.name} trở lại với Best Wedding.`);
                    window.location.href = 'index.html';
                } else {
                    alert('Email hoặc mật khẩu không chính xác. Vui lòng thử lại!');
                }
            }
        } catch (error) {
            alert('Đã có lỗi xảy ra trong quá trình xử lý. Vui lòng thử lại sau!');
            console.error(error);
        }
    }

    handleLogout() {
        if (confirm('Bạn có chắc chắn muốn đăng xuất không?')) {
            localStorage.removeItem('weddingUser');
            alert('Đã đăng xuất thành công. Hẹn gặp lại bạn!');
            window.location.href = 'index.html';
        }
    }
}

const authController = new AuthController();
document.addEventListener('DOMContentLoaded', () => authController.init());
export default authController;
