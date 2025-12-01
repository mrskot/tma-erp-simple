// ТМА-ERP Основной JavaScript файл

// Глобальное состояние приложения
const appState = {
    user: {
        id: 949765279,
        role: 'Super_admin',
        section: 'Администрация'
    },
    orders: [],
    users: [
        { id: 1, name: 'Администратор', role: 'super_admin', pin: '0000' },
        { id: 2, name: 'Мастер цеха', role: 'manager', pin: '1234' },
        { id: 3, name: 'Рабочий 1', role: 'worker', pin: '5678' }
    ],
    sections: [
        { id: 1, name: 'Администрация', supervisor: 'Администратор' },
        { id: 2, name: 'Цех №1', supervisor: 'Мастер цеха' },
        { id: 3, name: 'Склад', supervisor: 'Складской' }
    ]
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    initApp();
    loadDemoData();
    renderOrders();
});

// Инициализация приложения
function initApp() {
    // Проверяем, открыто ли в Telegram WebApp
    if (window.Telegram && Telegram.WebApp) {
        initTelegram();
    } else {
        // Демо режим
        document.getElementById('tgId').textContent = appState.user.id;
        showNotification('Демо режим. В Telegram больше функций!', 'info');
    }
}

// Инициализация Telegram WebApp
function initTelegram() {
    try {
        Telegram.WebApp.ready();
        Telegram.WebApp.expand();
        
        const user = Telegram.WebApp.initDataUnsafe.user;
        if (user) {
            appState.user.id = user.id;
            appState.user.name = `${user.first_name} ${user.last_name || ''}`;
            document.getElementById('tgId').textContent = user.id;
        }
        
        showNotification('✅ Подключено к Telegram', 'success');
    } catch (error) {
        console.error('Telegram init error:', error);
    }
}

// Функции модулей
function openModule(module) {
    const modal = document.getElementById('modal');
    const title = document.getElementById('modalTitle');
    const content = document.getElementById('modalContent');
    
    switch(module) {
        case 'users':
            title.textContent = '👥 Управление пользователями';
            content.innerHTML = `
                <div style="margin-bottom: 20px;">
                    <h3>Список пользователей</h3>
                    ${appState.users.map(user => `
                        <div style="
                            background: #f7fafc;
                            padding: 15px;
                            margin: 10px 0;
                            border-radius: 10px;
                            border-left: 4px solid ${getRoleColor(user.role)};
                        ">
                            <strong>${user.name}</strong><br>
                            <small>Роль: ${user.role} | PIN: ${user.pin}</small>
                        </div>
                    `).join('')}
                </div>
                <button onclick="addUser()" style="
                    background: #667eea;
                    color: white;
                    border: none;
                    padding: 12px 25px;
                    border-radius: 8px;
                    cursor: pointer;
                    width: 100%;
                ">
                    ➕ Добавить пользователя
                </button>
            `;
            break;
            
        case 'sections':
            title.textContent = '🏗️ Управление участками';
            content.innerHTML = `
                <div style="margin-bottom: 20px;">
                    <h3>Производственные участки</h3>
                    ${appState.sections.map(section => `
                        <div style="
                            background: #f7fafc;
                            padding: 15px;
                            margin: 10px 0;
                            border-radius: 10px;
                            border-left: 4px solid #4CAF50;
                        ">
                            <strong>${section.name}</strong><br>
                            <small>Руководитель: ${section.supervisor}</small>
                        </div>
                    `).join('')}
                </div>
                <button onclick="addSection()" style="
                    background: #4CAF50;
                    color: white;
                    border: none;
                    padding: 12px 25px;
                    border-radius: 8px;
                    cursor: pointer;
                    width: 100%;
                ">
                    ➕ Добавить участок
                </button>
            `;
            break;
            
        case 'products':
            title.textContent = '📦 Типы изделий и ПФ';
            content.innerHTML = `
                <div style="margin-bottom: 20px;">
                    <h3>Каталог продукции</h3>
                    <div style="
                        background: #f7fafc;
                        padding: 20px;
                        border-radius: 10px;
                        text-align: center;
                        color: #718096;
                    ">
                        🚧 Раздел в разработке<br>
                        <small>Скоро будет доступен полный каталог</small>
                    </div>
                </div>
            `;
            break;
            
        case 'stats':
            title.textContent = '📊 Статистика системы';
            const stats = {
                totalOrders: appState.orders.length,
                completed: appState.orders.filter(o => o.status === 'completed').length,
                pending: appState.orders.filter(o => o.status === 'pending').length,
                users: appState.users.length,
                sections: appState.sections.length
            };
            
            content.innerHTML = `
                <div style="
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 15px;
                    margin: 20px 0;
                ">
                    <div style="background: #c6f6d5; padding: 15px; border-radius: 10px;">
                        <strong>${stats.totalOrders}</strong><br>
                        Всего заявок
                    </div>
                    <div style="background: #fed7d7; padding: 15px; border-radius: 10px;">
                        <strong>${stats.pending}</strong><br>
                        В ожидании
                    </div>
                    <div style="background: #bee3f8; padding: 15px; border-radius: 10px;">
                        <strong>${stats.users}</strong><br>
                        Пользователей
                    </div>
                    <div style="background: #e9d8fd; padding: 15px; border-radius: 10px;">
                        <strong>${stats.sections}</strong><br>
                        Участков
                    </div>
                </div>
            `;
            break;
    }
    
    modal.style.display = 'flex';
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
}

// Создание заявки
function createOrder() {
    const orderId = Date.now();
    const newOrder = {
        id: orderId,
        title: `Заявка #${orderId.toString().slice(-6)}`,
        product: 'Тестовое изделие',
        quantity: Math.floor(Math.random() * 100) + 1,
        section: appState.sections[Math.floor(Math.random() * appState.sections.length)].name,
        status: 'pending',
        createdAt: new Date().toLocaleTimeString('ru-RU'),
        priority: Math.random() > 0.5 ? 'Высокий' : 'Обычный'
    };
    
    appState.orders.push(newOrder);
    saveToLocalStorage();
    renderOrders();
    
    showNotification(`✅ Заявка ${newOrder.title} создана!`, 'success');
    
    // Если в Telegram, можно отправить данные
    if (window.Telegram?.WebApp?.sendData) {
        Telegram.WebApp.sendData(JSON.stringify({
            action: 'order_created',
            order: newOrder
        }));
    }
}

// Рендеринг списка заявок
function renderOrders() {
    const container = document.getElementById('ordersList');
    
    if (appState.orders.length === 0) {
        container.innerHTML = `
            <div style="
                text-align: center;
                padding: 30px;
                color: #718096;
                background: white;
                border-radius: 10px;
            ">
                📭 Нет активных заявок<br>
                <small>Создайте первую заявку!</small>
            </div>
        `;
        return;
    }
    
    // Показываем последние 3 заявки
    const recentOrders = [...appState.orders]
        .reverse()
        .slice(0, 3);
    
    container.innerHTML = recentOrders.map(order => `
        <div class="order-item">
            <div>
                <span class="order-id">${order.title}</span><br>
                <small>${order.product} × ${order.quantity}</small>
            </div>
            <div style="text-align: right;">
                <span style="
                    background: ${order.status === 'completed' ? '#c6f6d5' : '#fed7d7'};
                    color: ${order.status === 'completed' ? '#276749' : '#c53030'};
                    padding: 5px 12px;
                    border-radius: 15px;
                    font-size: 0.85em;
                    font-weight: bold;
                ">
                    ${order.status === 'completed' ? '✅ Завершено' : '⏳ Ожидание'}
                </span><br>
                <small>${order.createdAt}</small>
            </div>
        </div>
    `).join('');
}

// Вспомогательные функции
function getRoleColor(role) {
    const colors = {
        'super_admin': '#4CAF50',
        'manager': '#2196F3',
        'worker': '#FF9800'
    };
    return colors[role] || '#718096';
}

function addUser() {
    const newUser = {
        id: appState.users.length + 1,
        name: `Пользователь ${appState.users.length + 1}`,
        role: 'worker',
        pin: Math.floor(1000 + Math.random() * 9000).toString()
    };
    
    appState.users.push(newUser);
    openModule('users'); // Обновляем модалку
    showNotification(`👤 Добавлен: ${newUser.name}`, 'success');
}

function addSection() {
    const newSection = {
        id: appState.sections.length + 1,
        name: `Участок ${appState.sections.length + 1}`,
        supervisor: 'Новый руководитель'
    };
    
    appState.sections.push(newSection);
    openModule('sections');
    showNotification(`🏗️ Добавлен: ${newSection.name}`, 'success');
}

function logout() {
    if (confirm('Выйти из системы?')) {
        if (window.Telegram?.WebApp) {
            Telegram.WebApp.close();
        } else {
            showNotification('Выход выполнен. Обновляем страницу...', 'info');
            setTimeout(() => location.reload(), 1000);
        }
    }
}

// Уведомления
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#48bb78' : type === 'error' ? '#f56565' : '#4299e1'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        max-width: 300px;
    `;
    
    notification.innerHTML = `${type === 'success' ? '✅' : 'ℹ️'} ${message}`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// LocalStorage
function saveToLocalStorage() {
    try {
        localStorage.setItem('tma_erp_data', JSON.stringify({
            orders: appState.orders,
            users: appState.users,
            sections: appState.sections
        }));
    } catch (e) {
        console.warn('LocalStorage error:', e);
    }
}

function loadFromLocalStorage() {
    try {
        const saved = JSON.parse(localStorage.getItem('tma_erp_data'));
        if (saved) {
            appState.orders = saved.orders || [];
            appState.users = saved.users || appState.users;
            appState.sections = saved.sections || appState.sections;
        }
    } catch (e) {
        console.warn('Load from LocalStorage error:', e);
    }
}

// Демо данные
function loadDemoData() {
    loadFromLocalStorage();
    
    // Если нет данных, создаем демо заявки
    if (appState.orders.length === 0) {
        appState.orders = [
            {
                id: 100001,
                title: 'Заявка #100001',
                product: 'Деталь А-001',
                quantity: 50,
                section: 'Цех №1',
                status: 'completed',
                createdAt: '10:30'
            },
            {
                id: 100002,
                title: 'Заявка #100002',
                product: 'Узел Б-002',
                quantity: 25,
                section: 'Склад',
                status: 'pending',
                createdAt: '11:45'
            }
        ];
    }
}

// Добавляем стили для анимаций
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Экспортируем функции в глобальную область видимости
window.openModule = openModule;
window.closeModal = closeModal;
window.createOrder = createOrder;
window.logout = logout;
window.addUser = addUser;
window.addSection = addSection;