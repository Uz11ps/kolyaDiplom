const { executeQuery, sql } = require('./db');

// Модель заказа
const Order = {
    // Создание нового заказа
    createOrder: async function(orderData) {
        try {
            // Начинаем транзакцию
            const pool = await sql.connect({
                connectionString: "Driver={ODBC Driver 17 for SQL Server};Server=DESKTOP-FUBMTRP\\SQLEXPRESS;Database=WebShopDB;Trusted_Connection=yes;"
            });
            
            const transaction = new sql.Transaction(pool);
            await transaction.begin();
            
            try {
                // Создаем заказ
                const request = new sql.Request(transaction);
                request.input('userId', orderData.userId || null);
                request.input('totalAmount', orderData.totalAmount);
                request.input('customerName', orderData.customerName);
                request.input('customerEmail', orderData.customerEmail);
                request.input('customerPhone', orderData.customerPhone);
                request.input('shippingAddress', orderData.shippingAddress);
                
                const result = await request.query(`
                    INSERT INTO Orders (UserID, TotalAmount, CustomerName, CustomerEmail, CustomerPhone, ShippingAddress)
                    VALUES (@userId, @totalAmount, @customerName, @customerEmail, @customerPhone, @shippingAddress);
                    SELECT SCOPE_IDENTITY() AS OrderID;
                `);
                
                const orderId = result.recordset[0].OrderID;
                
                // Добавляем позиции заказа
                for (const item of orderData.items) {
                    const itemRequest = new sql.Request(transaction);
                    itemRequest.input('orderId', orderId);
                    itemRequest.input('productId', item.productId);
                    itemRequest.input('sizeId', item.sizeId);
                    itemRequest.input('quantity', item.quantity);
                    itemRequest.input('price', item.price);
                    
                    await itemRequest.query(`
                        INSERT INTO OrderItems (OrderID, ProductID, SizeID, Quantity, Price)
                        VALUES (@orderId, @productId, @sizeId, @quantity, @price)
                    `);
                    
                    // Уменьшаем количество товара на складе
                    const updateStockRequest = new sql.Request(transaction);
                    updateStockRequest.input('productId', item.productId);
                    updateStockRequest.input('sizeId', item.sizeId);
                    updateStockRequest.input('quantity', item.quantity);
                    
                    await updateStockRequest.query(`
                        UPDATE ProductSizes
                        SET Quantity = Quantity - @quantity
                        WHERE ProductID = @productId AND SizeID = @sizeId
                    `);
                }
                
                // Завершаем транзакцию
                await transaction.commit();
                return orderId;
            } catch (err) {
                // Откатываем транзакцию при ошибке
                await transaction.rollback();
                console.error('Transaction Error:', err);
                throw err;
            } finally {
                pool.close();
            }
        } catch (err) {
            console.error('Order Error:', err);
            throw err;
        }
    },
    
    // Получение заказа по ID
    getOrderById: async function(orderId) {
        const query = `
            SELECT * FROM Orders WHERE OrderID = @p0
        `;
        const params = [{ value: orderId }];
        const results = await executeQuery(query, params);
        return results[0];
    },
    
    // Получение позиций заказа
    getOrderItems: async function(orderId) {
        const query = `
            SELECT oi.*, p.ProductName, p.ImageURL, s.SizeName
            FROM OrderItems oi
            JOIN Products p ON oi.ProductID = p.ProductID
            JOIN Sizes s ON oi.SizeID = s.SizeID
            WHERE oi.OrderID = @p0
        `;
        const params = [{ value: orderId }];
        return await executeQuery(query, params);
    },
    
    // Получение списка заказов пользователя
    getUserOrders: async function(userId) {
        const query = `
            SELECT * FROM Orders WHERE UserID = @p0
            ORDER BY OrderDate DESC
        `;
        const params = [{ value: userId }];
        return await executeQuery(query, params);
    },
    
    // Обновление статуса заказа
    updateOrderStatus: async function(orderId, status) {
        const query = `
            UPDATE Orders
            SET Status = @p0
            WHERE OrderID = @p1
        `;
        const params = [
            { value: status },
            { value: orderId }
        ];
        await executeQuery(query, params);
        return true;
    }
};

module.exports = Order; 