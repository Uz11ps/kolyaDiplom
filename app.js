const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const session = require('express-session');
const routes = require('./routes/index');

// Инициализация приложения
const app = express();

// Настройка шаблонизатора
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Настройка статических файлов
app.use(express.static(path.join(__dirname, 'public')));

// Парсинг request body
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Настройка сессий
app.use(session({
    secret: 'webshop-secret-key',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 часа
}));

// Добавление данных пользователя в locals для доступа в шаблонах
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

// Подключение маршрутов
app.use('/', routes);

// Обработка ошибок 404
app.use((req, res, next) => {
    const err = new Error('Страница не найдена');
    err.status = 404;
    next(err);
});

// Обработчик ошибок
app.use((err, req, res, next) => {
    res.status(err.status || 500);
    res.render('error', {
        title: 'Ошибка',
        message: err.message,
        error: app.get('env') === 'development' ? err : {}
    });
});

// Настройка порта
const PORT = process.env.PORT || 3000;

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});

module.exports = app; 