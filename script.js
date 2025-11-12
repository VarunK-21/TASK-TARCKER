// State management
let tasks = [];
let currentFilter = 'all';

// DOM Elements
const taskInput = document.getElementById('taskInput');
const dueDateInput = document.getElementById('dueDateInput');
const priorityInput = document.getElementById('priorityInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksContainer = document.getElementById('tasksContainer');
const filterButtons = document.querySelectorAll('.filter-btn');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const themeToggle = document.getElementById('themeToggle');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    loadTheme();
    renderTasks();
    updateProgress();
    
    // Event listeners
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
    
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });
    
    themeToggle.addEventListener('click', toggleTheme);
});

// Task Management Functions
function addTask() {
    const taskName = taskInput.value.trim();
    if (!taskName) {
        taskInput.focus();
        return;
    }
    
    const task = {
        id: Date.now(),
        name: taskName,
        completed: false,
        dueDate: dueDateInput.value || null,
        priority: priorityInput.value,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(task);
    taskInput.value = '';
    dueDateInput.value = '';
    priorityInput.value = 'medium';
    
    saveTasks();
    renderTasks();
    updateProgress();
    taskInput.focus();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
    updateProgress();
}

function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateProgress();
    }
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    const newName = prompt('Edit task:', task.name);
    if (newName !== null && newName.trim() !== '') {
        task.name = newName.trim();
        saveTasks();
        renderTasks();
    }
}

// Rendering Functions
function renderTasks() {
    const filteredTasks = getFilteredTasks();
    
    if (filteredTasks.length === 0) {
        tasksContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <p>No tasks found. Add a new task to get started!</p>
            </div>
        `;
        return;
    }
    
    tasksContainer.innerHTML = filteredTasks.map(task => createTaskHTML(task)).join('');
    
    // Attach event listeners to new elements
    filteredTasks.forEach(task => {
        const checkbox = document.getElementById(`checkbox-${task.id}`);
        const editBtn = document.getElementById(`edit-${task.id}`);
        const deleteBtn = document.getElementById(`delete-${task.id}`);
        
        checkbox.addEventListener('change', () => toggleComplete(task.id));
        editBtn.addEventListener('click', () => editTask(task.id));
        deleteBtn.addEventListener('click', () => deleteTask(task.id));
    });
}

function createTaskHTML(task) {
    const dueDateDisplay = task.dueDate 
        ? `<span class="task-due-date">📅 ${formatDate(task.dueDate)}</span>`
        : '';
    
    const priorityStars = {
        high: '⭐⭐⭐',
        medium: '⭐⭐',
        low: '⭐'
    };
    
    const priorityClass = task.priority;
    const priorityDisplay = `<span class="task-priority ${priorityClass}">${priorityStars[task.priority]}</span>`;
    
    return `
        <div class="task-card ${task.completed ? 'completed' : ''}">
            <input 
                type="checkbox" 
                class="task-checkbox" 
                id="checkbox-${task.id}"
                ${task.completed ? 'checked' : ''}
            >
            <div class="task-content">
                <div class="task-name">${escapeHtml(task.name)}</div>
                <div class="task-meta">
                    ${dueDateDisplay}
                    ${priorityDisplay}
                </div>
            </div>
            <div class="task-actions">
                <button class="action-btn edit-btn" id="edit-${task.id}" title="Edit task">✏️</button>
                <button class="action-btn delete-btn" id="delete-${task.id}" title="Delete task">🗑️</button>
            </div>
        </div>
    `;
}

function getFilteredTasks() {
    const today = new Date().toDateString();
    
    switch (currentFilter) {
        case 'completed':
            return tasks.filter(task => task.completed);
        case 'pending':
            return tasks.filter(task => !task.completed);
        default:
            return tasks;
    }
}

// Progress Bar Functions
function updateProgress() {
    const today = new Date().toDateString();
    const todayTasks = tasks.filter(task => {
        const taskDate = new Date(task.createdAt).toDateString();
        return taskDate === today;
    });
    
    const completedToday = todayTasks.filter(task => task.completed).length;
    const totalToday = todayTasks.length;
    
    const percentage = totalToday > 0 ? (completedToday / totalToday) * 100 : 0;
    
    progressBar.style.width = `${percentage}%`;
    progressText.textContent = `${completedToday} / ${totalToday} tasks completed`;
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
        return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
        return 'Tomorrow';
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined });
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// LocalStorage Functions
function saveTasks() {
    localStorage.setItem('todoTasks', JSON.stringify(tasks));
}

function loadTasks() {
    const savedTasks = localStorage.getItem('todoTasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// Theme Management
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Update icon
    const themeIcon = themeToggle.querySelector('.theme-icon');
    themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    const themeIcon = themeToggle.querySelector('.theme-icon');
    themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
}

