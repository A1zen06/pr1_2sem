const express = require('express');
const app = express();
const port = 3000;

// Начальный массив товаров
let products = [
    { id: 1, name: 'Ноутбук', price: 75000 },
    { id: 2, name: 'Мышь', price: 1500 },
    { id: 3, name: 'Клавиатура', price: 3000 },
    { id: 4, name: 'Монитор', price: 25000 }
];

// Middleware для парсинга JSON
app.use(express.json());

// Middleware для парсинга данных форм
app.use(express.urlencoded({ extended: false }));

// Собственное middleware для логирования запросов
app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleString()}] ${req.method} ${req.url}`);
    next();
});

// Middleware для статических файлов (если понадобятся)
app.use(express.static('public'));

// Главная страница
app.get('/', (req, res) => {
    res.send('API управления товарами. Доступные маршруты: /products');
});

// ==================== CRUD операции для товаров ====================

// GET /products - получить все товары
app.get('/products', (req, res) => {
    res.json(products);
});

// GET /products/:id - получить товар по ID
app.get('/products/:id', (req, res) => {
    const product = products.find(p => p.id == req.params.id);
    
    if (!product) {
        return res.status(404).json({ message: 'Товар не найден' });
    }
    
    res.json(product);
});

// POST /products - создать новый товар
app.post('/products', (req, res) => {
    const { name, price } = req.body;
    
    // Валидация входных данных
    if (!name || !price) {
        return res.status(400).json({ 
            message: 'Не указаны название или стоимость товара' 
        });
    }
    
    if (typeof price !== 'number' || price <= 0) {
        return res.status(400).json({ 
            message: 'Стоимость должна быть положительным числом' 
        });
    }
    
    const newProduct = {
        id: Date.now(), // Генерируем уникальный ID на основе времени
        name,
        price
    };
    
    products.push(newProduct);
    res.status(201).json(newProduct);
});

// PUT /products/:id - полностью обновить товар
app.put('/products/:id', (req, res) => {
    const product = products.find(p => p.id == req.params.id);
    const { name, price } = req.body;
    
    if (!product) {
        return res.status(404).json({ message: 'Товар не найден' });
    }
    
    // Валидация входных данных
    if (!name || !price) {
        return res.status(400).json({ 
            message: 'Не указаны название или стоимость товара' 
        });
    }
    
    if (typeof price !== 'number' || price <= 0) {
        return res.status(400).json({ 
            message: 'Стоимость должна быть положительным числом' 
        });
    }
    
    // Полное обновление товара
    product.name = name;
    product.price = price;
    
    res.json(product);
});

// PATCH /products/:id - частично обновить товар
app.patch('/products/:id', (req, res) => {
    const product = products.find(p => p.id == req.params.id);
    const { name, price } = req.body;
    
    if (!product) {
        return res.status(404).json({ message: 'Товар не найден' });
    }
    
    // Частичное обновление (только переданные поля)
    if (name !== undefined) {
        if (typeof name !== 'string' || name.trim() === '') {
            return res.status(400).json({ 
                message: 'Название должно быть непустой строкой' 
            });
        }
        product.name = name;
    }
    
    if (price !== undefined) {
        if (typeof price !== 'number' || price <= 0) {
            return res.status(400).json({ 
                message: 'Стоимость должна быть положительным числом' 
            });
        }
        product.price = price;
    }
    
    res.json(product);
});

// DELETE /products/:id - удалить товар
app.delete('/products/:id', (req, res) => {
    const productIndex = products.findIndex(p => p.id == req.params.id);
    
    if (productIndex === -1) {
        return res.status(404).json({ message: 'Товар не найден' });
    }
    
    // Удаляем товар из массива
    const deletedProduct = products[productIndex];
    products.splice(productIndex, 1);
    
    res.json({ 
        message: 'Товар успешно удален', 
        deletedProduct: deletedProduct 
    });
});

// Обработка несуществующих маршрутов
app.use('*', (req, res) => {
    res.status(404).json({ message: 'Маршрут не найден' });
});

// Запуск сервера
app.listen(port, () => {
    console.log(`Сервер запущен на http://localhost:${port}`);
    console.log('Доступные маршруты:');
    console.log('- GET    /products');
    console.log('- GET    /products/:id');
    console.log('- POST   /products');
    console.log('- PUT    /products/:id');
    console.log('- PATCH  /products/:id');
    console.log('- DELETE /products/:id');
});