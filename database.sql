-- Создание базы данных
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'WebShopDB')
BEGIN
    CREATE DATABASE WebShopDB;
END
GO

USE WebShopDB;
GO

-- Создание таблицы категорий
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Categories')
BEGIN
    CREATE TABLE Categories (
        CategoryID INT PRIMARY KEY IDENTITY(1,1),
        CategoryName NVARCHAR(100) NOT NULL,
        Description NVARCHAR(MAX),
        ImageURL NVARCHAR(255)
    );
END
GO

-- Создание таблицы товаров
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Products')
BEGIN
    CREATE TABLE Products (
        ProductID INT PRIMARY KEY IDENTITY(1,1),
        ProductName NVARCHAR(255) NOT NULL,
        Description NVARCHAR(MAX),
        Price DECIMAL(10, 2) NOT NULL,
        OldPrice DECIMAL(10, 2),
        CategoryID INT FOREIGN KEY REFERENCES Categories(CategoryID),
        ImageURL NVARCHAR(255),
        InStock INT DEFAULT 0,
        IsNew BIT DEFAULT 0,
        IsSale BIT DEFAULT 0,
        DateAdded DATETIME DEFAULT GETDATE()
    );
END
GO

-- Создание таблицы размеров
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Sizes')
BEGIN
    CREATE TABLE Sizes (
        SizeID INT PRIMARY KEY IDENTITY(1,1),
        SizeName NVARCHAR(10) NOT NULL
    );
END
GO

-- Создание таблицы товаров-размеров (связь многие-ко-многим)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ProductSizes')
BEGIN
    CREATE TABLE ProductSizes (
        ProductID INT NOT NULL,
        SizeID INT NOT NULL,
        Quantity INT DEFAULT 0,
        PRIMARY KEY (ProductID, SizeID),
        FOREIGN KEY (ProductID) REFERENCES Products(ProductID),
        FOREIGN KEY (SizeID) REFERENCES Sizes(SizeID)
    );
END
GO

-- Создание таблицы пользователей
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Users')
BEGIN
    CREATE TABLE Users (
        UserID INT PRIMARY KEY IDENTITY(1,1),
        Username NVARCHAR(50) NOT NULL,
        Email NVARCHAR(100) NOT NULL UNIQUE,
        PasswordHash NVARCHAR(255) NOT NULL,
        FullName NVARCHAR(100),
        Phone NVARCHAR(20),
        Address NVARCHAR(255),
        RegisterDate DATETIME DEFAULT GETDATE()
    );
END
GO

-- Создание таблицы заказов
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Orders')
BEGIN
    CREATE TABLE Orders (
        OrderID INT PRIMARY KEY IDENTITY(1,1),
        UserID INT,
        OrderDate DATETIME DEFAULT GETDATE(),
        TotalAmount DECIMAL(10, 2) NOT NULL,
        ShippingAddress NVARCHAR(255) NOT NULL,
        ContactPhone NVARCHAR(20) NOT NULL,
        ContactEmail NVARCHAR(100) NOT NULL,
        Status NVARCHAR(20) DEFAULT 'Принят',
        FOREIGN KEY (UserID) REFERENCES Users(UserID)
    );
END
GO

-- Создание таблицы позиций заказа
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'OrderItems')
BEGIN
    CREATE TABLE OrderItems (
        OrderItemID INT PRIMARY KEY IDENTITY(1,1),
        OrderID INT NOT NULL,
        ProductID INT NOT NULL,
        SizeID INT NOT NULL,
        Quantity INT NOT NULL,
        Price DECIMAL(10, 2) NOT NULL,
        FOREIGN KEY (OrderID) REFERENCES Orders(OrderID),
        FOREIGN KEY (ProductID) REFERENCES Products(ProductID),
        FOREIGN KEY (SizeID) REFERENCES Sizes(SizeID)
    );
END
GO

-- Заполнение таблицы размеров базовыми значениями, если она пуста
IF NOT EXISTS (SELECT TOP 1 * FROM Sizes)
BEGIN
    INSERT INTO Sizes (SizeName) VALUES ('XS'), ('S'), ('M'), ('L'), ('XL');
END
GO

-- Заполнение таблицы категорий тестовыми данными, если она пуста
IF NOT EXISTS (SELECT TOP 1 * FROM Categories)
BEGIN
    INSERT INTO Categories (CategoryName, Description, ImageURL) VALUES 
    ('Футболки', 'Стильные футболки на каждый день', '/images/categories/tshirts.jpg'),
    ('Джинсы', 'Джинсы различных фасонов', '/images/categories/jeans.jpg'),
    ('Куртки', 'Верхняя одежда для любой погоды', '/images/categories/jackets.jpg'),
    ('Обувь', 'Стильная обувь для мужчин и женщин', '/images/categories/shoes.jpg'),
    ('Аксессуары', 'Украшения и дополнения к вашему образу', '/images/categories/accessories.jpg');
END
GO

-- Заполнение таблицы товаров тестовыми данными, если она пуста
IF NOT EXISTS (SELECT TOP 1 * FROM Products)
BEGIN
    -- Футболки
    INSERT INTO Products (ProductName, Description, Price, OldPrice, CategoryID, ImageURL, InStock, IsNew, IsSale) VALUES 
    ('Футболка Madara с принтом на спине', 'Стильная футболка с аниме принтом Madara на спине', 1999.00, NULL, 1, 'https://nikifilini.com/wp-content/uploads/2025/05/spinka-kostyum-tishka-madara-1-1080x1438.jpg', 100, 1, 0),
    ('Футболка базовая классическая', 'Базовая футболка классического кроя из хлопка', 1499.00, 1999.00, 1, 'https://nikifilini.com/wp-content/uploads/2025/05/pered-kostyum-tishka-baza-1-1080x1438.jpg', 50, 0, 1),
    ('Футболка Sakura лицевая сторона', 'Футболка с принтом сакуры на лицевой стороне', 2199.00, NULL, 1, 'https://nikifilini.com/wp-content/uploads/2025/05/sakuravisfront-1080x1438.jpg', 75, 0, 0),
    ('Футболка Sakura на спине', 'Футболка с принтом сакуры на задней стороне', 2199.00, NULL, 1, 'https://nikifilini.com/wp-content/uploads/2025/05/sakura-vis-back-1080x1438.jpg', 30, 0, 0),
    ('Футболка Viz с графикой', 'Футболка с оригинальным визуальным принтом', 1799.00, 2199.00, 1, 'https://nikifilini.com/wp-content/uploads/2025/05/futbolka_viz-1080x1438.jpg', 25, 0, 1),
    ('Футболка стильная модная', 'Современная футболка с уникальным дизайном', 1999.00, NULL, 1, 'https://nikifilini.com/wp-content/uploads/2025/06/2-2-1080x1438.jpg', 40, 1, 0);
    
    -- Джинсы
    INSERT INTO Products (ProductName, Description, Price, OldPrice, CategoryID, ImageURL, InStock, IsNew, IsSale) VALUES 
    ('Джинсы классические', 'Классические прямые джинсы синего цвета', 2999.00, NULL, 2, 'https://nikifilini.com/wp-content/uploads/2025/06/4-1080x1438.jpg', 30, 0, 0),
    ('Джинсы скинни', 'Обтягивающие джинсы с высокой посадкой', 3499.00, 3999.00, 2, 'https://nikifilini.com/wp-content/uploads/2025/05/spinka-kostyum-tishka-madara-1-1080x1438.jpg', 25, 0, 1),
    ('Джинсы широкие', 'Широкие джинсы свободного кроя', 3999.00, NULL, 2, 'https://nikifilini.com/wp-content/uploads/2025/05/pered-kostyum-tishka-baza-1-1080x1438.jpg', 40, 1, 0);
    
    -- Куртки
    INSERT INTO Products (ProductName, Description, Price, OldPrice, CategoryID, ImageURL, InStock, IsNew, IsSale) VALUES 
    ('Куртка премиум коллекция', 'Стильная куртка из премиум коллекции', 4999.00, NULL, 3, 'https://nikifilini.com/wp-content/uploads/2025/06/4-1080x1438.jpg', 20, 0, 0),
    ('Куртка кожаная', 'Стильная кожаная куртка', 15999.00, 19999.00, 3, 'https://nikifilini.com/wp-content/uploads/2025/05/spinka-kostyum-tishka-madara-1-1080x1438.jpg', 10, 0, 1),
    ('Куртка бомбер', 'Утепленная куртка бомбер', 7999.00, NULL, 3, 'https://nikifilini.com/wp-content/uploads/2025/05/pered-kostyum-tishka-baza-1-1080x1438.jpg', 15, 1, 0);
    
    -- Обувь
    INSERT INTO Products (ProductName, Description, Price, OldPrice, CategoryID, ImageURL, InStock, IsNew, IsSale) VALUES 
    ('Кроссовки базовые', 'Удобные базовые кроссовки на каждый день', 5999.00, NULL, 4, 'https://nikifilini.com/wp-content/uploads/2025/05/sakuravisfront-1080x1438.jpg', 25, 0, 0),
    ('Ботинки зимние', 'Утепленные зимние ботинки', 8999.00, 10999.00, 4, 'https://nikifilini.com/wp-content/uploads/2025/05/sakura-vis-back-1080x1438.jpg', 15, 0, 1),
    ('Кеды классические', 'Классические кеды в минималистичном дизайне', 4999.00, NULL, 4, 'https://nikifilini.com/wp-content/uploads/2025/05/futbolka_viz-1080x1438.jpg', 30, 1, 0);
    
    -- Аксессуары
    INSERT INTO Products (ProductName, Description, Price, OldPrice, CategoryID, ImageURL, InStock, IsNew, IsSale) VALUES 
    ('Шапка вязаная', 'Теплая вязаная шапка', 1499.00, NULL, 5, 'https://nikifilini.com/wp-content/uploads/2025/06/2-2-1080x1438.jpg', 50, 0, 0),
    ('Ремень кожаный', 'Классический кожаный ремень', 2499.00, 2999.00, 5, 'https://nikifilini.com/wp-content/uploads/2025/06/4-1080x1438.jpg', 30, 0, 1),
    ('Сумка через плечо', 'Компактная сумка через плечо', 3999.00, NULL, 5, 'https://nikifilini.com/wp-content/uploads/2025/05/spinka-kostyum-tishka-madara-1-1080x1438.jpg', 20, 1, 0);
END
GO

-- Заполнение таблицы связей товаров с размерами, если она пуста
IF NOT EXISTS (SELECT TOP 1 * FROM ProductSizes)
BEGIN
    -- Для каждого товара добавляем наличие размеров
    -- Футболки (товары 1-6)
    INSERT INTO ProductSizes (ProductID, SizeID, Quantity) VALUES 
    (1, 1, 10), (1, 2, 20), (1, 3, 30), (1, 4, 25), (1, 5, 15),
    (2, 1, 5), (2, 2, 10), (2, 3, 15), (2, 4, 10), (2, 5, 10),
    (3, 1, 10), (3, 2, 15), (3, 3, 20), (3, 4, 15), (3, 5, 15),
    (4, 1, 8), (4, 2, 12), (4, 3, 10), (4, 4, 6), (4, 5, 4),
    (5, 1, 5), (5, 2, 8), (5, 3, 7), (5, 4, 3), (5, 5, 2),
    (6, 1, 12), (6, 2, 15), (6, 3, 10), (6, 4, 2), (6, 5, 1);
    
    -- Джинсы (товары 7-9)
    INSERT INTO ProductSizes (ProductID, SizeID, Quantity) VALUES 
    (7, 1, 5), (7, 2, 8), (7, 3, 10), (7, 4, 5), (7, 5, 2),
    (8, 1, 5), (8, 2, 5), (8, 3, 8), (8, 4, 5), (8, 5, 2),
    (9, 1, 8), (9, 2, 10), (9, 3, 12), (9, 4, 8), (9, 5, 2);
    
    -- Куртки (товары 10-12)
    INSERT INTO ProductSizes (ProductID, SizeID, Quantity) VALUES 
    (10, 1, 4), (10, 2, 5), (10, 3, 5), (10, 4, 4), (10, 5, 2),
    (11, 1, 2), (11, 2, 3), (11, 3, 3), (11, 4, 1), (11, 5, 1),
    (12, 1, 3), (12, 2, 3), (12, 3, 4), (12, 4, 3), (12, 5, 2);
    
    -- Обувь (товары 13-15)
    INSERT INTO ProductSizes (ProductID, SizeID, Quantity) VALUES 
    (13, 1, 5), (13, 2, 5), (13, 3, 7), (13, 4, 5), (13, 5, 3),
    (14, 1, 3), (14, 2, 4), (14, 3, 4), (14, 4, 3), (14, 5, 1),
    (15, 1, 6), (15, 2, 7), (15, 3, 8), (15, 4, 6), (15, 5, 3);
    
    -- Аксессуары (товары 16-18)
    INSERT INTO ProductSizes (ProductID, SizeID, Quantity) VALUES 
    (16, 3, 50), -- Шапка только M размера
    (17, 2, 10), (17, 3, 10), (17, 4, 10), -- Ремень S, M, L
    (18, 1, 20); -- Сумка только XS размера
END
GO

-- Создание тестового пользователя, если таблица пуста
IF NOT EXISTS (SELECT TOP 1 * FROM Users)
BEGIN
    -- Пароль: password123 (SHA-256 хеш)
    INSERT INTO Users (Username, Email, PasswordHash, FullName, Phone, Address) VALUES 
    ('testuser', 'test@example.com', '67f4a32c012ae65e4f38e62f3c3d04a9127cc7f7a2f16a1ebbcf239a5046c88a', 'Иван Иванов', '+7 (999) 123-45-67', 'г. Москва, ул. Примерная, д. 1, кв. 1');
END
GO 