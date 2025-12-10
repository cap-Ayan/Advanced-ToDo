document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('todo-input');
  const addBtn = document.getElementById('add-todo-btn');
  const boxNew = document.getElementById('tasks-new');
  const boxIn = document.getElementById('tasks-in');
  const boxDone = document.getElementById('tasks-completed');
  const secNew = document.getElementById('section-new');
  const secIn = document.getElementById('section-in');
  const secDone = document.getElementById('section-completed');

  const key = 'todo-state';
  let state = load();

  function load() {
    const raw = localStorage.getItem(key);
    if (!raw) return { new: [], inProgress: [], completed: [] };
    try {
      const s = JSON.parse(raw);
      return {
        new: Array.isArray(s.new) ? s.new : [],
        inProgress: Array.isArray(s.inProgress) ? s.inProgress : [],
        completed: Array.isArray(s.completed) ? s.completed : [],
      };
    } catch (_) {
      return { new: [], inProgress: [], completed: [] };
    }
  }

  function save() {
    localStorage.setItem(key, JSON.stringify(state));
  }

  function addTask(text) {
    state.new.push({ id: Date.now(), text });
    save();
    render();
  }

  function deleteTask(section, id) {
    state[section] = state[section].filter((t) => String(t.id) !== String(id));
    save();
    render();
  }

  function moveTask(source, target, id) {
    if (source === target) return;
    const i = state[source].findIndex((t) => String(t.id) === String(id));
    if (i === -1) return;
    const [task] = state[source].splice(i, 1);
    state[target].push(task);
    save();
    render();
  }

  function makeTask(task, section) {
    const el = document.createElement('div');
    el.className = 'task';
    el.draggable = true;
    el.dataset.id = String(task.id);
    el.dataset.section = section;
    const text = document.createElement('span');
    text.textContent = task.text;
    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.textContent = 'Delete';
    del.addEventListener('click', () => deleteTask(section, task.id));
    el.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', JSON.stringify({ id: task.id, source: section }));
      e.dataTransfer.effectAllowed = 'move';
    });
    el.appendChild(text);
    el.appendChild(del);
    return el;
  }

  function render() {
    boxNew.innerHTML = '';
    boxIn.innerHTML = '';
    boxDone.innerHTML = '';
    state.new.forEach((t) => boxNew.appendChild(makeTask(t, 'new')));
    state.inProgress.forEach((t) => boxIn.appendChild(makeTask(t, 'inProgress')));
    state.completed.forEach((t) => boxDone.appendChild(makeTask(t, 'completed')));
  }

  function attachDnD(sectionName, el) {
    el.addEventListener('dragover', (e) => {
      e.preventDefault();
      el.classList.add('drag-over');
    });
    el.addEventListener('dragleave', () => {
      el.classList.remove('drag-over');
    });
    el.addEventListener('drop', (e) => {
      e.preventDefault();
      el.classList.remove('drag-over');
      const data = e.dataTransfer.getData('text/plain');
      if (!data) return;
      const { id, source } = JSON.parse(data);
      moveTask(source, sectionName, id);
    });
  }

  attachDnD('new', secNew);
  attachDnD('inProgress', secIn);
  attachDnD('completed', secDone);

  addBtn.addEventListener('click', () => {
    const val = input.value.trim();
    if (!val) return;
    addTask(val);
    input.value = '';
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addBtn.click();
  });

  render();
});
