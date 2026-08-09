document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const filterButtons = document.querySelectorAll('.filter-select');
    const filterDropdowns = document.querySelectorAll('.filter-dropdown');
    const categoryTabs = document.querySelectorAll('.category-tab');
    const productsContainer = document.getElementById('productsContainer');
    const noResults = document.getElementById('noResults');
    const activeFiltersContainer = document.getElementById('activeFilters');
    const clearFiltersButton = document.getElementById('clearFilters');
    const clearFiltersNoResultsButton = document.getElementById('clearFiltersNoResults');
    const searchInput = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');
    const brandItems = document.querySelectorAll('#brandDropdown .filter-dropdown-item');
    const priceItems = document.querySelectorAll('#priceDropdown .filter-dropdown-item');
    const sortItems = document.querySelectorAll('#sortDropdown .filter-dropdown-item');
    const minPriceInput = document.getElementById('minPrice');
    const maxPriceInput = document.getElementById('maxPrice');
    const applyPriceRangeButton = document.getElementById('applyPriceRange');
    const paginationContainer = document.getElementById('pagination');

    // Filter state
    let currentFilters = {
        category: null,
        brand: null,
        price: null,
        minPrice: null,
        maxPrice: null,
        sort: null,
        search: null,
        page: 1,
        limit: 12
    };

    // Price ranges in VND
    const priceRanges = {
        'low': { min: 0, max: 5000000 },
        'medium': { min: 5000000, max: 15000000 },
        'high': { min: 15000000, max: 30000000 },
        'premium': { min: 30000000, max: null }
    };

    // Toggle filter dropdowns
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const dropdown = this.nextElementSibling;
            filterDropdowns.forEach(d => {
                if (d !== dropdown) d.classList.remove('show');
            });
            dropdown.classList.toggle('show');
        });
    });

    // Close dropdowns when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.filter-wrapper')) {
            filterDropdowns.forEach(dropdown => {
                dropdown.classList.remove('show');
            });
        }
    });
    
    // Category filtering
    categoryTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            categoryTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            const cat = this.getAttribute('data-category');
            currentFilters.category = cat === 'all' ? null : cat;
            currentFilters.page = 1;
            
            fetchAndRenderProducts();
        });
    });
    
    // Brand filtering
    brandItems.forEach(item => {
        item.addEventListener('click', function() {
            const brand = this.getAttribute('data-brand');
            if (this.classList.contains('selected')) {
                this.classList.remove('selected');
                currentFilters.brand = null;
            } else {
                brandItems.forEach(b => b.classList.remove('selected'));
                this.classList.add('selected');
                currentFilters.brand = brand;
            }
            currentFilters.page = 1;
            fetchAndRenderProducts();
            document.getElementById('brandDropdown').classList.remove('show');
        });
    });
    
    // Price filtering
    priceItems.forEach(item => {
        item.addEventListener('click', function() {
            const price = this.getAttribute('data-price');
            if (this.classList.contains('selected')) {
                this.classList.remove('selected');
                currentFilters.price = null;
                currentFilters.minPrice = null;
                currentFilters.maxPrice = null;
            } else {
                priceItems.forEach(p => p.classList.remove('selected'));
                this.classList.add('selected');
                currentFilters.price = price;
                currentFilters.minPrice = priceRanges[price].min;
                currentFilters.maxPrice = priceRanges[price].max;
            }
            currentFilters.page = 1;
            fetchAndRenderProducts();
            document.getElementById('priceDropdown').classList.remove('show');
        });
    });
    
    // Apply custom price range
    applyPriceRangeButton.addEventListener('click', function() {
        const minPrice = minPriceInput.value ? parseInt(minPriceInput.value) : null;
        const maxPrice = maxPriceInput.value ? parseInt(maxPriceInput.value) : null;
        
        if (minPrice !== null || maxPrice !== null) {
            priceItems.forEach(p => p.classList.remove('selected'));
            currentFilters.price = 'custom';
            currentFilters.minPrice = minPrice;
            currentFilters.maxPrice = maxPrice;
            currentFilters.page = 1;
            fetchAndRenderProducts();
            document.getElementById('priceDropdown').classList.remove('show');
        }
    });
    
    // Sort filtering
    sortItems.forEach(item => {
        item.addEventListener('click', function() {
            const sort = this.getAttribute('data-sort');
            if (this.classList.contains('selected')) {
                this.classList.remove('selected');
                currentFilters.sort = null;
            } else {
                sortItems.forEach(s => s.classList.remove('selected'));
                this.classList.add('selected');
                currentFilters.sort = sort;
            }
            fetchAndRenderProducts();
            document.getElementById('sortDropdown').classList.remove('show');
        });
    });
    
    // Search functionality
    searchButton.addEventListener('click', function() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        currentFilters.search = searchTerm.length > 0 ? searchTerm : null;
        currentFilters.page = 1;
        fetchAndRenderProducts();
    });
    
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const searchTerm = searchInput.value.trim().toLowerCase();
            currentFilters.search = searchTerm.length > 0 ? searchTerm : null;
            currentFilters.page = 1;
            fetchAndRenderProducts();
        }
    });
    
    // Clear all filters
    clearFiltersButton.addEventListener('click', clearAllFilters);
    clearFiltersNoResultsButton.addEventListener('click', clearAllFilters);
    
    // Core function to fetch and render products
    async function fetchAndRenderProducts() {
        if (!window.API) {
            console.error('API service not loaded!');
            return;
        }

        // Show loading state
        productsContainer.innerHTML = '<div style="text-align: center; width: 100%; padding: 20px;">Đang tải sản phẩm...</div>';
        
        updateActiveFilters();

        try {
            // Build query params
            const params = {};
            if (currentFilters.category) params.category = currentFilters.category;
            if (currentFilters.brand) params.brand = currentFilters.brand;
            if (currentFilters.sort) params.sort = currentFilters.sort;
            if (currentFilters.search) params.search = currentFilters.search;
            if (currentFilters.minPrice !== null) params.minPrice = currentFilters.minPrice;
            if (currentFilters.maxPrice !== null) params.maxPrice = currentFilters.maxPrice;
            params.page = currentFilters.page;
            params.limit = currentFilters.limit;

            const response = await window.API.getProducts(params);
            
            if (response.success) {
                renderProducts(response.data.products);
                renderPagination(response.data.pagination);
            } else {
                showNoResults();
            }
        } catch (error) {
            console.error('Failed to fetch products:', error);
            productsContainer.innerHTML = '<div style="text-align: center; width: 100%; padding: 20px; color: red;">Lỗi tải dữ liệu. Vui lòng thử lại sau.</div>';
        }
    }

    function renderProducts(products) {
        if (!products || products.length === 0) {
            showNoResults();
            return;
        }

        noResults.classList.add('hidden');
        productsContainer.classList.remove('hidden');
        paginationContainer.classList.remove('hidden');
        productsContainer.innerHTML = '';

        products.forEach(product => {
            const imagePath = fixImagePath(product.image_url);
            let ratingStars = '';
            for (let i = 0; i < 5; i++) {
                if (i < Math.round(product.rating_avg || 0)) {
                    ratingStars += '<i class="fas fa-star"></i>';
                } else {
                    ratingStars += '<i class="far fa-star"></i>';
                }
            }

            const html = `
                <div class="product-card" data-category="${product.category_slug}" data-brand="${product.brand_slug}" data-price="${product.price}">
                    <div class="product-image">
                        ${product.tag ? `<div class="product-tag">${product.tag}</div>` : ''}
                        <img src="${imagePath}" alt="${product.name}" onerror="this.src='/image/placeholder.webp'">
                    </div>
                    <div class="product-info">
                        <div class="product-category">${product.category_name || 'Khác'}</div>
                        <h3 class="product-name">${product.name}</h3>
                        <div class="product-price">
                            ${product.original_price ? `<span class="old-price">${formatPrice(product.original_price)}</span>` : ''}
                            ${formatPrice(product.price)}
                        </div>
                        <div class="product-rating">
                            ${ratingStars}
                            (${product.rating_count || 0})
                        </div>
                        <a href="${product.slug}.html" class="product-button">Xem chi tiết</a>
                        <button id="add-to-cart-btn" class="product-button" style="margin-top: 10px; background-color: #f1f1f1; color: #333;" 
                                data-id="${product.id}" 
                                data-name="${product.name}" 
                                data-price="${product.price}" 
                                data-image="${product.image_url}">
                            Thêm vào giỏ
                        </button>
                    </div>
                </div>
            `;
            productsContainer.insertAdjacentHTML('beforeend', html);
        });

        // Add event listeners for new add-to-cart buttons
        document.querySelectorAll('#add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                // trigger existing add to cart logic globally or replicate it here
                const id = this.getAttribute('data-id');
                const name = this.getAttribute('data-name');
                const price = parseInt(this.getAttribute('data-price'));
                const image = this.getAttribute('data-image');
                addToCartGlobal({ id, name, price, image, quantity: 1 });
            });
        });
    }

    function showNoResults() {
        noResults.classList.remove('hidden');
        productsContainer.classList.add('hidden');
        paginationContainer.classList.add('hidden');
    }

    function renderPagination(pagination) {
        if (!paginationContainer) return;
        paginationContainer.innerHTML = '';
        
        if (pagination.totalPages <= 1) return;

        let html = '<ul class="pagination-list" style="display:flex; list-style:none; gap:10px; justify-content:center; padding: 20px 0;">';
        
        // Prev
        if (pagination.page > 1) {
            html += `<li><a href="#" class="page-link" data-page="${pagination.page - 1}">Trước</a></li>`;
        }

        // Pages
        for (let i = 1; i <= pagination.totalPages; i++) {
            html += `<li><a href="#" class="page-link ${i === pagination.page ? 'active' : ''}" style="${i === pagination.page ? 'font-weight:bold; text-decoration:underline;' : ''}" data-page="${i}">${i}</a></li>`;
        }

        // Next
        if (pagination.page < pagination.totalPages) {
            html += `<li><a href="#" class="page-link" data-page="${pagination.page + 1}">Sau</a></li>`;
        }
        
        html += '</ul>';
        paginationContainer.innerHTML = html;

        document.querySelectorAll('.page-link').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                currentFilters.page = parseInt(this.getAttribute('data-page'));
                fetchAndRenderProducts();
                document.querySelector('.products-section').scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    // Helper: Global addToCart (simplified version of product-script.js)
    function addToCartGlobal(product) {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const existing = cart.findIndex(item => item.id == product.id);
        if (existing !== -1) {
            cart[existing].quantity += product.quantity;
        } else {
            cart.push(product);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        alert('Đã thêm sản phẩm vào giỏ hàng!');
    }

    function fixImagePath(imagePath) {
        if (!imagePath) return '/image/placeholder.webp';
        if (imagePath.startsWith('//')) return imagePath.replace('//', '/');
        return imagePath;
    }

    function formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
    }
    
    function updateActiveFilters() {
        activeFiltersContainer.innerHTML = '';
        
        if (currentFilters.category) {
            addFilterTag('Danh mục: ' + getCategoryName(currentFilters.category), 'category');
        }
        if (currentFilters.brand) {
            addFilterTag('Thương hiệu: ' + getBrandName(currentFilters.brand), 'brand');
        }
        if (currentFilters.price) {
            if (currentFilters.price === 'custom') {
                const min = currentFilters.minPrice !== null ? formatPrice(currentFilters.minPrice) : 'Không giới hạn';
                const max = currentFilters.maxPrice !== null ? formatPrice(currentFilters.maxPrice) : 'Không giới hạn';
                addFilterTag(`Giá: ${min} - ${max}`, 'price');
            } else {
                addFilterTag('Giá: ' + getPriceName(currentFilters.price), 'price');
            }
        }
        if (currentFilters.search) {
            addFilterTag('Tìm kiếm: ' + currentFilters.search, 'search');
        }
        if (currentFilters.sort) {
            addFilterTag('Sắp xếp: ' + getSortName(currentFilters.sort), 'sort');
        }
    }
    
    function addFilterTag(text, type) {
        const tag = document.createElement('div');
        tag.className = 'filter-tag';
        tag.innerHTML = `${text} <span class="remove-filter" data-type="${type}"><i class="fas fa-times"></i></span>`;
        
        tag.querySelector('.remove-filter').addEventListener('click', function() {
            const filterType = this.getAttribute('data-type');
            switch (filterType) {
                case 'category':
                    currentFilters.category = null;
                    categoryTabs.forEach(tab => {
                        if (tab.getAttribute('data-category') === 'all') tab.classList.add('active');
                        else tab.classList.remove('active');
                    });
                    break;
                case 'brand':
                    currentFilters.brand = null;
                    brandItems.forEach(item => item.classList.remove('selected'));
                    break;
                case 'price':
                    currentFilters.price = null;
                    currentFilters.minPrice = null;
                    currentFilters.maxPrice = null;
                    priceItems.forEach(item => item.classList.remove('selected'));
                    minPriceInput.value = '';
                    maxPriceInput.value = '';
                    break;
                case 'search':
                    currentFilters.search = null;
                    searchInput.value = '';
                    break;
                case 'sort':
                    currentFilters.sort = null;
                    sortItems.forEach(item => item.classList.remove('selected'));
                    break;
            }
            currentFilters.page = 1;
            fetchAndRenderProducts();
        });
        activeFiltersContainer.appendChild(tag);
    }
    
    function clearAllFilters() {
        currentFilters = { category: null, brand: null, price: null, minPrice: null, maxPrice: null, sort: null, search: null, page: 1, limit: 12 };
        
        categoryTabs.forEach(tab => {
            if (tab.getAttribute('data-category') === 'all') tab.classList.add('active');
            else tab.classList.remove('active');
        });
        
        brandItems.forEach(item => item.classList.remove('selected'));
        priceItems.forEach(item => item.classList.remove('selected'));
        sortItems.forEach(item => item.classList.remove('selected'));
        
        minPriceInput.value = '';
        maxPriceInput.value = '';
        searchInput.value = '';
        
        fetchAndRenderProducts();
    }
    
    function getCategoryName(category) {
        const categories = { 'laptop': 'Laptop', 'smartphone': 'Smartphone', 'tablet': 'Tablet', 'tainghe': 'Tai nghe', 'phukien': 'Phụ kiện' };
        return categories[category] || category;
    }
    
    function getBrandName(brand) {
        const brands = { 'apple': 'Apple', 'samsung': 'Samsung', 'dell': 'Dell', 'asus': 'Asus', 'sony': 'Sony', 'logitech': 'Logitech', 'xiaomi': 'Xiaomi', 'lenovo': 'Lenovo' };
        return brands[brand] || brand;
    }
    
    function getPriceName(price) {
        const prices = { 'low': 'Dưới 5 triệu', 'medium': '5 - 15 triệu', 'high': '15 - 30 triệu', 'premium': 'Trên 30 triệu' };
        return prices[price] || price;
    }
    
    function getSortName(sort) {
        const sorts = { 'newest': 'Mới nhất', 'price-asc': 'Giá tăng dần', 'price-desc': 'Giá giảm dần', 'rating': 'Đánh giá cao' };
        return sorts[sort] || sort;
    }

    // Initial fetch
    fetchAndRenderProducts();
});
