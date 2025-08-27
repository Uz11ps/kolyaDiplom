const sql = require('mssql/msnodesqlv8');

// Конфигурация подключения к базе данных
const config = {
    connectionString: "Driver={ODBC Driver 17 for SQL Server};Server=localhost;Database=WebShopDB;Trusted_Connection=yes;"
};

// Включение/выключение отладки
const DEBUG = true;

// Пул подключений для повторного использования
const pool = new sql.ConnectionPool(config);
const poolConnect = pool.connect();

// Функция для выполнения SQL-запросов
async function executeQuery(query, params = []) {
    try {
        await poolConnect;
        const request = pool.request();
        
        // Создаем копию запроса для отладки
        let debugQuery = query;
        
        // Используем прямой метод с заменой подстановочных символов вместо именованных параметров
        if (params.length > 0) {
            // Заменяем все вхождения @p0, @p1, ... на фактические значения
            for (let i = 0; i < params.length; i++) {
                // Экранируем специальные символы для SQL
                let value = params[i].value;
                
                // Для строковых значений добавляем одинарные кавычки и экранируем внутренние кавычки
                if (typeof value === 'string') {
                    value = "N'" + value.replace(/'/g, "''") + "'";
                } else if (value === null) {
                    value = "NULL";
                }
                
                // Заменяем параметр в запросе
                const regex = new RegExp(`@p${i}\\b`, 'g');
                debugQuery = debugQuery.replace(regex, value);
                query = query.replace(regex, value);
            }
        }
        
        // Выводим запрос в консоль для отладки
        if (DEBUG) {
            console.log('Executing SQL Query:', debugQuery);
        }
        
        const result = await request.query(query);
        return result.recordset;
    } catch (err) {
        console.error('SQL Error:', err);
        throw err;
    }
}

module.exports = {
    executeQuery,
    sql,
    pool
}; 