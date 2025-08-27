const { executeQuery } = require('./db');

// Модель категории
const Category = {
    // Получение всех категорий
    getAllCategories: async function() {
        const query = `SELECT * FROM Categories`;
        return await executeQuery(query);
    },

    // Получение категории по ID
    getCategoryById: async function(id) {
        const query = `SELECT * FROM Categories WHERE CategoryID = @p0`;
        const params = [{ value: id }];
        const results = await executeQuery(query, params);
        return results[0];
    },

    // Получение количества товаров в категории
    getProductCountByCategory: async function() {
        const query = `
            SELECT c.CategoryID, c.CategoryName, COUNT(p.ProductID) as ProductCount
            FROM Categories c
            LEFT JOIN Products p ON c.CategoryID = p.CategoryID
            GROUP BY c.CategoryID, c.CategoryName
        `;
        return await executeQuery(query);
    }
};

module.exports = Category; 