const Order = require('../models/order');
const Product = require('../models/product');

// Контроллер заказов
const orderController = {
    // Создание заказа из корзины
    createOrder: async (req, res) => {
        try {
            const { name, email, phone, address, cartItems } = req.body;
            
            // Проверяем обязательные поля
            if (!name || !email || !phone || !address || !cartItems || !cartItems.length) {
                return res.status(400).json({
                    success: false,
                    message: 'Все поля обязательны для заполнения'
                });
            }
            
            const items = JSON.parse(cartItems);
            
            // Проверяем наличие элементов в корзине
            if (!items.length) {
                return res.status(400).json({
                    success: false,
                    message: 'Корзина пуста'
                });
            }
            
            // Рассчитываем общую стоимость
            let totalAmount = 0;
            const orderItems = [];
            
            for (const item of items) {
                const product = await Product.getProductById(item.productId);
                if (!product) {
                    return res.status(400).json({
                        success: false,
                        message: `Товар с ID ${item.productId} не найден`
                    });
                }
                
                totalAmount += product.Price * item.quantity;
                orderItems.push({
                    productId: item.productId,
                    sizeId: item.sizeId,
                    quantity: item.quantity,
                    price: product.Price
                });
            }
            
            // Данные заказа
            const orderData = {
                userId: req.session.user ? req.session.user.id : null,
                totalAmount,
                customerName: name,
                customerEmail: email,
                customerPhone: phone,
                shippingAddress: address,
                items: orderItems
            };
            
            // Создаем заказ
            const orderId = await Order.createOrder(orderData);
            
            // Успешный ответ
            res.json({
                success: true,
                orderId,
                message: 'Заказ успешно создан'
            });
        } catch (err) {
            console.error('Create order error:', err);
            res.status(500).json({
                success: false,
                message: 'Ошибка при создании заказа'
            });
        }
    },
    
    // Просмотр деталей заказа
    getOrderDetails: async (req, res) => {
        try {
            // Проверяем авторизацию
            if (!req.session.user) {
                return res.redirect('/login');
            }
            
            const orderId = req.params.id;
            const order = await Order.getOrderById(orderId);
            
            // Проверяем существование заказа и права доступа
            if (!order || (order.UserID !== req.session.user.id && !req.session.user.isAdmin)) {
                return res.status(404).render('error', {
                    message: 'Заказ не найден или у вас нет доступа',
                    error: { status: 404 }
                });
            }
            
            const orderItems = await Order.getOrderItems(orderId);
            
            res.render('order-details', {
                title: `Заказ #${orderId}`,
                order,
                orderItems,
                user: req.session.user
            });
        } catch (err) {
            console.error('Order details error:', err);
            res.status(500).render('error', {
                message: 'Ошибка при загрузке заказа',
                error: err
            });
        }
    }
};

module.exports = orderController; 