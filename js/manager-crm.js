(function () {
  const CLIENT_KEY = 'ckr-crm-clients-v1';
  const TASK_KEY = 'ckr-crm-tasks-v1';
  const formatMoney = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
  const statusMap = {
    active: { label: 'Активная оплата', className: '_green' },
    negotiation: { label: 'Переговоры', className: '_blue' },
    paused: { label: 'Пауза', className: '_gray' }
  };
  const defaultClients = [
    { id: 1, company: 'Альфа Ритейл', contact: 'Мария Соколова', service: 'Сквозная аналитика', status: 'active', payment: 310000, rate: 10, nextPayment: '2026-11-25', earned: 279000 },
    { id: 2, company: 'ТехноГрад', contact: 'Олег Воронов', service: 'Автоматизация продаж', status: 'negotiation', payment: 185000, rate: 10, nextPayment: '2026-12-01', earned: 0 },
    { id: 3, company: 'ФармСоюз', contact: 'Анна Лебедева', service: 'CRM-маркетинг', status: 'active', payment: 203000, rate: 10, nextPayment: '2026-11-28', earned: 121800 },
    { id: 4, company: 'Академика', contact: 'Илья Морозов', service: 'Отдел продаж под ключ', status: 'active', payment: 120000, rate: 10, nextPayment: '2026-12-03', earned: 72000 },
    { id: 5, company: 'Вектор', contact: 'Елена Петрова', service: 'Performance-маркетинг', status: 'active', payment: 140000, rate: 10, nextPayment: '2026-11-30', earned: 98000 },
    { id: 6, company: 'Север Девелопмент', contact: 'Павел Орлов', service: 'Цифровая стратегия', status: 'paused', payment: 76000, rate: 10, nextPayment: '2026-12-08', earned: 45600 }
  ];
  const defaultTasks = [
    { id: 1, title: 'Согласовать финальную смету', client: 'ТехноГрад', date: '2026-11-18', done: false },
    { id: 2, title: 'Отправить отчёт за октябрь', client: 'Альфа Ритейл', date: '2026-11-19', done: false },
    { id: 3, title: 'Провести встречу с маркетингом', client: 'ФармСоюз', date: '2026-11-20', done: false },
    { id: 4, title: 'Проверить поступление оплаты', client: 'Академика', date: '2026-11-21', done: false }
  ];
  let clients = load(CLIENT_KEY, defaultClients);
  let tasks = load(TASK_KEY, defaultTasks);
  let toastTimer;

  function load(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? value : fallback.slice();
    } catch (error) {
      return fallback.slice();
    }
  }

  function save() {
    localStorage.setItem(CLIENT_KEY, JSON.stringify(clients));
    localStorage.setItem(TASK_KEY, JSON.stringify(tasks));
  }

  function rub(value) {
    return formatMoney.format(value) + ' ₽';
  }

  function formatDate(value) {
    if (!value) return '—';
    return new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value + 'T12:00:00'));
  }

  function initials(company) {
    return company.split(/\s+/).slice(0, 2).map(function (part) { return part.charAt(0); }).join('').toUpperCase();
  }

  function commission(client) {
    return Math.round(Number(client.payment) * Number(client.rate) / 100);
  }

  function showToast(message) {
    const toast = document.getElementById('manager-toast');
    toast.textContent = message;
    toast.classList.add('_show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('_show'); }, 2500);
  }

  function clientRow(client) {
    const status = statusMap[client.status] || statusMap.negotiation;
    return '<tr data-client-row data-status="' + client.status + '" data-search="' + escapeHtml((client.company + ' ' + client.contact + ' ' + client.service).toLowerCase()) + '">' +
      '<td><div class="client-cell"><span class="client-avatar">' + initials(client.company) + '</span><div><strong>' + escapeHtml(client.company) + '</strong><small>' + escapeHtml(client.contact) + '</small></div></div></td>' +
      '<td>' + escapeHtml(client.service) + '</td>' +
      '<td><span class="status-pill ' + status.className + '">' + status.label + '</span></td>' +
      '<td>' + rub(client.payment) + '</td>' +
      '<td><span class="money-positive">' + rub(commission(client)) + '/мес.</span></td>' +
      '<td>' + formatDate(client.nextPayment) + '</td></tr>';
  }

  function commissionRow(client) {
    return '<tr><td><div class="client-cell"><span class="client-avatar">' + initials(client.company) + '</span><div><strong>' + escapeHtml(client.company) + '</strong><small>' + escapeHtml(client.service) + '</small></div></div></td>' +
      '<td>' + rub(client.payment) + '/мес.</td><td>' + client.rate + '%</td><td><span class="money-positive">' + rub(commission(client)) + '</span></td><td>' + formatDate(client.nextPayment) + '</td><td>' + rub(client.earned || 0) + '</td></tr>';
  }

  function taskItem(task) {
    return '<li class="task-item' + (task.done ? ' _done' : '') + '" data-task-id="' + task.id + '"><input class="task-check" type="checkbox" aria-label="Выполнить задачу" ' + (task.done ? 'checked' : '') + '><div><strong>' + escapeHtml(task.title) + '</strong><small>' + escapeHtml(task.client) + '</small></div><span class="task-date">' + formatDate(task.date) + '</span></li>';
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, function (char) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' })[char]; });
  }

  function render() {
    document.getElementById('client-table-body').innerHTML = clients.map(clientRow).join('');
    const activeClients = clients.filter(function (client) { return client.status === 'active'; });
    document.getElementById('commission-table-body').innerHTML = activeClients.map(commissionRow).join('');
    document.getElementById('active-payments-count').textContent = activeClients.length + ' активных';
    const openTasks = tasks.filter(function (task) { return !task.done; });
    document.getElementById('client-task-list').innerHTML = openTasks.slice(0, 4).map(taskItem).join('') || '<li class="manager-empty">Все задачи выполнены</li>';
    document.getElementById('all-task-list').innerHTML = tasks.map(taskItem).join('') || '<li class="manager-empty">Задач пока нет</li>';
    document.getElementById('task-tab-count').textContent = openTasks.length;

    const monthlyCommission = activeClients.reduce(function (sum, client) { return sum + commission(client); }, 0);
    const displayedClientCount = 12 + clients.length;
    ['sidebar-commission', 'header-commission', 'stat-commission'].forEach(function (id) { document.getElementById(id).textContent = rub(monthlyCommission); });
    ['sidebar-clients', 'header-clients'].forEach(function (id) { document.getElementById(id).textContent = displayedClientCount + ' клиентов'; });
    document.getElementById('stat-clients').textContent = displayedClientCount;
    document.getElementById('stat-forecast').textContent = rub(monthlyCommission * 12);
    document.getElementById('forecast-total').textContent = rub(monthlyCommission * 12);

    const taskClient = document.getElementById('task-client');
    const selected = taskClient.value;
    taskClient.innerHTML = clients.map(function (client) { return '<option value="' + escapeHtml(client.company) + '">' + escapeHtml(client.company) + '</option>'; }).join('');
    if (selected) taskClient.value = selected;
    bindTaskChecks();
    filterClients();
  }

  function bindTaskChecks() {
    document.querySelectorAll('.task-check').forEach(function (checkbox) {
      checkbox.addEventListener('change', function () {
        const id = Number(checkbox.closest('[data-task-id]').dataset.taskId);
        const task = tasks.find(function (item) { return item.id === id; });
        if (task) task.done = checkbox.checked;
        save();
        render();
      });
    });
  }

  function filterClients() {
    const search = document.getElementById('client-search').value.trim().toLowerCase();
    const status = document.getElementById('client-status').value;
    document.querySelectorAll('[data-client-row]').forEach(function (row) {
      row.hidden = !((!search || row.dataset.search.includes(search)) && (status === 'all' || row.dataset.status === status));
    });
  }

  document.querySelectorAll('.manager-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.manager-tab').forEach(function (item) { item.classList.remove('_active'); item.setAttribute('aria-selected', 'false'); });
      document.querySelectorAll('.manager-tab-panel').forEach(function (panel) { panel.hidden = true; });
      tab.classList.add('_active');
      tab.setAttribute('aria-selected', 'true');
      document.querySelector('[data-panel="' + tab.dataset.tab + '"]').hidden = false;
    });
  });

  document.querySelectorAll('[data-open-dialog]').forEach(function (button) {
    button.addEventListener('click', function () { document.getElementById(button.dataset.openDialog).showModal(); });
  });
  document.querySelectorAll('[data-close-dialog]').forEach(function (button) {
    button.addEventListener('click', function () { button.closest('dialog').close(); });
  });
  document.querySelectorAll('dialog').forEach(function (dialog) {
    dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
  });

  document.getElementById('client-form').addEventListener('submit', function (event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    clients.unshift({
      id: Date.now(),
      company: data.get('company').trim(),
      contact: data.get('contact').trim(),
      service: data.get('service').trim(),
      payment: Number(data.get('payment')),
      rate: Number(data.get('rate')),
      status: data.get('status'),
      nextPayment: data.get('nextPayment'),
      earned: 0
    });
    save();
    render();
    event.currentTarget.reset();
    document.getElementById('client-rate').value = '10';
    document.getElementById('client-dialog').close();
    showToast('Клиент добавлен в CRM');
  });

  document.getElementById('task-form').addEventListener('submit', function (event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    tasks.unshift({ id: Date.now(), title: data.get('title').trim(), client: data.get('client'), date: data.get('date'), done: false });
    save();
    render();
    event.currentTarget.reset();
    document.getElementById('task-dialog').close();
    showToast('Задача создана');
  });

  document.getElementById('client-search').addEventListener('input', filterClients);
  document.getElementById('client-status').addEventListener('change', filterClients);
  render();

  const requestedTab = new URLSearchParams(window.location.search).get('tab');
  const requestedTabButton = document.querySelector('.manager-tab[data-tab="' + requestedTab + '"]');
  if (requestedTabButton) requestedTabButton.click();
})();
