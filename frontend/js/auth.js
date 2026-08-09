// frontend/js/auth.js
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const emailInput = this.querySelector('input[type="text"]');
            const passwordInput = this.querySelector('input[type="password"]');
            
            const email = emailInput.value.trim();
            const password = passwordInput.value.trim();

            if (!email || !password) {
                alert('Vui lòng nhập đầy đủ thông tin');
                return;
            }

            try {
                const response = await window.API.login(email, password);
                if (response.success) {
                    localStorage.setItem('token', response.data.token);
                    localStorage.setItem('user', JSON.stringify(response.data.user));
                    alert('Đăng nhập thành công!');
                    window.location.href = 'homepage.html';
                } else {
                    alert(response.message || 'Đăng nhập thất bại');
                }
            } catch (error) {
                console.error(error);
                alert('Có lỗi xảy ra khi đăng nhập');
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const inputs = this.querySelectorAll('input');
            const username = inputs[0].value.trim(); 
            const email = inputs[1].value.trim();
            const password = inputs[2].value.trim();

            if (!username || !email || !password) {
                alert('Vui lòng nhập đầy đủ thông tin');
                return;
            }

            try {
                const response = await window.API.register({ username, email, password });
                if (response.success) {
                    alert('Đăng ký thành công! Vui lòng đăng nhập.');
                    // Chuyển form sang đăng nhập
                    login(); 
                } else {
                    alert(response.message || 'Đăng ký thất bại');
                }
            } catch (error) {
                console.error(error);
                alert('Có lỗi xảy ra khi đăng ký');
            }
        });
    }
});
