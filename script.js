// --- State Orchestration ---
class TodoApp {
  constructor() {
    this.todos = JSON.parse(localStorage.getItem('todos')) || [];
    this.currentFilter = 'all';

    // Cache DOM nodes
    this.form = document.getElementById('todo-form');
    this.input = document.getElementById('todo-input');
    this.listContainer = document.getElementById('todo-list');
    this.counter = document.getElementById('task-count');
    this.filterButtons = document.querySelectorAll('.filter-btn');

    this.init();
  }

  init() {
    this.form.addEventListener('submit', (e) => this.handleAddTodo(e));
    this.filterButtons.forEach(btn => {
      btn.addEventListener('click', (e) => this.handleFilterChange(e));
    });

    this.render();
  }

  saveToStorage() {
    localStorage.setItem('todos', JSON.stringify(this.todos));
  }

  handleAddTodo(e) {
    e.preventDefault();
    const text = this.input.value.trim();
    if (!text) return;

    const newTodo = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      text,
      completed: false
    };

    this.todos.push(newTodo);
    this.input.value = '';
    this.saveToStorage();
    this.render();
  }

  toggleTodo(id) {
    this.todos = this.todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    this.saveToStorage();
    this.render();
  }

  deleteTodo(id) {
    this.todos = this.todos.filter(todo => todo.id !== id);
    this.saveToStorage();
    this.render();
  }

  handleFilterChange(e) {
    this.filterButtons.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    this.currentFilter = e.target.getAttribute('data-filter');
    this.render();
  }

  getFilteredTodos() {
    switch (this.currentFilter) {
      case 'active':
        return this.todos.filter(t => !t.completed);
      case 'completed':
        return this.todos.filter(t => t.completed);
      default:
        return this.todos;
    }
  }

  updateCounter() {
    const activeCount = this.todos.filter(t => !t.completed).length;
    this.counter.textContent = `${activeCount} item${activeCount === 1 ? '' : 's'} left`;
  }

  render() {
    const filtered = this.getFilteredTodos();
    this.listContainer.innerHTML = '';

    if (filtered.length === 0) {
      this.listContainer.innerHTML = `
        <li class="todo-item" style="justify-content: center; color: var(--text-muted); font-size: 0.9rem;">
          No tasks found in this view.
        </li>
      `;
      this.updateCounter();
      return;
    }

    filtered.forEach(todo => {
      const li = document.createElement('li');
      li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
      
      li.innerHTML = `
        <div class="todo-item-left">
          <button class="checkbox-btn" aria-label="Toggle complete state">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </button>
          <span class="task-text"></span>
        </div>
        <button class="delete-btn" aria-label="Delete task">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </button>
      `;

      // Use textContent to fully neutralize any cross-site scripting (XSS) execution vectors
      li.querySelector('.task-text').textContent = todo.text;

      // Event Wireups
      li.querySelector('.checkbox-btn').addEventListener('click', () => this.toggleTodo(todo.id));
      li.querySelector('.delete-btn').addEventListener('click', () => this.deleteTodo(todo.id));

      this.listContainer.appendChild(li);
    });

    this.updateCounter();
  }
}

// Initial deployment execution on DOM compilation
document.addEventListener('DOMContentLoaded', () => new TodoApp());