const { executeQuery } = require('./db');
const bcrypt = require('bcrypt');
const SALT_ROUNDS = 10; // Рекомендуемое количество раундов для bcrypt

// Модель пользователя
const User = {
    // Получение пользователя по email
    getUserByEmail: async function(email) {
        const query = `SELECT * FROM Users WHERE Email = @p0`;
        const params = [{ value: email }];
        const results = await executeQuery(query, params);
        return results[0];
    },

    // Получение пользователя по ID
    getUserById: async function(id) {
        const query = `SELECT * FROM Users WHERE UserID = @p0`;
        const params = [{ value: id }];
        const results = await executeQuery(query, params);
        return results[0];
    },

    // Регистрация нового пользователя
    register: async function(userData) {
        try {
            // Проверяем, существует ли уже пользователь с таким email
            const existingUser = await this.getUserByEmail(userData.email);
            if (existingUser) {
                return { success: false, message: 'Пользователь с таким email уже зарегистрирован' };
            }

            // Хеширование пароля с использованием bcrypt
            const passwordHash = await bcrypt.hash(userData.password, SALT_ROUNDS);

            const query = `
                INSERT INTO Users (Username, Email, PasswordHash, FullName, Phone, Address)
                VALUES (@p0, @p1, @p2, @p3, @p4, @p5);
                SELECT SCOPE_IDENTITY() AS UserID;
            `;
            const params = [
                { value: userData.username },
                { value: userData.email },
                { value: passwordHash },
                { value: userData.fullName || null },
                { value: userData.phone || null },
                { value: userData.address || null }
            ];

            const result = await executeQuery(query, params);
            return { 
                success: true, 
                userId: result[0].UserID,
                userData: {
                    username: userData.username,
                    email: userData.email,
                    fullName: userData.fullName,
                    phone: userData.phone,
                    address: userData.address
                }
            };
        } catch (error) {
            console.error('Ошибка при регистрации пользователя:', error);
            return { success: false, message: 'Ошибка при регистрации пользователя' };
        }
    },

    // Аутентификация пользователя
    authenticate: async function(email, password) {
        try {
            // Получаем пользователя по email
            const user = await this.getUserByEmail(email);
            if (!user) {
                return { success: false, message: 'Пользователь с таким email не найден' };
            }

            // Проверяем пароль с использованием bcrypt
            const passwordMatch = await bcrypt.compare(password, user.PasswordHash);
            if (!passwordMatch) {
                return { success: false, message: 'Неверный пароль' };
            }

            return {
                success: true,
                user: user
            };
        } catch (error) {
            console.error('Ошибка при аутентификации пользователя:', error);
            return { success: false, message: 'Ошибка при аутентификации пользователя' };
        }
    },

    // Обновление профиля пользователя
    updateProfile: async function(userId, userData) {
        try {
            // Если есть текущий и новый пароль, обновляем пароль
            if (userData.currentPassword && userData.newPassword) {
                // Получаем текущие данные пользователя
                const currentUser = await this.getUserById(userId);
                if (!currentUser) {
                    return { success: false, message: 'Пользователь не найден' };
                }

                // Проверяем текущий пароль
                const isCurrentPasswordValid = await bcrypt.compare(
                    userData.currentPassword, 
                    currentUser.PasswordHash
                );

                if (!isCurrentPasswordValid) {
                    return { success: false, message: 'Текущий пароль указан неверно' };
                }

                // Хешируем новый пароль
                const newPasswordHash = await bcrypt.hash(userData.newPassword, SALT_ROUNDS);

                // Обновляем данные пользователя с паролем
                const query = `
                    UPDATE Users
                    SET FullName = @p0, Phone = @p1, Address = @p2, PasswordHash = @p3
                    WHERE UserID = @p4
                `;
                const params = [
                    { value: userData.fullName },
                    { value: userData.phone },
                    { value: userData.address },
                    { value: newPasswordHash },
                    { value: userId }
                ];

                await executeQuery(query, params);
            } else {
                // Обновляем данные пользователя без пароля
                const query = `
                    UPDATE Users
                    SET FullName = @p0, Phone = @p1, Address = @p2
                    WHERE UserID = @p3
                `;
                const params = [
                    { value: userData.fullName },
                    { value: userData.phone },
                    { value: userData.address },
                    { value: userId }
                ];

                await executeQuery(query, params);
            }

            return { success: true };
        } catch (error) {
            console.error('Ошибка при обновлении профиля:', error);
            return { success: false, message: 'Ошибка при обновлении профиля' };
        }
    }
};

module.exports = User; 