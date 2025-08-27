const User = require('../models/user');
const Order = require('../models/order');

// Контроллер пользователей
const userController = {
    // Страница входа
    getLoginPage: (req, res) => {
        if (req.session.user) {
            return res.redirect('/');
        }
        
        res.render('login', {
            title: 'Вход',
            error: req.query.error || null,
            success: req.query.success || null
        });
    },
    
    // Страница регистрации
    getRegisterPage: (req, res) => {
        if (req.session.user) {
            return res.redirect('/');
        }
        
        res.render('register', {
            title: 'Регистрация',
            error: req.query.error || null
        });
    },
    
    // Обработка входа
    login: async (req, res) => {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.redirect('/login?error=Введите email и пароль');
        }
        
        try {
            const result = await User.authenticate(email, password);
            
            if (!result.success) {
                return res.redirect(`/login?error=${encodeURIComponent(result.message)}`);
            }
            
            req.session.user = {
                id: result.user.UserID,
                username: result.user.Username,
                email: result.user.Email,
                fullName: result.user.FullName,
                phone: result.user.Phone,
                address: result.user.Address
            };
            
            res.redirect('/');
        } catch (error) {
            console.error('Ошибка при входе:', error);
            res.redirect('/login?error=Ошибка при входе в систему');
        }
    },
    
    // Обработка регистрации
    register: async (req, res) => {
        const { username, email, password, confirmPassword } = req.body;
        
        if (!username || !email || !password) {
            return res.redirect('/register?error=Все поля обязательны для заполнения');
        }
        
        if (password !== confirmPassword) {
            return res.redirect('/register?error=Пароли не совпадают');
        }
        
        if (password.length < 6) {
            return res.redirect('/register?error=Пароль должен содержать не менее 6 символов');
        }
        
        try {
            const result = await User.register({
                username,
                email,
                password,
                fullName: req.body.fullName || null,
                phone: req.body.phone || null,
                address: req.body.address || null
            });
            
            if (!result.success) {
                return res.redirect(`/register?error=${encodeURIComponent(result.message)}`);
            }
            
            res.redirect('/login?success=Регистрация успешна. Теперь вы можете войти в систему.');
        } catch (error) {
            console.error('Ошибка при регистрации:', error);
            res.redirect('/register?error=Ошибка при регистрации пользователя');
        }
    },
    
    // Выход из системы
    logout: (req, res) => {
        req.session.destroy((err) => {
            if (err) {
                console.error('Ошибка при выходе:', err);
            }
            
            res.redirect('/');
        });
    },
    
    // Страница профиля
    getProfilePage: async (req, res) => {
        try {
            const userId = req.session.user.id;
            // Получаем список заказов пользователя
            const orders = await Order.getUserOrders(userId);
            
            res.render('profile', {
                title: 'Профиль',
                user: req.session.user,
                orders: orders || [],
                error: req.query.error || null,
                success: req.query.success || null
            });
        } catch (error) {
            console.error('Ошибка при загрузке профиля:', error);
            res.render('profile', {
                title: 'Профиль',
                user: req.session.user,
                orders: [],
                error: 'Ошибка при загрузке заказов',
                success: req.query.success || null
            });
        }
    },
    
    // Обновление профиля
    updateProfile: async (req, res) => {
        const userId = req.session.user.id;
        const { fullName, phone, address, currentPassword, newPassword, confirmPassword } = req.body;
        
        if (newPassword && newPassword !== confirmPassword) {
            return res.redirect('/profile?error=Новые пароли не совпадают');
        }
        
        try {
            const userData = {
                fullName,
                phone,
                address
            };
            
            if (currentPassword && newPassword) {
                if (newPassword.length < 6) {
                    return res.redirect('/profile?error=Новый пароль должен содержать не менее 6 символов');
                }
                
                userData.currentPassword = currentPassword;
                userData.newPassword = newPassword;
            }
            
            const result = await User.updateProfile(userId, userData);
            
            if (!result.success) {
                return res.redirect(`/profile?error=${encodeURIComponent(result.message)}`);
            }
            
            req.session.user = {
                ...req.session.user,
                fullName,
                phone,
                address
            };
            
            res.redirect('/profile?success=Профиль успешно обновлен');
        } catch (error) {
            console.error('Ошибка при обновлении профиля:', error);
            res.redirect('/profile?error=Ошибка при обновлении профиля');
        }
    }
};

module.exports = userController; 