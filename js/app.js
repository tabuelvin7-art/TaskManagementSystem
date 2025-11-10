// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const editTaskForm = document.getElementById('editTaskForm');
const editTaskModal = new bootstrap.Modal(document.getElementById('editTaskModal'));
const saveChangesBtn = document.getElementById('saveChangesBtn');
const searchInput = document.getElementById('searchInput');
const filterOptions = document.querySelectorAll('.filter-option');
const taskCount = document.getElementById('taskCount');

// Task class
class Task {
    constructor(id, title, description, priority, status, createdAt = new Date()) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.priority = priority;
        this.status = status;
        this.createdAt = createdAt;
    }
}

// Task Manager class
class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.filteredTasks = [];
        this.currentFilter = 'all';
        this.currentSearch = '';
        this.selectedPriorities = ['high', 'medium', 'low'];
        
        this.initEventListeners();
        this.renderTasks();
    }
    
    initEventListeners() {
        // Add new task
        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });
        
        // Search tasks
        searchInput.addEventListener('input', (e) => {
            this.currentSearch = e.target.value.toLowerCase();
            this.filterAndRenderTasks();
        });
        
        // Filter by status
        document.querySelectorAll('input[name="statusFilter"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.currentFilter = e.target.value;
                this.filterAndRenderTasks();
            });
        });
        
        // Filter by priority
        document.querySelectorAll('input[type="checkbox"].filter-option').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateSelectedPriorities();
                this.filterAndRenderTasks();
            });
        });
        
        // Save changes in edit modal
        saveChangesBtn.addEventListener('click', () => this.saveTaskChanges());
    }
    
    updateSelectedPriorities() {
        this.selectedPriorities = [];
        document.querySelectorAll('input[type="checkbox"].filter-option:checked').forEach(checkbox => {
            this.selectedPriorities.push(checkbox.value);
        });
    }
    
    addTask() {
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDescription').value.trim();
        const priority = document.getElementById('taskPriority').value;
        const status = document.getElementById('taskStatus').value;
        
        if (!title) return;
        
        const id = Date.now().toString();
        const task = new Task(id, title, description, priority, status);
        
        this.tasks.unshift(task);
        this.saveTasks();
        this.renderTasks();
        
        // Reset form
        taskForm.reset();
        document.getElementById('taskTitle').focus();
        
        // Show success message
        this.showAlert('Task added successfully!', 'success');
    }
    
    editTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (!task) return;
        
        // Set form values
        document.getElementById('editTaskId').value = task.id;
        document.getElementById('editTaskTitle').value = task.title;
        document.getElementById('editTaskDescription').value = task.description || '';
        document.getElementById('editTaskPriority').value = task.priority;
        document.getElementById('editTaskStatus').value = task.status;
        
        // Show modal
        editTaskModal.show();
    }
    
    saveTaskChanges() {
        const id = document.getElementById('editTaskId').value;
        const task = this.tasks.find(task => task.id === id);
        
        if (!task) return;
        
        // Update task properties
        task.title = document.getElementById('editTaskTitle').value.trim();
        task.description = document.getElementById('editTaskDescription').value.trim();
        task.priority = document.getElementById('editTaskPriority').value;
        task.status = document.getElementById('editTaskStatus').value;
        
        this.saveTasks();
        this.renderTasks();
        editTaskModal.hide();
        
        this.showAlert('Task updated successfully!', 'success');
    }
    
    deleteTask(id) {
        if (!confirm('Are you sure you want to delete this task?')) return;
        
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveTasks();
        this.renderTasks();
        
        this.showAlert('Task deleted successfully!', 'danger');
    }
    
    toggleTaskStatus(id) {
        const task = this.tasks.find(task => task.id === id);
        if (!task) return;
        
        task.status = task.status === 'completed' ? 'todo' : 'completed';
        this.saveTasks();
        this.renderTasks();
    }
    
    filterAndRenderTasks() {
        this.filteredTasks = this.tasks.filter(task => {
            // Filter by status
            const statusMatch = this.currentFilter === 'all' || task.status === this.currentFilter;
            
            // Filter by search term
            const searchMatch = task.title.toLowerCase().includes(this.currentSearch) || 
                              (task.description && task.description.toLowerCase().includes(this.currentSearch));
            
            // Filter by priority
            const priorityMatch = this.selectedPriorities.includes(task.priority);
            
            return statusMatch && searchMatch && priorityMatch;
        });
        
        this.renderTasks();
    }
    
    renderTasks() {
        if (this.filteredTasks.length === 0) {
            taskList.innerHTML = `
                <div class="text-center text-muted py-5 empty-state">
                    <i class="bi bi-clipboard-check fs-1"></i>
                    <p class="mt-3 mb-0">No tasks found. Try adjusting your filters or add a new task!</p>
                </div>
            `;
            taskCount.textContent = '0 tasks';
            return;
        }
        
        taskList.innerHTML = this.filteredTasks.map(task => this.createTaskElement(task)).join('');
        taskCount.textContent = `${this.filteredTasks.length} ${this.filteredTasks.length === 1 ? 'task' : 'tasks'}`;
        
        // Add event listeners to the action buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.editTask(btn.dataset.id);
            });
        });
        
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteTask(btn.dataset.id);
            });
        });
        
        document.querySelectorAll('.task-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.classList.contains('btn')) {
                    this.toggleTaskStatus(item.dataset.id);
                }
            });
        });
    }
    
    createTaskElement(task) {
        const priorityClass = {
            'high': 'high-priority',
            'medium': 'medium-priority',
            'low': 'low-priority'
        }[task.priority] || '';
        
        const statusText = {
            'todo': 'To Do',
            'in-progress': 'In Progress',
            'completed': 'Completed'
        }[task.status] || task.status;
        
        const statusClass = {
            'todo': 'status-todo',
            'in-progress': 'status-in-progress',
            'completed': 'status-completed'
        }[task.status] || '';
        
        const isCompleted = task.status === 'completed';
        
        return `
            <div class="task-item ${priorityClass} ${isCompleted ? 'completed' : ''}" data-id="${task.id}">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="task-title mb-1">${this.escapeHtml(task.title)}</h6>
                        ${task.description ? `<p class="task-description mb-2">${this.escapeHtml(task.description)}</p>` : ''}
                    </div>
                    <div class="dropdown">
                        <button class="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false" onclick="event.stopPropagation()">
                            <i class="bi bi-three-dots-vertical"></i>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end">
                            <li><a class="dropdown-item edit-btn" href="#" data-id="${task.id}"><i class="bi bi-pencil me-2"></i>Edit</a></li>
                            <li><a class="dropdown-item text-danger delete-btn" href="#" data-id="${task.id}"><i class="bi bi-trash me-2"></i>Delete</a></li>
                        </ul>
                    </div>
                </div>
                <div class="task-meta mt-2">
                    <div>
                        <span class="badge ${statusClass} me-2">${statusText}</span>
                        <span class="badge priority-${task.priority} me-2">${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority</span>
                    </div>
                    <small class="text-muted">${this.formatDate(task.createdAt)}</small>
                </div>
            </div>
        `;
    }
    
    escapeHtml(unsafe) {
        if (!unsafe) return '';
        return unsafe
            .toString()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }
    
    showAlert(message, type = 'info') {
        const alert = document.createElement('div');
        alert.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 end-0 m-3`;
        alert.role = 'alert';
        alert.style.zIndex = '1100';
        alert.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        `;
        
        document.body.appendChild(alert);
        
        // Auto-remove alert after 3 seconds
        setTimeout(() => {
            alert.classList.remove('show');
            setTimeout(() => alert.remove(), 150);
        }, 3000);
    }
    
    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }
    
    loadTasks() {
        const tasks = localStorage.getItem('tasks');
        return tasks ? JSON.parse(tasks) : [];
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    const taskManager = new TaskManager();
    
    // Make taskManager globally available for debugging
    window.taskManager = taskManager;
});
