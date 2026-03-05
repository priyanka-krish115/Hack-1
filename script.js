// ─── State ─────────────────────────────────────────────
let tasks = [];
let currentFilter = 'all';

// ─── DOM References ─────────────────────────────────────
const taskInput     = document.getElementById('taskInput');
const prioritySelect= document.getElementById('prioritySelect');
const addBtn        = document.getElementById('addBtn');
const taskList      = document.getElementById('taskList');
const emptyState    = document.getElementById('emptyState');
const totalCount    = document.getElementById('totalCount');
const doneCount     = document.getElementById('doneCount');
const leftCount     = document.getElementById('leftCount');
const progressFill  = document.getElementById('progressFill');
const progressPct   = document.getElementById('progressPct');
const clearDoneBtn  = document.getElementById('clearDone');
const filterBtns    = document.querySelectorAll('.filter-btn');
const clockEl       = document.getElementById('clock');
const greetingEl    = document.getElementById('greeting');
const dayNameEl     = document.getElementById('dayName');
const dateDisplayEl = document.getElementById('dateDisplay');

// ─── LocalStorage ───────────────────────────────────────
function saveTasks() {
  localStorage.setItem('focus_tasks', JSON.stringify(tasks));
}

function loadTasks() {
  const stored = localStorage.getItem('focus_tasks');
  tasks = stored ? JSON.parse(stored) : [];
}

// ─── Add Task ────────────────────────────────────────────
function addTask() {
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    taskInput.style.borderColor = 'var(--high)';
    setTimeout(() => taskInput.style.borderColor = '', 600);
    return;
  }

  const task = {
    id:       Date.now(),
    text:     text,
    priority: prioritySelect.value,
    done:     false,
    created:  new Date().toISOString()
  };

  tasks.unshift(task);
  saveTasks();
  renderTasks();

  taskInput.value = '';
  taskInput.focus();
}

// ─── Toggle Done ─────────────────────────────────────────
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.done = !task.done;
    saveTasks();
    renderTasks();
  }
}

// ─── Delete Task ─────────────────────────────────────────
function deleteTask(id) {
  const item = document.querySelector(`[data-id="${id}"]`);
  if (item) {
    item.style.opacity = '0';
    item.style.transform = 'translateX(20px)';
    item.style.transition = 'all 0.25s ease';
    setTimeout(() => {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks();
      renderTasks();
    }, 250);
  }
}

// ─── Clear Completed ─────────────────────────────────────
function clearCompleted() {
  tasks = tasks.filter(t => !t.done);
  saveTasks();
  renderTasks();
}

// ─── Render ───────────────────────────────────────────────
function renderTasks() {
  let filtered = tasks;

  if (currentFilter === 'active') filtered = tasks.filter(t => !t.done);
  if (currentFilter === 'done')   filtered = tasks.filter(t => t.done);

  taskList.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.classList.add('visible');
  } else {
    emptyState.classList.remove('visible');
    filtered.forEach(task => {
      const li = document.createElement('li');
      li.className = `task-item${task.done ? ' done' : ''}`;
      li.dataset.id = task.id;
      li.dataset.priority = task.priority;

      li.innerHTML = `
        <button class="task-check" onclick="toggleTask(${task.id})" title="Toggle complete"></button>
        <span class="task-text">${escapeHTML(task.text)}</span>
        <span class="task-badge ${task.priority}">${task.priority}</span>
        <button class="task-del" onclick="deleteTask(${task.id})" title="Delete">×</button>
      `;

      taskList.appendChild(li);
    });
  }

  updateStats();
}

// ─── Stats ────────────────────────────────────────────────
function updateStats() {
  const total = tasks.length;
  const done  = tasks.filter(t => t.done).length;
  const left  = total - done;
  const pct   = total === 0 ? 0 : Math.round((done / total) * 100);

  totalCount.textContent = total;
  doneCount.textContent  = done;
  leftCount.textContent  = left;
  progressFill.style.width = pct + '%';
  progressPct.textContent  = pct + '%';
}

// ─── Filter ───────────────────────────────────────────────
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// ─── Clock & Date ─────────────────────────────────────────
function updateClock() {
  const now  = new Date();
  const h    = String(now.getHours()).padStart(2, '0');
  const m    = String(now.getMinutes()).padStart(2, '0');
  clockEl.textContent = `${h}:${m}`;

  const hour = now.getHours();
  if      (hour < 12) greetingEl.textContent = 'Good morning';
  else if (hour < 17) greetingEl.textContent = 'Good afternoon';
  else                greetingEl.textContent = 'Good evening';
}

function updateDate() {
  const now  = new Date();
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  dayNameEl.textContent   = days[now.getDay()];
  dateDisplayEl.textContent = `${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
}

// ─── Helpers ──────────────────────────────────────────────
function escapeHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── Event Listeners ──────────────────────────────────────
addBtn.addEventListener('click', addTask);
clearDoneBtn.addEventListener('click', clearCompleted);

taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

// ─── Init ─────────────────────────────────────────────────
loadTasks();
renderTasks();
updateClock();
updateDate();
setInterval(updateClock, 1000);
