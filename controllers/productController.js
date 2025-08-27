const Product = require('../models/product');
const Category = require('../models/category');

// Контроллер товаров
const productController = {
    // Главная страница с товарами
    getHomePage: async (req, res) => {
        try {
            const products = await Product.getAllProducts();
            const categories = await Category.getAllCategories();
            
            res.render('index', {
                title: 'Интернет-магазин',
                products,
                categories,
                user: req.session.user || null
            });
        } catch (err) {
            console.error('Error getting home page:', err);
            res.status(500).render('error', { 
                message: 'Ошибка при загрузке страницы',
                error: err
            });
        }
    },
    
    // Страница со всеми товарами
    getAllProducts: async (req, res) => {
        try {
            const products = await Product.getAllProducts();
            const categories = await Category.getAllCategories();
            
            res.render('products/index', {
                title: 'Все товары',
                products,
                categories,
                searchTerm: null,
                user: req.session.user || null
            });
        } catch (err) {
            console.error('Error getting all products:', err);
            res.status(500).render('error', { 
                message: 'Ошибка при загрузке товаров',
                error: err
            });
        }
    },
    
    // Получение товара по ID
    getProductById: async (req, res) => {
        try {
            const productId = req.params.id;
            const product = await Product.getProductById(productId);
            
            if (!product) {
                return res.status(404).render('error', { 
                    message: 'Товар не найден',
                    error: { status: 404 }
                });
            }
            
            const sizes = await Product.getProductSizes(productId);
            const categories = await Category.getAllCategories();
            
            res.render('product', {
                title: product.ProductName,
                product,
                sizes,
                categories,
                user: req.session.user || null
            });
        } catch (err) {
            console.error('Error getting product:', err);
            res.status(500).render('error', { 
                message: 'Ошибка при загрузке товара',
                error: err
            });
        }
    },
    
    // Получение товаров по категории
    getProductsByCategory: async (req, res) => {
        try {
            const categoryId = req.params.id;
            const products = await Product.getProductsByCategory(categoryId);
            const categories = await Category.getAllCategories();
            const currentCategory = await Category.getCategoryById(categoryId);
            
            if (!currentCategory) {
                return res.status(404).render('error', { 
                    message: 'Категория не найдена',
                    error: { status: 404 }
                });
            }
            
            res.render('category', {
                title: currentCategory.CategoryName,
                products,
                categories,
                currentCategory,
                user: req.session.user || null
            });
        } catch (err) {
            console.error('Error getting category products:', err);
            res.status(500).render('error', { 
                message: 'Ошибка при загрузке категории',
                error: err
            });
        }
    },
    
    // Фильтрация товаров (AJAX)
    filterProducts: async (req, res) => {
        try {
            const filters = {
                minPrice: req.query.minPrice,
                maxPrice: req.query.maxPrice,
                isNew: req.query.new === 'true',
                isSale: req.query.sale === 'true',
                categoryId: req.query.categoryId,
                sizes: req.query.sizes ? req.query.sizes.split(',') : []
            };
            
            const products = await Product.filterProducts(filters);
            res.json(products);
        } catch (err) {
            console.error('Error filtering products:', err);
            res.status(500).json({ error: 'Ошибка при фильтрации товаров' });
        }
    },
    
    // Поиск товаров
    searchProducts: async (req, res) => {
        try {
            const searchTerm = req.query.q || '';
            const products = await Product.searchProducts(searchTerm);
            const categories = await Category.getAllCategories();
            
            res.render('search', { 
                title: 'Результаты поиска', 
                products,
                categories,
                searchTerm,
                user: req.session.user || null
            });
        } catch (err) {
            console.error('Error searching products:', err);
            res.status(500).render('search-error', { 
                message: 'Ошибка при поиске товаров',
                error: err,
                user: req.session.user || null
            });
        }
    }
};

module.exports = productController; 