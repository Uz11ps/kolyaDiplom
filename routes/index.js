const express = require('express');
const router = express.Router();

// Контроллеры
const productController = require('../controllers/productController');
const userController = require('../controllers/userController');
const orderController = require('../controllers/orderController');

// Middleware для проверки авторизации
const isAuthenticated = (req, res, next) => {
    if (req.session.user) {
        return next();
    }
    res.redirect('/login');
};

// Маршруты для товаров
router.get('/', productController.getHomePage);
router.get('/products', productController.getAllProducts);
router.get('/product/:id', productController.getProductById);
router.get('/category/:id', productController.getProductsByCategory);
router.get('/search', productController.searchProducts);
router.get('/api/products/filter', productController.filterProducts);

// Маршруты для пользователей
router.get('/login', userController.getLoginPage);
router.post('/login', userController.login);
router.get('/register', userController.getRegisterPage);
router.post('/register', userController.register);
router.get('/logout', userController.logout);
router.get('/profile', isAuthenticated, userController.getProfilePage);
router.post('/profile/update', isAuthenticated, userController.updateProfile);

// Маршруты для заказов
router.post('/api/orders', orderController.createOrder);
router.get('/order/:id', isAuthenticated, orderController.getOrderDetails);

module.exports = router; 