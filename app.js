// Функция для получения сегодняшней даты в формате YYYY-MM-DD
        function getTodayDate() {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }

        // Функция для обновления времени
        function updateClock() {
            const now = new Date();
            const options = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            };
            
            const timeString = now.toLocaleDateString('ru-RU', options);
            document.getElementById('clock').textContent = timeString;
        }

        // Обновляем время каждую секунду
        setInterval(updateClock, 1000);
        updateClock();

        // Логика ежедневника
        document.addEventListener('DOMContentLoaded', () => {
            // Устанавливаем сегодняшнюю дату по умолчанию
            const today = getTodayDate();
            document.getElementById('taskDate').value = today;
            
            loadTasks();
            loadTodayTasks();
            initCalendar();
            
            // Назначаем обработчики событий
            document.getElementById('addTaskBtn').addEventListener('click', addTask);
            document.getElementById('taskInput').addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    addTask();
                }
            });
            
            document.getElementById('prevMonth').addEventListener('click', () => {
                currentMonth--;
                if (currentMonth < 0) {
                    currentMonth = 11;
                    currentYear--;
                }
                loadCalendar();
            });
            
            document.getElementById('nextMonth').addEventListener('click', () => {
                currentMonth++;
                if (currentMonth > 11) {
                    currentMonth = 0;
                    currentYear++;
                }
                loadCalendar();
            });
            
            // Модальное окно
            const modal = document.getElementById('dateModal');
            const closeBtn = document.querySelector('.close');
            closeBtn.onclick = function() {
                modal.style.display = 'none';
            }
            
            window.onclick = function(event) {
                if (event.target == modal) {
                    modal.style.display = 'none';
                }
            }
            
            document.getElementById('modalAddTaskBtn').addEventListener('click', addTaskFromModal);
            document.getElementById('modalTaskInput').addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    addTaskFromModal();
                }
            });
            
            // Модальное окно переноса
            const moveModal = document.getElementById('moveModal');
            const moveCloseBtn = moveModal.querySelector('.close');
            moveCloseBtn.onclick = function() {
                moveModal.style.display = 'none';
            }
            
            document.getElementById('cancelMove').onclick = function() {
                moveModal.style.display = 'none';
            }
            
            document.getElementById('confirmMove').addEventListener('click', moveTaskToNewDate);
            
            window.onclick = function(event) {
                if (event.target == moveModal) {
                    moveModal.style.display = 'none';
                }
            }
        });

        // Переменные для календаря
        const today = new Date();
        let currentMonth = today.getMonth();
        let currentYear = today.getFullYear();
        let selectedDate = null;
        let taskToMove = null;

        // Элементы DOM
        const taskInput = document.getElementById('taskInput');
        const taskDateInput = document.getElementById('taskDate');
        const taskList = document.getElementById('taskList');
        const todayTaskList = document.getElementById('todayTaskList');
        const noTasksMessage = document.getElementById('noTasksMessage');
        const calendarGrid = document.getElementById('calendarGrid');
        const currentMonthElement = document.getElementById('currentMonth');

        // Генерация уникального ID
        function generateId() {
            return Date.now() + Math.random().toString(36).substr(2, 9);
        }

        // Поиск индекса задачи по ID
        function getTaskIndexById(id) {
            const tasks = getTasks();
            return tasks.findIndex(task => task.id === id);
        }

        function addTask() {
            const taskText = taskInput.value.trim();
            const taskDate = taskDateInput.value;
            
            if (taskText) {
                const task = { 
                    id: generateId(),
                    text: taskText, 
                    completed: false,
                    date: taskDate
                };
                saveTask(task);
                taskInput.value = '';
                
                // ОБНОВЛЯЕМ ВСЕ КОМПОНЕНТЫ СРАЗУ
                loadTasks();
                loadTodayTasks();
                loadCalendar();
            }
        }

        function addTaskFromModal() {
            const taskText = document.getElementById('modalTaskInput').value.trim();
            
            if (taskText && selectedDate) {
                const task = { 
                    id: generateId(),
                    text: taskText, 
                    completed: false,
                    date: selectedDate
                };
                saveTask(task);
                document.getElementById('modalTaskInput').value = '';
                
                // ОБНОВЛЯЕМ ВСЕ КОМПОНЕНТЫ СРАЗУ
                loadModalTasks(selectedDate);
                loadTasks();
                loadTodayTasks();
                loadCalendar();
            }
        }

        function saveTask(task) {
            const tasks = getTasks();
            tasks.push(task);
            localStorage.setItem('tasks', JSON.stringify(tasks));
        }

        function getTasks() {
            const tasks = localStorage.getItem('tasks');
            return tasks ? JSON.parse(tasks) : [];
        }

        function loadTasks() {
            const tasks = getTasks();
            taskList.innerHTML = '';
            
            if (tasks.length === 0) {
                taskList.innerHTML = '<p class="no-tasks">Задачи не добавлены</p>';
                return;
            }
            
            // Сортируем задачи по дате
            tasks.sort((a, b) => new Date(a.date) - new Date(b.date));
            
            let currentDate = null;
            
            tasks.forEach((task) => {
                // Если это новая дата, добавляем заголовок
                if (task.date !== currentDate) {
                    currentDate = task.date;
                    const dateHeader = document.createElement('div');
                    dateHeader.className = 'date-header';
                    dateHeader.textContent = formatDate(currentDate);
                    taskList.appendChild(dateHeader);
                }
                
                const taskElement = document.createElement('div');
                taskElement.className = 'task-item';
                
                const taskText = document.createElement('span');
                taskText.textContent = task.text;
                taskText.className = task.completed ? 'completed task-text' : 'task-text';
                taskText.addEventListener('click', () => {
                    const index = getTaskIndexById(task.id);
                    if (index !== -1) toggleTaskCompletion(index);
                });
                
                const taskActions = document.createElement('div');
                taskActions.className = 'task-actions';
                
                const moveBtn = document.createElement('button');
                moveBtn.textContent = 'Перенести';
                moveBtn.className = 'move-btn';
                moveBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const index = getTaskIndexById(task.id);
                    if (index !== -1) showMoveModal(index);
                });
                
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Удалить';
                deleteBtn.className = 'delete-btn';
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const index = getTaskIndexById(task.id);
                    if (index !== -1) deleteTask(index);
                });
                
                taskActions.appendChild(moveBtn);
                taskActions.appendChild(deleteBtn);
                
                taskElement.appendChild(taskText);
                taskElement.appendChild(taskActions);
                taskList.appendChild(taskElement);
            });
        }

        function loadTodayTasks() {
            const tasks = getTasks();
            const today = getTodayDate();
            todayTaskList.innerHTML = '';
            let hasTasks = false;

            tasks.forEach((task) => {
                if (task.date === today) {
                    hasTasks = true;
                    const li = document.createElement('li');
                    
                    const taskText = document.createElement('span');
                    taskText.textContent = task.text;
                    taskText.className = task.completed ? 'completed task-text' : 'task-text';
                    taskText.addEventListener('click', () => {
                        const index = getTaskIndexById(task.id);
                        if (index !== -1) toggleTaskCompletion(index);
                    });
                    
                    const taskActions = document.createElement('div');
                    taskActions.className = 'task-actions';
                    
                    const moveBtn = document.createElement('button');
                    moveBtn.textContent = 'Перенести';
                    moveBtn.className = 'move-btn';
                    moveBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const index = getTaskIndexById(task.id);
                        if (index !== -1) showMoveModal(index);
                    });
                    
                    const deleteBtn = document.createElement('button');
                    deleteBtn.textContent = 'Удалить';
                    deleteBtn.className = 'delete-btn';
                    deleteBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const index = getTaskIndexById(task.id);
                        if (index !== -1) deleteTask(index);
                    });
                    
                    taskActions.appendChild(moveBtn);
                    taskActions.appendChild(deleteBtn);
                    
                    li.appendChild(taskText);
                    li.appendChild(taskActions);
                    todayTaskList.appendChild(li);
                }
            });

            if (hasTasks) {
                noTasksMessage.style.display = 'none';
            } else {
                noTasksMessage.style.display = 'block';
            }
        }

        function initCalendar() {
            // Добавляем названия дней недели
            const weekdays = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
            const calendarGrid = document.getElementById('calendarGrid');
            
            // Очищаем календарь полностью
            calendarGrid.innerHTML = '';
            
            weekdays.forEach(day => {
                const dayElement = document.createElement('div');
                dayElement.className = 'calendar-weekday';
                dayElement.textContent = day;
                calendarGrid.appendChild(dayElement);
            });
            
            loadCalendar();
        }

        function loadCalendar() {
            const calendarGrid = document.getElementById('calendarGrid');
            // Очищаем календарь, кроме заголовков дней недели
            while (calendarGrid.children.length > 7) {
                calendarGrid.removeChild(calendarGrid.lastChild);
            }
            
            const tasks = getTasks();
            const firstDay = new Date(currentYear, currentMonth, 1);
            const firstDayIndex = firstDay.getDay();
            const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
            
            // Обновляем заголовок календаря
            const monthNames = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
                "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
            ];
            currentMonthElement.textContent = `${monthNames[currentMonth]} ${currentYear}`;
            
            // Добавляем пустые ячейки для дней до первого числа месяца
            for (let i = 0; i < firstDayIndex; i++) {
                const emptyCell = document.createElement('div');
                emptyCell.className = 'calendar-day other-month';
                calendarGrid.appendChild(emptyCell);
            }
            
            // Добавляем дни месяца
            for (let day = 1; day <= totalDays; day++) {
                const dayCell = document.createElement('div');
                dayCell.className = 'calendar-day';
                
                // Форматируем дату для сравнения
                const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                
                // Проверяем, является ли день сегодняшним
                const today = new Date();
                if (currentYear === today.getFullYear() && 
                    currentMonth === today.getMonth() && 
                    day === today.getDate()) {
                    dayCell.classList.add('today');
                }
                
                // Проверяем, есть ли задачи на этот день
                const dayTasks = tasks.filter(task => task.date === dateString);
                if (dayTasks.length > 0) {
                    dayCell.classList.add('has-tasks');
                }
                
                dayCell.innerHTML = `
                    <div class="day-number">${day}</div>
                    ${dayTasks.length > 0 ? `
                    <div class="task-dots">
                        ${Array(Math.min(dayTasks.length, 3)).fill('<div class="task-dot"></div>').join('')}
                    </div>
                    ` : ''}
                `;
                
                // Добавляем обработчик клика на день
                dayCell.addEventListener('click', () => {
                    selectedDate = dateString;
                    document.getElementById('selectedDate').textContent = formatDate(dateString);
                    loadModalTasks(dateString);
                    document.getElementById('dateModal').style.display = 'block';
                });
                
                calendarGrid.appendChild(dayCell);
            }
            
            // Заполняем оставшиеся ячейки
            const totalCells = 42;
            const remainingCells = totalCells - (firstDayIndex + totalDays);
            for (let i = 1; i <= remainingCells; i++) {
                const nextMonthCell = document.createElement('div');
                nextMonthCell.className = 'calendar-day other-month';
                calendarGrid.appendChild(nextMonthCell);
            }
        }

        function loadModalTasks(date) {
            const tasks = getTasks();
            const modalTaskList = document.getElementById('modalTaskList');
            modalTaskList.innerHTML = '';
            
            const dayTasks = tasks.filter(task => task.date === date);
            
            if (dayTasks.length === 0) {
                modalTaskList.innerHTML = '<p class="no-tasks">На этот день задачи не запланированы</p>';
                return;
            }
            
            dayTasks.forEach((task) => {
                const taskElement = document.createElement('div');
                taskElement.className = 'task-item';
                
                const taskText = document.createElement('span');
                taskText.textContent = task.text;
                taskText.className = task.completed ? 'completed task-text' : 'task-text';
                taskText.addEventListener('click', () => {
                    const index = getTaskIndexById(task.id);
                    if (index !== -1) {
                        toggleTaskCompletion(index);
                        loadModalTasks(date);
                    }
                });
                
                const taskActions = document.createElement('div');
                taskActions.className = 'task-actions';
                
                const moveBtn = document.createElement('button');
                moveBtn.textContent = 'Перенести';
                moveBtn.className = 'move-btn';
                moveBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const index = getTaskIndexById(task.id);
                    if (index !== -1) {
                        showMoveModal(index);
                    }
                });
                
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Удалить';
                deleteBtn.className = 'delete-btn';
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const index = getTaskIndexById(task.id);
                    if (index !== -1) {
                        deleteTask(index);
                        loadModalTasks(date);
                    }
                });
                
                taskActions.appendChild(moveBtn);
                taskActions.appendChild(deleteBtn);
                
                taskElement.appendChild(taskText);
                taskElement.appendChild(taskActions);
                modalTaskList.appendChild(taskElement);
            });
        }

        function showMoveModal(taskIndex) {
            taskToMove = taskIndex;
            document.getElementById('moveModal').style.display = 'block';
            
            // Устанавливаем текущую дату задачи как значение по умолчанию
            const tasks = getTasks();
            if (tasks[taskIndex]) {
                document.getElementById('moveDate').value = tasks[taskIndex].date;
            }
        }

        function moveTaskToNewDate() {
            if (taskToMove !== null) {
                const newDate = document.getElementById('moveDate').value;
                const tasks = getTasks();
                
                if (tasks[taskToMove]) {
                    tasks[taskToMove].date = newDate;
                    localStorage.setItem('tasks', JSON.stringify(tasks));
                    
                    // Обновляем интерфейс
                    loadTasks();
                    loadTodayTasks();
                    loadCalendar();
                    
                    if (selectedDate) {
                        loadModalTasks(selectedDate);
                    }
                }
                
                document.getElementById('moveModal').style.display = 'none';
                taskToMove = null;
            }
        }

        function toggleTaskCompletion(index) {
            const tasks = getTasks();
            if (index >= 0 && index < tasks.length) {
                tasks[index].completed = !tasks[index].completed;
                localStorage.setItem('tasks', JSON.stringify(tasks));
                loadTasks();
                loadTodayTasks();
                
                if (selectedDate) {
                    loadModalTasks(selectedDate);
                }
            }
        }

        function deleteTask(index) {
            const tasks = getTasks();
            if (index >= 0 && index < tasks.length) {
                tasks.splice(index, 1);
                localStorage.setItem('tasks', JSON.stringify(tasks));
                loadTasks();
                loadTodayTasks();
                loadCalendar();
                
                if (selectedDate) {
                    loadModalTasks(selectedDate);
                }
            }
        }

        function formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        }