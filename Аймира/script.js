// АИС "Учет книг в библиотеке"
// Автор: Таштанбекова Аймира

document.addEventListener('DOMContentLoaded', function() {
    // Элементы DOM
    const booksContainer = document.getElementById('booksContainer');
    const addBookForm = document.getElementById('addBookForm');
    const editBookForm = document.getElementById('editBookForm');
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    const clearFiltersBtn = document.getElementById('clearFilters');
    const showAddFormBtn = document.getElementById('showAddForm');
    const cancelAddBtn = document.getElementById('cancelAdd');
    const messageContainer = document.getElementById('messageContainer');
    
    // Модальные окна
    const bookModal = document.getElementById('bookModal');
    const editModal = document.getElementById('editModal');
    const closeModalBtn = document.getElementById('closeModal');
    const closeModalBtn2 = document.getElementById('closeModalBtn');
    const closeEditModalBtn = document.getElementById('closeEditModal');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    
    // Навигация
    const navLinks = document.querySelectorAll('.main-nav a');
    
    // Секции
    const sections = {
        home: document.querySelector('main'),
        books: document.getElementById('booksSection'),
        addBook: document.getElementById('addBookSection'),
        statistics: document.getElementById('statisticsSection')
    };
    
    // Текущая книга для редактирования/удаления
    let currentBookId = null;
    
    // Инициализация базы данных
    let booksDB = initializeDatabase();
    
    // Инициализация графика
    let booksChart = null;
    
    // Инициализация приложения
    initApp();
    
    // Функция инициализации приложения
    function initApp() {
        // Загрузка данных из LocalStorage
        loadBooksFromStorage();
        
        // Отображение книг
        renderBooks();
        
        // Обновление статистики
        updateStatistics();
        
        // Настройка навигации
        setupNavigation();
        
        // Настройка обработчиков событий
        setupEventListeners();
        
        // Показать сообщение о загрузке
        showMessage('Система учета книг в библиотеке загружена. Всего книг: ' + booksDB.length, 'info');
    }
    
    // Функция инициализации базы данных
    function initializeDatabase() {
        // Инициализация начальных данных
        const initialBooks = [
            {
                id: 1,
                title: "Мастер и Маргарита",
                author: "Михаил Булгаков",
                year: 1966,
                genre: "Роман",
                description: "Философский роман о добре и зле, любви и творчестве.",
                status: "available"
            },
            {
                id: 2,
                title: "Преступление и наказание",
                author: "Федор Достоевский",
                year: 1866,
                genre: "Роман",
                description: "Психологический роман о преступлении и его последствиях.",
                status: "borrowed"
            },
            {
                id: 3,
                title: "Война и мир",
                author: "Лев Толстой",
                year: 1869,
                genre: "Роман-эпопея",
                description: "Монументальное произведение о жизни русского общества во время войны с Наполеоном.",
                status: "available"
            },
            {
                id: 4,
                title: "1984",
                author: "Джордж Оруэлл",
                year: 1949,
                genre: "Антиутопия",
                description: "Роман о тоталитарном обществе, где правит Большой Брат.",
                status: "available"
            },
            {
                id: 5,
                title: "Маленький принц",
                author: "Антуан де Сент-Экзюпери",
                year: 1943,
                genre: "Философская сказка",
                description: "История о маленьком мальчике, который путешествует по планетам.",
                status: "borrowed"
            },
            {
                id: 6,
                title: "Гарри Поттер и философский камень",
                author: "Джоан Роулинг",
                year: 1997,
                genre: "Фэнтези",
                description: "Первая книга серии о юном волшебнике Гарри Поттере.",
                status: "available"
            }
        ];
        
        // Проверка, есть ли данные в LocalStorage
        const storedBooks = localStorage.getItem('libraryBooks');
        if (storedBooks) {
            return JSON.parse(storedBooks);
        } else {
            // Сохраняем начальные данные
            localStorage.setItem('libraryBooks', JSON.stringify(initialBooks));
            return initialBooks;
        }
    }
    
    // Функция загрузки данных из LocalStorage
    function loadBooksFromStorage() {
        const storedBooks = localStorage.getItem('libraryBooks');
        if (storedBooks) {
            booksDB = JSON.parse(storedBooks);
        }
    }
    
    // Функция сохранения данных в LocalStorage
    function saveBooksToStorage() {
        localStorage.setItem('libraryBooks', JSON.stringify(booksDB));
    }
    
    // Функция отображения книг
    function renderBooks(filteredBooks = null) {
        const booksToRender = filteredBooks || booksDB;
        
        if (booksToRender.length === 0) {
            booksContainer.innerHTML = '<div class="no-books">Книги не найдены. Добавьте первую книгу.</div>';
            return;
        }
        
        booksContainer.innerHTML = '';
        
        booksToRender.forEach(book => {
            const bookCard = document.createElement('div');
            bookCard.className = `book-card ${book.status === 'borrowed' ? 'borrowed' : ''}`;
            bookCard.dataset.id = book.id;
            
            const statusText = book.status === 'available' ? 'Доступна' : 'Выдана';
            const statusClass = book.status === 'available' ? 'status-available' : 'status-borrowed';
            
            bookCard.innerHTML = `
                <div>
                    <div class="book-header">
                        <div>
                            <div class="book-title">${book.title}</div>
                            <div class="book-author">${book.author}</div>
                        </div>
                        <div class="book-status ${statusClass}">${statusText}</div>
                    </div>
                    <div class="book-details">
                        <div><i class="fas fa-calendar-alt"></i> Год издания: ${book.year}</div>
                        <div><i class="fas fa-bookmark"></i> Жанр: ${book.genre || 'Не указан'}</div>
                        <div><i class="fas fa-file-alt"></i> ${book.description ? book.description.substring(0, 100) + (book.description.length > 100 ? '...' : '') : 'Описание отсутствует'}</div>
                    </div>
                </div>
                <div class="book-actions">
                    <button class="btn-primary view-book" data-id="${book.id}">
                        <i class="fas fa-eye"></i> Просмотр
                    </button>
                    <button class="btn-secondary toggle-status" data-id="${book.id}">
                        <i class="fas fa-exchange-alt"></i> Статус
                    </button>
                </div>
            `;
            
            booksContainer.appendChild(bookCard);
        });
        
        // Добавляем обработчики событий для кнопок
        document.querySelectorAll('.view-book').forEach(btn => {
            btn.addEventListener('click', function() {
                const bookId = parseInt(this.dataset.id);
                showBookDetails(bookId);
            });
        });
        
        document.querySelectorAll('.toggle-status').forEach(btn => {
            btn.addEventListener('click', function() {
                const bookId = parseInt(this.dataset.id);
                toggleBookStatus(bookId);
            });
        });
    }
    
    // Функция отображения деталей книги
    function showBookDetails(bookId) {
        const book = booksDB.find(b => b.id === bookId);
        if (!book) return;
        
        currentBookId = bookId;
        
        const modalBody = document.querySelector('#bookModal .modal-body');
        const statusText = book.status === 'available' ? 'Доступна' : 'Выдана';
        const statusClass = book.status === 'available' ? 'status-available' : 'status-borrowed';
        
        modalBody.innerHTML = `
            <div class="book-detail">
                <h4>${book.title}</h4>
                <div class="detail-item"><strong>Автор:</strong> ${book.author}</div>
                <div class="detail-item"><strong>Год издания:</strong> ${book.year}</div>
                <div class="detail-item"><strong>Жанр:</strong> ${book.genre || 'Не указан'}</div>
                <div class="detail-item"><strong>Статус:</strong> <span class="${statusClass}">${statusText}</span></div>
                <div class="detail-item"><strong>Описание:</strong> ${book.description || 'Описание отсутствует'}</div>
                <div class="detail-item"><strong>ID книги в системе:</strong> ${book.id}</div>
            </div>
        `;
        
        bookModal.classList.remove('hidden');
        
        // Настройка обработчиков для модального окна
        document.getElementById('editBookBtn').onclick = () => {
            bookModal.classList.add('hidden');
            showEditModal(bookId);
        };
        
        document.getElementById('deleteBookBtn').onclick = () => {
            if (confirm('Вы уверены, что хотите удалить эту книгу?')) {
                deleteBook(bookId);
                bookModal.classList.add('hidden');
            }
        };
    }
    
    // Функция отображения модального окна редактирования
    function showEditModal(bookId) {
        const book = booksDB.find(b => b.id === bookId);
        if (!book) return;
        
        document.getElementById('editId').value = book.id;
        document.getElementById('editTitle').value = book.title;
        document.getElementById('editAuthor').value = book.author;
        document.getElementById('editYear').value = book.year;
        document.getElementById('editGenre').value = book.genre || '';
        document.getElementById('editDescription').value = book.description || '';
        document.getElementById('editStatus').value = book.status;
        
        editModal.classList.remove('hidden');
    }
    
    // Функция добавления новой книги
    addBookForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const title = document.getElementById('title').value.trim();
        const author = document.getElementById('author').value.trim();
        const year = parseInt(document.getElementById('year').value);
        const genre = document.getElementById('genre').value.trim();
        const description = document.getElementById('description').value.trim();
        
        // Валидация
        if (!title || !author || !year) {
            showMessage('Пожалуйста, заполните все обязательные поля (помеченные *)', 'error');
            return;
        }
        
        if (year < 1900 || year > 2030) {
            showMessage('Год издания должен быть в диапазоне от 1900 до 2030', 'error');
            return;
        }
        
        // Создание новой книги
        const newBook = {
            id: generateBookId(),
            title,
            author,
            year,
            genre: genre || 'Не указан',
            description: description || '',
            status: 'available'
        };
        
        // Добавление в базу данных
        booksDB.push(newBook);
        saveBooksToStorage();
        
        // Обновление интерфейса
        renderBooks();
        updateStatistics();
        
        // Показать сообщение об успехе
        showMessage(`Книга "${title}" успешно добавлена в библиотеку`, 'success');
        
        // Сброс формы
        addBookForm.reset();
        
        // Скрыть форму добавления
        sections.addBook.classList.add('hidden');
        sections.books.classList.remove('hidden');
        
        // Прокрутка к списку книг
        sections.books.scrollIntoView({ behavior: 'smooth' });
    });
    
    // Функция редактирования книги
    editBookForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const bookId = parseInt(document.getElementById('editId').value);
        const title = document.getElementById('editTitle').value.trim();
        const author = document.getElementById('editAuthor').value.trim();
        const year = parseInt(document.getElementById('editYear').value);
        const genre = document.getElementById('editGenre').value.trim();
        const description = document.getElementById('editDescription').value.trim();
        const status = document.getElementById('editStatus').value;
        
        // Валидация
        if (!title || !author || !year) {
            showMessage('Пожалуйста, заполните все обязательные поля', 'error');
            return;
        }
        
        if (year < 1900 || year > 2030) {
            showMessage('Год издания должен быть в диапазоне от 1900 до 2030', 'error');
            return;
        }
        
        // Находим и обновляем книгу
        const bookIndex = booksDB.findIndex(b => b.id === bookId);
        if (bookIndex !== -1) {
            booksDB[bookIndex] = {
                ...booksDB[bookIndex],
                title,
                author,
                year,
                genre: genre || 'Не указан',
                description: description || '',
                status
            };
            
            saveBooksToStorage();
            
            // Обновление интерфейса
            renderBooks();
            updateStatistics();
            
            // Показать сообщение об успехе
            showMessage(`Книга "${title}" успешно обновлена`, 'success');
            
            // Закрытие модального окна
            editModal.classList.add('hidden');
        }
    });
    
    // Функция удаления книги
    function deleteBook(bookId) {
        const bookIndex = booksDB.findIndex(b => b.id === bookId);
        if (bookIndex !== -1) {
            const bookTitle = booksDB[bookIndex].title;
            booksDB.splice(bookIndex, 1);
            saveBooksToStorage();
            
            // Обновление интерфейса
            renderBooks();
            updateStatistics();
            
            // Показать сообщение об успехе
            showMessage(`Книга "${bookTitle}" успешно удалена из библиотеки`, 'success');
        }
    }
    
    // Функция изменения статуса книги
    function toggleBookStatus(bookId) {
        const bookIndex = booksDB.findIndex(b => b.id === bookId);
        if (bookIndex !== -1) {
            const newStatus = booksDB[bookIndex].status === 'available' ? 'borrowed' : 'available';
            booksDB[bookIndex].status = newStatus;
            saveBooksToStorage();
            
            // Обновление интерфейса
            renderBooks();
            updateStatistics();
            
            // Показать сообщение об успехе
            const statusText = newStatus === 'available' ? 'доступна' : 'выдана';
            showMessage(`Статус книги "${booksDB[bookIndex].title}" изменен на "${statusText}"`, 'success');
        }
    }
    
    // Функция генерации ID для новой книги
    function generateBookId() {
        const maxId = booksDB.length > 0 ? Math.max(...booksDB.map(book => book.id)) : 0;
        return maxId + 1;
    }
    
    // Функция обновления статистики
    function updateStatistics() {
        const totalBooks = booksDB.length;
        const availableBooks = booksDB.filter(book => book.status === 'available').length;
        const borrowedBooks = booksDB.filter(book => book.status === 'borrowed').length;
        
        // Уникальные жанры
        const genres = [...new Set(booksDB.map(book => book.genre).filter(genre => genre && genre !== 'Не указан'))];
        const genresCount = genres.length;
        
        // Обновление DOM
        document.getElementById('totalBooks').textContent = totalBooks;
        document.getElementById('availableBooks').textContent = availableBooks;
        document.getElementById('borrowedBooks').textContent = borrowedBooks;
        document.getElementById('genresCount').textContent = genresCount;
        
        // Обновление графика
        updateChart(availableBooks, borrowedBooks);
    }
    
    // Функция обновления графика
    function updateChart(available, borrowed) {
        const ctx = document.getElementById('booksChart').getContext('2d');
        
        // Если график уже существует, уничтожаем его
        if (booksChart) {
            booksChart.destroy();
        }
        
        // Создаем новый график
        booksChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Доступно', 'Выдано'],
                datasets: [{
                    data: [available, borrowed],
                    backgroundColor: ['#2ecc71', '#e74c3c'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    title: {
                        display: true,
                        text: 'Распределение книг по статусу',
                        font: {
                            size: 16
                        }
                    }
                }
            }
        });
    }
    
    // Функция показа сообщений
    function showMessage(text, type = 'info') {
        const message = document.createElement('div');
        message.className = `message ${type}`;
        
        let icon = 'info-circle';
        if (type === 'success') icon = 'check-circle';
        if (type === 'error') icon = 'exclamation-circle';
        
        message.innerHTML = `<i class="fas fa-${icon}"></i> ${text}`;
        messageContainer.appendChild(message);
        
        // Автоматическое удаление сообщения через 5 секунд
        setTimeout(() => {
            message.style.opacity = '0';
            message.style.transition = 'opacity 0.5s';
            setTimeout(() => {
                if (message.parentNode) {
                    message.parentNode.removeChild(message);
                }
            }, 500);
        }, 5000);
    }
    
    // Функция настройки навигации
    function setupNavigation() {
        navLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                
                // Удаляем активный класс у всех ссылок
                navLinks.forEach(l => l.classList.remove('active'));
                
                // Добавляем активный класс текущей ссылке
                this.classList.add('active');
                
                // Получаем целевой раздел
                const target = this.getAttribute('href').substring(1);
                
                // Скрываем все разделы
                Object.values(sections).forEach(section => {
                    if (section) section.classList.add('hidden');
                });
                
                // Показываем целевой раздел
                if (target === 'home') {
                    sections.books.classList.remove('hidden');
                    sections.addBook.classList.add('hidden');
                    sections.statistics.classList.add('hidden');
                } else if (target === 'books') {
                    sections.books.classList.remove('hidden');
                    sections.addBook.classList.add('hidden');
                    sections.statistics.classList.add('hidden');
                } else if (target === 'add-book') {
                    sections.addBook.classList.remove('hidden');
                    sections.books.classList.add('hidden');
                    sections.statistics.classList.add('hidden');
                    document.getElementById('title').focus();
                } else if (target === 'statistics') {
                    sections.statistics.classList.remove('hidden');
                    sections.books.classList.add('hidden');
                    sections.addBook.classList.add('hidden');
                    updateStatistics();
                }
            });
        });
    }
    
    // Функция настройки обработчиков событий
    function setupEventListeners() {
        // Поиск книг
        searchInput.addEventListener('input', filterBooks);
        
        // Фильтр по статусу
        statusFilter.addEventListener('change', filterBooks);
        
        // Сброс фильтров
        clearFiltersBtn.addEventListener('click', () => {
            searchInput.value = '';
            statusFilter.value = 'all';
            renderBooks();
        });
        
        // Показать/скрыть форму добавления
        showAddFormBtn.addEventListener('click', () => {
            sections.addBook.classList.remove('hidden');
            sections.books.classList.add('hidden');
            document.getElementById('title').focus();
            
            // Обновление навигации
            navLinks.forEach(l => l.classList.remove('active'));
            document.querySelector('a[href="#add-book"]').classList.add('active');
        });
        
        cancelAddBtn.addEventListener('click', () => {
            sections.addBook.classList.add('hidden');
            sections.books.classList.remove('hidden');
            addBookForm.reset();
            
            // Обновление навигации
            navLinks.forEach(l => l.classList.remove('active'));
            document.querySelector('a[href="#books"]').classList.add('active');
        });
        
        // Закрытие модальных окон
        closeModalBtn.addEventListener('click', () => {
            bookModal.classList.add('hidden');
        });
        
        closeModalBtn2.addEventListener('click', () => {
            bookModal.classList.add('hidden');
        });
        
        closeEditModalBtn.addEventListener('click', () => {
            editModal.classList.add('hidden');
        });
        
        cancelEditBtn.addEventListener('click', () => {
            editModal.classList.add('hidden');
        });
        
        // Закрытие модальных окон при клике вне их
        window.addEventListener('click', (e) => {
            if (e.target === bookModal) {
                bookModal.classList.add('hidden');
            }
            if (e.target === editModal) {
                editModal.classList.add('hidden');
            }
        });
    }
    
    // Функция фильтрации книг
    function filterBooks() {
        const searchTerm = searchInput.value.toLowerCase();
        const statusValue = statusFilter.value;
        
        let filteredBooks = booksDB;
        
        // Фильтрация по поисковому запросу
        if (searchTerm) {
            filteredBooks = filteredBooks.filter(book => 
                book.title.toLowerCase().includes(searchTerm) || 
                book.author.toLowerCase().includes(searchTerm) ||
                (book.genre && book.genre.toLowerCase().includes(searchTerm))
            );
        }
        
        // Фильтрация по статусу
        if (statusValue !== 'all') {
            filteredBooks = filteredBooks.filter(book => book.status === statusValue);
        }
        
        // Отображение отфильтрованных книг
        renderBooks(filteredBooks);
        
        // Показать сообщение, если ничего не найдено
        if (filteredBooks.length === 0 && (searchTerm || statusValue !== 'all')) {
            booksContainer.innerHTML = '<div class="no-books">По вашему запросу книги не найдены.</div>';
        }
    }
});