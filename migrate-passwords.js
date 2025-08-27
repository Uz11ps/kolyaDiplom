// Скрипт для миграции паролей с SHA-256 на bcrypt
const { executeQuery, pool } = require('./models/db');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const SALT_ROUNDS = 10;

// Функция для проверки, является ли пароль хешированным с bcrypt
function isBcryptHash(hash) {
    return hash && hash.startsWith('$2');
}

// Функция для хеширования пароля с использованием SHA-256 (старый метод)
function hashWithSHA256(password) {
    return crypto
        .createHash('sha256')
        .update(password)
        .digest('hex');
}

// Функция для подбора паролей (использовать только с тестовыми паролями!)
// Для реальной миграции лучше через сброс пароля и уведомление пользователя
const testPasswords = ['password123', 'test123', '123456', 'qwerty'];
async function findPasswordMatch(sha256Hash) {
    for (const password of testPasswords) {
        const hash = hashWithSHA256(password);
        if (hash === sha256Hash) {
            return password;
        }
    }
    return null; // Не найден пароль
}

// Основная функция миграции
async function migratePasswords() {
    try {
        console.log('Начинаю миграцию паролей с SHA-256 на bcrypt...');
        
        // Получаем всех пользователей
        const users = await executeQuery('SELECT UserID, PasswordHash FROM Users');
        console.log(`Найдено ${users.length} пользователей`);

        let updated = 0;
        let skipped = 0;
        let failed = 0;
        
        // Обрабатываем каждого пользователя
        for (const user of users) {
            try {
                // Пропускаем, если пароль уже в формате bcrypt
                if (isBcryptHash(user.PasswordHash)) {
                    console.log(`Пользователь ID ${user.UserID}: пароль уже в формате bcrypt, пропускаю`);
                    skipped++;
                    continue;
                }
                
                // Пытаемся найти оригинальный пароль (только для миграции тестовых данных)
                const originalPassword = await findPasswordMatch(user.PasswordHash);
                
                if (!originalPassword) {
                    console.log(`Пользователь ID ${user.UserID}: не удалось найти соответствие паролю в тестовом наборе`);
                    failed++;
                    continue;
                }
                
                // Хешируем пароль с bcrypt
                const bcryptHash = await bcrypt.hash(originalPassword, SALT_ROUNDS);
                
                // Обновляем хеш пароля в базе данных
                await executeQuery(
                    'UPDATE Users SET PasswordHash = @p0 WHERE UserID = @p1',
                    [{ value: bcryptHash }, { value: user.UserID }]
                );
                
                console.log(`Пользователь ID ${user.UserID}: пароль успешно обновлен`);
                updated++;
            } catch (userError) {
                console.error(`Ошибка при обработке пользователя ID ${user.UserID}:`, userError);
                failed++;
            }
        }
        
        // Выводим статистику
        console.log('\nМиграция завершена:');
        console.log(`- Обновлено: ${updated}`);
        console.log(`- Пропущено: ${skipped}`);
        console.log(`- Не удалось обновить: ${failed}`);
        
    } catch (error) {
        console.error('Ошибка при миграции паролей:', error);
    } finally {
        // Закрываем соединение с базой данных
        await pool.close();
    }
}

// Запускаем процесс миграции
migratePasswords(); 