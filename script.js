// Application State
let todos = [];
let toastTimeout = null;

// DOM Elements
const contactForm = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const submitText = document.getElementById('submitText');
const submitSpinner = document.getElementById('submitSpinner');

const todoForm = document.getElementById('newTodo');
const addTodoBtn = document.getElementById('addTodoBtn');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const todoDescription = document.getElementById('todoDescription');

const toast = document.getElementById('toast');
const toastIcon = document.getElementById('toastIcon');
const toastTitle = document.getElementById('toastTitle');
const toastDescription = document.getElementById('toastDescription');

// Utility Functions
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showError(fieldId, message) {
    const errorElement = document.getElementById(fieldId + 'Error');
    const inputElement = document.getElementById(fieldId);
    
    errorElement.textContent = message;
    errorElement.classList.add('show');
    inputElement.classList.add('error');
}

function clearError(fieldId) {
    const errorElement = document.getElementById(fieldId + 'Error');
    const inputElement = document.getElementById(fieldId);
    
    errorElement.textContent = '';
    errorElement.classList.remove('show');
    inputElement.classList.remove('error');
}

function showToast(title, description, type = 'success') {
    // Clear existing timeout
    if (toastTimeout) {
        clearTimeout(toastTimeout);
    }
    
    // Set toast content
    toastTitle.textContent = title;
    toastDescription.textContent = description;
    
    // Set icon based on type
    toastIcon.className = `toast-icon ${type}`;
    toastIcon.textContent = type === 'success' ? '✓' : '✗';
    
    // Show toast
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Hide toast after 4 seconds
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.classList.add('hidden'), 300);
    }, 4000);
}

function updateTodoDescription() {
    const completed = todos.filter(todo => todo.completed).length;
    const total = todos.length;
    
    if (total === 0) {
        todoDescription.textContent = 'Add your first task below';
    } else {
        todoDescription.textContent = `${completed} of ${total} tasks completed`;
    }
}

function renderTodos() {
    // Clear current todos (except empty state)
    const todoItems = todoList.querySelectorAll('.todo-item');
    todoItems.forEach(item => item.remove());
    
    if (todos.length === 0) {
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';
        
        todos.forEach(todo => {
            const todoElement = createTodoElement(todo);
            todoList.appendChild(todoElement);
        });
    }
    
    updateTodoDescription();
}

function createTodoElement(todo) {
    const todoItem = document.createElement('div');
    todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    todoItem.dataset.id = todo.id;
    
    todoItem.innerHTML = `
        <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" onclick="toggleTodo('${todo.id}')">
            ${todo.completed ? '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20 6L9 17l-5-5"/></svg>' : ''}
        </div>
        <span class="todo-text ${todo.completed ? 'completed' : ''}">${escapeHtml(todo.text)}</span>
        <button class="todo-delete" onclick="removeTodo('${todo.id}')">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
            </svg>
        </button>
    `;
    
    return todoItem;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Form Validation Functions
function validateContactForm() {
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();
    
    let isValid = true;
    
    // Clear previous errors
    clearError('name');
    clearError('email');
    clearError('message');
    
    // Validate name
    if (!name) {
        showError('name', 'Name is required');
        isValid = false;
    } else if (name.length < 2) {
        showError('name', 'Name must be at least 2 characters');
        isValid = false;
    }
    
    // Validate email
    if (!email) {
        showError('email', 'Email is required');
        isValid = false;
    } else if (!validateEmail(email)) {
        showError('email', 'Please enter a valid email address');
        isValid = false;
    }
    
    // Validate message
    if (!message) {
        showError('message', 'Message is required');
        isValid = false;
    } else if (message.length < 10) {
        showError('message', 'Message must be at least 10 characters');
        isValid = false;
    }
    
    return isValid;
}

// Todo Functions
function addTodo() {
    const todoInput = document.getElementById('newTodo');
    const todoText = todoInput.value.trim();
    const todoError = document.getElementById('todoError');
    
    // Clear previous error
    todoError.textContent = '';
    todoError.classList.remove('show');
    todoInput.classList.remove('error');
    
    if (!todoText) {
        todoError.textContent = 'Please enter a task';
        todoError.classList.add('show');
        todoInput.classList.add('error');
        return;
    }
    
    if (todoText.length > 100) {
        todoError.textContent = 'Task must be less than 100 characters';
        todoError.classList.add('show');
        todoInput.classList.add('error');
        return;
    }
    
    const todo = {
        id: Date.now().toString(),
        text: todoText,
        completed: false,
        createdAt: new Date()
    };
    
    todos.unshift(todo);
    todoInput.value = '';
    renderTodos();
    
    showToast('Task added!', 'Your new task has been added to the list.');
}

function removeTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    renderTodos();
    showToast('Task removed', 'The task has been deleted.');
}

function toggleTodo(id) {
    todos = todos.map(todo => 
        todo.id === id 
            ? { ...todo, completed: !todo.completed }
            : todo
    );
    renderTodos();
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Contact Form Events
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!validateContactForm()) {
            return;
        }
        
        // Show loading state
        submitBtn.disabled = true;
        submitText.textContent = 'Sending...';
        submitSpinner.classList.remove('hidden');
        
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            showToast(
                'Message sent successfully!', 
                'Thank you for your message. We\'ll get back to you soon.'
            );
            
            // Reset form
            contactForm.reset();
            
        } catch (error) {
            showToast(
                'Error sending message',
                'Please try again later.',
                'error'
            );
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            submitText.textContent = 'Send Message';
            submitSpinner.classList.add('hidden');
        }
    });
    
    // Real-time validation for form inputs
    ['name', 'email', 'message'].forEach(fieldId => {
        const field = document.getElementById(fieldId);
        field.addEventListener('input', function() {
            clearError(fieldId);
        });
    });
    
    // Todo Events
    addTodoBtn.addEventListener('click', addTodo);
    
    todoForm.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
    
    todoForm.addEventListener('input', function() {
        const todoError = document.getElementById('todoError');
        todoError.textContent = '';
        todoError.classList.remove('show');
        todoForm.classList.remove('error');
    });
    
    // Initialize empty todo list
    renderTodos();
});

// Global functions for onclick handlers
window.toggleTodo = toggleTodo;
window.removeTodo = removeTodo;