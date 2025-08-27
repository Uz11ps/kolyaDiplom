const { executeQuery } = require('./db');

// Модель товара
const Product = {
    // Получение всех товаров
    getAllProducts: async function() {
        const query = `
            SELECT p.*, c.CategoryName 
            FROM Products p
            JOIN Categories c ON p.CategoryID = c.CategoryID
        `;
        return await executeQuery(query);
    },

    // Получение товара по ID
    getProductById: async function(id) {
        const query = `
            SELECT p.*, c.CategoryName 
            FROM Products p
            JOIN Categories c ON p.CategoryID = c.CategoryID
            WHERE p.ProductID = @p0
        `;
        const params = [{ value: id }];
        const results = await executeQuery(query, params);
        return results[0];
    },

    // Получение размеров для товара
    getProductSizes: async function(productId) {
        const query = `
            SELECT s.SizeID, s.SizeName, ps.Quantity
            FROM ProductSizes ps
            JOIN Sizes s ON ps.SizeID = s.SizeID
            WHERE ps.ProductID = @p0 AND ps.Quantity > 0
        `;
        const params = [{ value: productId }];
        return await executeQuery(query, params);
    },

    // Получение товаров по категории
    getProductsByCategory: async function(categoryId) {
        const query = `
            SELECT p.*, c.CategoryName 
            FROM Products p
            JOIN Categories c ON p.CategoryID = c.CategoryID
            WHERE p.CategoryID = @p0
        `;
        const params = [{ value: categoryId }];
        return await executeQuery(query, params);
    },

    // Фильтрация товаров
    filterProducts: async function(filters) {
        let query = `
            SELECT p.*, c.CategoryName 
            FROM Products p
            JOIN Categories c ON p.CategoryID = c.CategoryID
            WHERE 1=1
        `;
        
        const params = [];
        
        // Добавление фильтров
        if (filters.minPrice) {
            params.push({ value: parseFloat(filters.minPrice) });
            query += ` AND p.Price >= @p${params.length - 1}`;
        }
        
        if (filters.maxPrice) {
            params.push({ value: parseFloat(filters.maxPrice) });
            query += ` AND p.Price <= @p${params.length - 1}`;
        }
        
        if (filters.isNew) {
            params.push({ value: 1 });
            query += ` AND p.IsNew = @p${params.length - 1}`;
        }
        
        if (filters.isSale) {
            params.push({ value: 1 });
            query += ` AND p.IsSale = @p${params.length - 1}`;
        }
        
        if (filters.categoryId) {
            params.push({ value: parseInt(filters.categoryId) });
            query += ` AND p.CategoryID = @p${params.length - 1}`;
        }
        
        // Поиск по наличию размеров
        if (filters.sizes && filters.sizes.length > 0) {
            query = `
                SELECT DISTINCT p.*, c.CategoryName 
                FROM Products p
                JOIN Categories c ON p.CategoryID = c.CategoryID
                JOIN ProductSizes ps ON p.ProductID = ps.ProductID
                WHERE ps.SizeID IN (${filters.sizes.map((_, i) => `@p${params.length + i}`).join(',')})
                AND ps.Quantity > 0
                ${query.split('WHERE 1=1')[1]}
            `;
            
            filters.sizes.forEach(size => {
                params.push({ value: parseInt(size) });
            });
        }
        
        return await executeQuery(query, params);
    },

    // Поиск товаров
    searchProducts: async function(searchTerm) {
        // Проверка на пустой поисковый запрос
        if (!searchTerm || searchTerm.trim() === '') {
            return await this.getAllProducts();
        }
        
        try {
            // Используем чистый запрос SQL без параметров, добавив значение напрямую
            // Это не самая безопасная практика, но поможет избежать проблем с кодировкой
            const query = `
                SELECT p.*, c.CategoryName 
                FROM Products p
                JOIN Categories c ON p.CategoryID = c.CategoryID
                WHERE p.ProductName LIKE N'%${searchTerm.replace(/'/g, "''")}%' 
                OR p.Description LIKE N'%${searchTerm.replace(/'/g, "''")}%'
            `;
            
            return await executeQuery(query, []);
        } catch (err) {
            console.error('Error in searchProducts:', err);
            throw err;
        }
    }
};

module.exports = Product; 