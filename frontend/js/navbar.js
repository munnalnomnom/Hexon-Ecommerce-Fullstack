// Thêm vào đầu file navbar.js
console.log("Navbar script loaded!");

document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM Content Loaded!");
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    console.log("Hamburger:", hamburger);
    console.log("Nav Menu:", navMenu);
    
    // Rest of your code...
});
// js để điều khiển navbar responsive và trạng thái đăng nhập
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        // Toggle menu khi click vào hamburger
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Đóng menu khi click vào link
        document.querySelectorAll('.nav-menu li a').forEach(link => {
            link.addEventListener('click', function() {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // Xử lý trạng thái đăng nhập
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');
    
    if (user && token) {
        // Tìm thẻ a chứa chữ "ĐĂNG NHẬP"
        const navLinks = document.querySelectorAll('.nav-menu li a');
        let loginLink = null;
        navLinks.forEach(link => {
            if (link.textContent.trim() === 'ĐĂNG NHẬP' || link.getAttribute('href') === 'login.html') {
                loginLink = link;
            }
        });

        if (loginLink) {
            loginLink.textContent = `CHÀO, ${user.full_name || user.username || 'BẠN'}`.toUpperCase();
            loginLink.href = '#';
            
            // Thêm nút Đăng xuất
            const logoutLi = document.createElement('li');
            const logoutA = document.createElement('a');
            logoutA.href = '#';
            logoutA.textContent = 'ĐĂNG XUẤT';
            logoutA.addEventListener('click', function(e) {
                e.preventDefault();
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.reload();
            });
            logoutLi.appendChild(logoutA);
            
            loginLink.parentElement.parentElement.appendChild(logoutLi);
        }
    }
});