document.addEventListener('DOMContentLoaded', function() {
    const loginContainer = document.getElementById('login-container');
    const todoContainer = document.getElementById('todo-container');
    const loginBtn = document.getElementById('login-btn');
    const loginError = document.getElementById('login-error');
    const greeting = document.getElementById('greeting');
    const quote = document.getElementById('quote');
    const emptyState = document.getElementById('empty-state');

    let userId = null;
    const API_URL = 'http://localhost:3001/api';

    function animateContainer() {
        todoContainer.style.opacity = 0;
        todoContainer.style.transform = 'scale(0.96)';
        setTimeout(() => {
            todoContainer.style.transition = 'opacity 0.7s, transform 0.7s';
            todoContainer.style.opacity = 1;
            todoContainer.style.transform = 'scale(1)';
        }, 50);
    }

    loginBtn.addEventListener('click', async function() {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();

        // Call backend login
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (data.success) {
            userId = data.userId;
            loginContainer.style.display = 'none';
            todoContainer.style.display = 'block';
            animateContainer();
            greeting.textContent = `Welcome, ${username}! 👋`;
            greeting.classList.add('visible');
            greeting.style.display = 'block';
            fetchTasks();
        } else {
            loginError.style.display = 'block';
        }
    });

    // To-Do list logic
    const taskInput = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    const taskList = document.getElementById('task-list');

    function updateEmptyState() {
        if (taskList.children.length === 0) {
            emptyState.classList.add('visible');
            emptyState.style.display = 'block';
        } else {
            emptyState.classList.remove('visible');
            setTimeout(() => {
                emptyState.style.display = 'none';
            }, 400);
        }
    }

    function createTaskElement(taskObj) {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.style.opacity = 0;
        li.style.transition = 'opacity 0.5s';

        // Checkbox UI
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.style.marginRight = '8px';
        checkbox.checked = !!taskObj.completed;

        // Task text
        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = taskObj.text;
        if (taskObj.completed) span.classList.add('completed');

        // Date/time
        const dateTime = document.createElement('span');
        dateTime.className = 'task-datetime';
        dateTime.textContent = new Date(taskObj.createdAt).toLocaleString();

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', async function() {
            li.style.opacity = 0;
            await fetch(`${API_URL}/tasks/${taskObj._id}`, { method: 'DELETE' });
            setTimeout(() => {
                li.remove();
                updateEmptyState();
            }, 400);
        });

        // Checkbox logic
        checkbox.addEventListener('change', async function() {
            if (checkbox.checked) {
                span.classList.add('completed');
                await fetch(`${API_URL}/tasks/${taskObj._id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ completed: true })
                });
            } else {
                // Remove task when unticked
                li.style.opacity = 0;
                await fetch(`${API_URL}/tasks/${taskObj._id}`, { method: 'DELETE' });
                setTimeout(() => {
                    li.remove();
                    updateEmptyState();
                }, 400);
            }
        });

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(dateTime);
        li.appendChild(deleteBtn);

        setTimeout(() => {
            li.style.opacity = 1;
        }, 50);

        return li;
    }

    async function fetchTasks() {
        taskList.innerHTML = '';
        if (!userId) return;
        const res = await fetch(`${API_URL}/tasks?userId=${userId}`);
        const tasks = await res.json();
        tasks.forEach(task => {
            const taskElement = createTaskElement(task);
            taskList.appendChild(taskElement);
        });
        updateEmptyState();
    }

    addBtn.addEventListener('click', async function() {
        const taskText = taskInput.value.trim();
        if (taskText !== '' && userId) {
            const res = await fetch(`${API_URL}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, text: taskText })
            });
            const newTask = await res.json();
            const taskElement = createTaskElement(newTask);
            taskList.appendChild(taskElement);
            taskInput.value = '';
            taskInput.focus();
            updateEmptyState();
        }
    });

    taskInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            addBtn.click();
        }
    });

    // Show empty state on load
    updateEmptyState();
});
