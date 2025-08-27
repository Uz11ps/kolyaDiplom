document.addEventListener('DOMContentLoaded', function() {
    // Инициализация элементов
    initCart();
    initFilters();
    
    // Обработчики
    setupModalHandlers();
    setupCartHandlers();
    
    // Обновляем счетчик товаров в корзине
    updateCartCount();
});

// Инициализация корзины
function initCart() {
    // Проверяем наличие корзины в localStorage
    if (!localStorage.getItem('cart')) {
        localStorage.setItem('cart', JSON.stringify([]));
    }
    
    // Обработчики для кнопок "Добавить в корзину" на странице товаров
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.dataset.id);
            const productName = this.dataset.name;
            const productPrice = parseFloat(this.dataset.price);
            const productImage = this.closest('.product-card').querySelector('img').src;
            
            // Создаем модальное окно для выбора размера
            createSizeSelectionModal(productId, productName, productPrice, productImage);
        });
    });
}

// Создание модального окна выбора размера
function createSizeSelectionModal(productId, productName, productPrice, productImage) {
    // Запрашиваем доступные размеры для товара
    fetch(`/api/products/${productId}/sizes`)
        .then(response => response.json())
        .then(sizes => {
            if (!sizes.length) {
                alert('Для данного товара нет доступных размеров');
                return;
            }
            
            // Создаем модальное окно
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.style.display = 'block';
            
            // Создаем содержимое модального окна
            let modalContent = `
                <div class="modal-content">
                    <span class="close-modal">&times;</span>
                    <h2>Выберите размер</h2>
                    <div class="product-preview">
                        <img src="${productImage}" alt="${productName}" style="max-width: 100px; max-height: 100px; object-fit: cover;">
                        <div>
                            <h3>${productName}</h3>
                            <p>${productPrice} руб.</p>
                        </div>
                    </div>
                    <div class="size-selection">
                        <div class="size-buttons">
            `;
            
            // Добавляем кнопки размеров
            sizes.forEach(size => {
                modalContent += `
                    <button class="size-btn" data-size="${size.SizeID}" data-name="${size.SizeName}">${size.SizeName}</button>
                `;
            });
            
            modalContent += `
                        </div>
                    </div>
                    <div class="quantity-selection" style="margin-top: 20px;">
                        <h3>Количество:</h3>
                        <div class="quantity-selector">
                            <button class="quantity-btn quantity-minus">-</button>
                            <input type="number" id="modal-quantity" value="1" min="1" max="10">
                            <button class="quantity-btn quantity-plus">+</button>
                        </div>
                    </div>
                    <button id="add-to-cart-confirm" class="button button-primary" style="width: 100%; margin-top: 20px;" disabled>Добавить в корзину</button>
                </div>
            `;
            
            modal.innerHTML = modalContent;
            document.body.appendChild(modal);
            
            // Обработчик закрытия модального окна
            modal.querySelector('.close-modal').addEventListener('click', function() {
                document.body.removeChild(modal);
            });
            
            // Обработчики выбора размера
            let selectedSize = null;
            modal.querySelectorAll('.size-btn').forEach(button => {
                button.addEventListener('click', function() {
                    modal.querySelectorAll('.size-btn').forEach(btn => btn.classList.remove('active'));
                    this.classList.add('active');
                    selectedSize = {
                        id: parseInt(this.dataset.size),
                        name: this.dataset.name
                    };
                    modal.querySelector('#add-to-cart-confirm').disabled = false;
                });
            });
            
            // Обработчики изменения количества
            const quantityInput = modal.querySelector('#modal-quantity');
            
            modal.querySelector('.quantity-minus').addEventListener('click', function() {
                let currentValue = parseInt(quantityInput.value);
                if (currentValue > 1) {
                    quantityInput.value = currentValue - 1;
                }
            });
            
            modal.querySelector('.quantity-plus').addEventListener('click', function() {
                let currentValue = parseInt(quantityInput.value);
                if (currentValue < 10) {
                    quantityInput.value = currentValue + 1;
                }
            });
            
            // Обработчик подтверждения добавления в корзину
            modal.querySelector('#add-to-cart-confirm').addEventListener('click', function() {
                if (!selectedSize) {
                    alert('Пожалуйста, выберите размер');
                    return;
                }
                
                const quantity = parseInt(quantityInput.value);
                
                // Создаем объект товара для корзины
                const cartItem = {
                    productId: productId,
                    name: productName,
                    price: productPrice,
                    image: productImage,
                    sizeId: selectedSize.id,
                    sizeName: selectedSize.name,
                    quantity: quantity
                };
                
                // Добавляем товар в корзину
                addToCart(cartItem);
                
                // Закрываем модальное окно
                document.body.removeChild(modal);
                
                // Показываем уведомление
                alert('Товар добавлен в корзину!');
            });
        })
        .catch(error => {
            console.error('Error fetching sizes:', error);
            alert('Ошибка при получении размеров. Попробуйте позже.');
        });
}

// Добавление товара в корзину
function addToCart(item) {
    // Получаем текущую корзину из localStorage
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    // Проверяем, есть ли уже такой товар в корзине
    const existingItemIndex = cart.findIndex(cartItem => 
        cartItem.productId === item.productId && cartItem.sizeId === item.sizeId
    );
    
    if (existingItemIndex !== -1) {
        // Если товар уже есть, увеличиваем количество
        cart[existingItemIndex].quantity += item.quantity;
    } else {
        // Если товара нет, добавляем новый
        cart.push(item);
    }
    
    // Сохраняем корзину в localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Обновляем счетчик товаров в корзине
    updateCartCount();
}

// Обновление счетчика товаров в корзине
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Обновляем счетчик
    document.querySelector('.cart-count').textContent = count;
}

// Настройка обработчиков модальных окон
function setupModalHandlers() {
    // Открытие модального окна корзины
    document.getElementById('cart-button').addEventListener('click', function(e) {
        e.preventDefault();
        renderCartItems();
        document.getElementById('cart-modal').style.display = 'block';
    });
    
    // Закрытие модальных окон
    document.querySelectorAll('.close-modal').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
    
    // Закрытие модальных окон при клике вне их содержимого
    window.addEventListener('click', function(e) {
        document.querySelectorAll('.modal').forEach(modal => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}

// Настройка обработчиков корзины
function setupCartHandlers() {
    // Очистка корзины
    document.getElementById('clear-cart').addEventListener('click', function() {
        if (confirm('Вы уверены, что хотите очистить корзину?')) {
            localStorage.setItem('cart', JSON.stringify([]));
            updateCartCount();
            renderCartItems();
        }
    });
    
    // Переход к оформлению заказа
    document.getElementById('checkout-button').addEventListener('click', function() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        
        if (cart.length === 0) {
            alert('Корзина пуста');
            return;
        }
        
        // Закрываем модальное окно корзины
        document.getElementById('cart-modal').style.display = 'none';
        
        // Открываем модальное окно оформления заказа
        document.getElementById('checkout-modal').style.display = 'block';
        
        // Заполняем поля формы, если пользователь авторизован
        fetch('/api/user/profile')
            .then(response => {
                if (response.ok) {
                    return response.json();
                }
                throw new Error('Unauthorized');
            })
            .then(user => {
                document.getElementById('name').value = user.FullName || '';
                document.getElementById('email').value = user.Email || '';
                document.getElementById('phone').value = user.Phone || '';
                document.getElementById('address').value = user.Address || '';
            })
            .catch(error => {
                console.log('User not logged in or error fetching profile:', error);
            });
    });
    
    // Обработка отправки формы заказа
    document.getElementById('order-form').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        
        if (cart.length === 0) {
            alert('Корзина пуста');
            return;
        }
        
        // Собираем данные формы
        const orderData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            address: document.getElementById('address').value,
            comment: document.getElementById('comment').value,
            cartItems: JSON.stringify(cart)
        };
        
        // Отправляем заказ на сервер
        fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Очищаем корзину
                localStorage.setItem('cart', JSON.stringify([]));
                updateCartCount();
                
                // Закрываем модальное окно
                document.getElementById('checkout-modal').style.display = 'none';
                
                // Показываем уведомление об успешном оформлении заказа
                alert('Заказ успешно оформлен! Номер вашего заказа: ' + data.orderId);
                
                // Перенаправляем на страницу заказа, если пользователь авторизован
                if (data.redirectUrl) {
                    window.location.href = data.redirectUrl;
                }
            } else {
                alert('Ошибка при оформлении заказа: ' + data.message);
            }
        })
        .catch(error => {
            console.error('Error creating order:', error);
            alert('Произошла ошибка при оформлении заказа. Пожалуйста, попробуйте позже.');
        });
    });
}

// Отрисовка товаров в корзине
function renderCartItems() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartTotalAmount = document.getElementById('cart-total-amount');
    
    // Очищаем контейнер
    cartItemsContainer.innerHTML = '';
    
    // Если корзина пуста
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Ваша корзина пуста</p>';
        cartTotalAmount.textContent = '0';
        return;
    }
    
    // Считаем общую стоимость
    let totalAmount = 0;
    
    // Добавляем товары
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        totalAmount += itemTotal;
        
        const cartItemElement = document.createElement('div');
        cartItemElement.className = 'cart-item';
        cartItemElement.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-details">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">${item.price} руб.</div>
                <div class="cart-item-size">Размер: ${item.sizeName}</div>
            </div>
            <div class="cart-item-quantity">
                <button class="quantity-decrease">-</button>
                <span>${item.quantity}</span>
                <button class="quantity-increase">+</button>
            </div>
            <div class="cart-item-total">${itemTotal} руб.</div>
            <div class="cart-item-remove" data-index="${index}">&times;</div>
        `;
        
        cartItemsContainer.appendChild(cartItemElement);
        
        // Обработчик увеличения количества
        cartItemElement.querySelector('.quantity-increase').addEventListener('click', function() {
            if (item.quantity < 10) {
                item.quantity++;
                updateCart(cart);
                renderCartItems();
            }
        });
        
        // Обработчик уменьшения количества
        cartItemElement.querySelector('.quantity-decrease').addEventListener('click', function() {
            if (item.quantity > 1) {
                item.quantity--;
                updateCart(cart);
                renderCartItems();
            }
        });
        
        // Обработчик удаления товара
        cartItemElement.querySelector('.cart-item-remove').addEventListener('click', function() {
            const index = parseInt(this.dataset.index);
            cart.splice(index, 1);
            updateCart(cart);
            renderCartItems();
        });
    });
    
    // Обновляем общую стоимость
    cartTotalAmount.textContent = totalAmount;
}

// Обновление корзины
function updateCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

// Инициализация фильтров товаров
function initFilters() {
    if (!document.getElementById('apply-filters')) {
        return; // Если на странице нет фильтров, выходим
    }
    
    // Обработчик применения фильтров
    document.getElementById('apply-filters').addEventListener('click', function() {
        applyFilters();
    });
    
    // Обработчик сброса фильтров
    document.getElementById('reset-filters').addEventListener('click', function() {
        resetFilters();
    });
    
    // Активация кнопок размеров
    document.querySelectorAll('.size-btn').forEach(button => {
        button.addEventListener('click', function() {
            this.classList.toggle('active');
        });
    });
}

// Применение фильтров
function applyFilters() {
    // Собираем параметры фильтров
    const minPrice = document.getElementById('minPrice').value;
    const maxPrice = document.getElementById('maxPrice').value;
    const isNew = document.getElementById('new-filter').checked;
    const isSale = document.getElementById('sale-filter').checked;
    
    // Получаем выбранные категории
    const categoryFilters = document.querySelectorAll('.category-filter:checked');
    const categories = Array.from(categoryFilters).map(checkbox => checkbox.value);
    
    // Получаем выбранные размеры
    const sizeButtons = document.querySelectorAll('.size-btn.active');
    const sizes = Array.from(sizeButtons).map(button => button.dataset.size);
    
    // Формируем URL для запроса
    let url = '/api/products/filter?';
    const params = [];
    
    if (minPrice) params.push(`minPrice=${minPrice}`);
    if (maxPrice) params.push(`maxPrice=${maxPrice}`);
    if (isNew) params.push('new=true');
    if (isSale) params.push('sale=true');
    if (categories.length) params.push(`categoryId=${categories.join(',')}`);
    if (sizes.length) params.push(`sizes=${sizes.join(',')}`);
    
    url += params.join('&');
    
    // Отправляем запрос на сервер
    fetch(url)
        .then(response => response.json())
        .then(products => {
            renderFilteredProducts(products);
        })
        .catch(error => {
            console.error('Error filtering products:', error);
            alert('Ошибка при фильтрации товаров. Пожалуйста, попробуйте позже.');
        });
}

// Сброс фильтров
function resetFilters() {
    // Сбрасываем поля фильтров
    document.getElementById('minPrice').value = '';
    document.getElementById('maxPrice').value = '';
    document.getElementById('new-filter').checked = false;
    document.getElementById('sale-filter').checked = false;
    
    // Сбрасываем выбранные категории
    document.querySelectorAll('.category-filter').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Сбрасываем выбранные размеры
    document.querySelectorAll('.size-btn').forEach(button => {
        button.classList.remove('active');
    });
    
    // Загружаем все товары
    fetch('/api/products')
        .then(response => response.json())
        .then(products => {
            renderFilteredProducts(products);
        })
        .catch(error => {
            console.error('Error fetching products:', error);
        });
}

// Отрисовка отфильтрованных товаров
function renderFilteredProducts(products) {
    const productsContainer = document.getElementById('products-container');
    
    // Очищаем контейнер
    productsContainer.innerHTML = '';
    
    // Если товары не найдены
    if (products.length === 0) {
        productsContainer.innerHTML = '<p class="no-products">Товары не найдены</p>';
        return;
    }
    
    // Добавляем товары
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.dataset.id = product.ProductID;
        productCard.dataset.price = product.Price;
        productCard.dataset.category = product.CategoryID;
        productCard.dataset.new = product.IsNew ? 'true' : 'false';
        productCard.dataset.sale = product.IsSale ? 'true' : 'false';
        
        productCard.innerHTML = `
            <div class="product-image">
                <img src="${product.ImageURL || '/images/placeholder.jpg'}" alt="${product.ProductName}">
                ${product.IsNew ? '<span class="badge new">Новинка</span>' : ''}
                ${product.IsSale ? '<span class="badge sale">Скидка</span>' : ''}
            </div>
            
            <div class="product-info">
                <h3 class="product-title">${product.ProductName}</h3>
                <div class="product-price">
                    ${product.OldPrice ? `<span class="old-price">${product.OldPrice} руб.</span>` : ''}
                    <span class="current-price">${product.Price} руб.</span>
                </div>
                <a href="/product/${product.ProductID}" class="button button-primary">Подробнее</a>
                <button class="button button-secondary add-to-cart" data-id="${product.ProductID}" data-name="${product.ProductName}" data-price="${product.Price}">
                    <i class="fas fa-shopping-cart"></i> В корзину
                </button>
            </div>
        `;
        
        productsContainer.appendChild(productCard);
        
        // Добавляем обработчик для кнопки "В корзину"
        productCard.querySelector('.add-to-cart').addEventListener('click', function() {
            const productId = parseInt(this.dataset.id);
            const productName = this.dataset.name;
            const productPrice = parseFloat(this.dataset.price);
            const productImage = this.closest('.product-card').querySelector('img').src;
            
            createSizeSelectionModal(productId, productName, productPrice, productImage);
        });
    });
} 