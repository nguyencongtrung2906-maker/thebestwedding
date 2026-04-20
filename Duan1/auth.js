// auth.js

function handleAuth(event, type) {
    event.preventDefault();
    
    // Get form data
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (type === 'register') {
        const fullname = document.getElementById('fullname').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        if (password !== confirmPassword) {
            alert('Mật khẩu xác nhận không khớp! Vui lòng kiểm tra lại.');
            return false;
        }

        if (password.length < 6) {
            alert('Mật khẩu phải có ít nhất 6 ký tự!');
            return false;
        }

        // Mock Registration Success
        localStorage.setItem('weddingUser', JSON.stringify({ name: fullname, email: email }));
        alert(`Chào mừng ${fullname}! Tài khoản của bạn đã được khởi tạo thành công.`);
        window.location.href = 'index.html';
    } else {
        // Mock Login Success
        // For simplicity, any non-empty login works in this prototype
        localStorage.setItem('weddingUser', JSON.stringify({ name: 'Quý khách', email: email }));
        alert('Đăng nhập thành công! Chào mừng bạn trở lại với Best Wedding.');
        window.location.href = 'index.html';
    }

    return false;
}

// Function to check if user is logged in
function checkUserLogin() {
    const user = JSON.parse(localStorage.getItem('weddingUser'));
    const userIconLink = document.querySelector('.icon-link[title="Đăng nhập"]') || document.getElementById('userIconLink');
    
    if (user && userIconLink) {
        userIconLink.innerHTML = `<i class="fa-solid fa-user-check" style="color: var(--second-color);"></i>`;
        userIconLink.title = `Chào, ${user.name}`;
        userIconLink.href = 'profile.html'; // Redirect to profile instead of login
    }
}

// Handle Logout
function handleLogout() {
    if (confirm('Bạn có chắc chắn muốn đăng xuất không?')) {
        localStorage.removeItem('weddingUser');
        alert('Đã đăng xuất thành công. Hẹn gặp lại bạn!');
        window.location.href = 'index.html';
    }
}

// Run check on load
document.addEventListener('DOMContentLoaded', checkUserLogin);
