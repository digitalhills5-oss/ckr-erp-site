(function () {
  const search = document.getElementById('file-search');
  const type = document.getElementById('file-type');
  const typeButton = type.querySelector('.manager-select-button');
  const typeMenu = type.querySelector('.manager-select-menu');
  const typeLabel = type.querySelector('[data-select-label]');
  const typeOptions = Array.from(type.querySelectorAll('[role="option"]'));
  const chips = Array.from(document.querySelectorAll('.manager-chip'));
  const cards = Array.from(document.querySelectorAll('.file-card'));
  const grid = document.getElementById('file-grid');
  const viewButtons = Array.from(document.querySelectorAll('.manager-view-button'));
  const count = document.getElementById('file-count');
  const empty = document.getElementById('file-empty');
  const toast = document.getElementById('manager-toast');
  let category = 'all';
  let toastTimer;

  function update() {
    const query = search.value.trim().toLocaleLowerCase('ru');
    let visible = 0;
    cards.forEach(function (card) {
      const categories = card.dataset.category.split(' ');
      const matchesCategory = category === 'all' || categories.includes(category);
      const matchesType = type.dataset.value === 'all' || card.dataset.type === type.dataset.value;
      const matchesSearch = !query || (card.dataset.search + ' ' + card.textContent).toLocaleLowerCase('ru').includes(query);
      const show = matchesCategory && matchesType && matchesSearch;
      card.hidden = !show;
      if (show) visible += 1;
    });
    count.textContent = visible + ' ' + plural(visible, ['материал', 'материала', 'материалов']);
    empty.hidden = visible !== 0;
  }

  function plural(number, words) {
    const mod100 = number % 100;
    const mod10 = number % 10;
    if (mod100 > 10 && mod100 < 20) return words[2];
    if (mod10 > 1 && mod10 < 5) return words[1];
    if (mod10 === 1) return words[0];
    return words[2];
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('_show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('_show'); }, 2400);
  }

  function closeTypeSelect() {
    type.classList.remove('_open');
    typeButton.setAttribute('aria-expanded', 'false');
    typeMenu.hidden = true;
  }

  function openTypeSelect() {
    type.classList.add('_open');
    typeButton.setAttribute('aria-expanded', 'true');
    typeMenu.hidden = false;
    const selected = typeOptions.find(function (option) { return option.getAttribute('aria-selected') === 'true'; });
    (selected || typeOptions[0]).focus();
  }

  function setView(view) {
    const isList = view === 'list';
    grid.classList.toggle('_list', isList);
    viewButtons.forEach(function (button) {
      const active = button.dataset.view === view;
      button.classList.toggle('_active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    localStorage.setItem('ckr-files-view', view);
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (item) { item.classList.remove('_active'); });
      chip.classList.add('_active');
      category = chip.dataset.category;
      update();
    });
  });
  search.addEventListener('input', update);
  typeButton.addEventListener('click', function () {
    if (type.classList.contains('_open')) closeTypeSelect();
    else openTypeSelect();
  });
  typeOptions.forEach(function (option) {
    option.addEventListener('click', function () {
      typeOptions.forEach(function (item) { item.setAttribute('aria-selected', 'false'); });
      option.setAttribute('aria-selected', 'true');
      type.dataset.value = option.dataset.value;
      typeLabel.textContent = option.textContent;
      type.classList.toggle('_selected', option.dataset.value !== 'all');
      closeTypeSelect();
      typeButton.focus();
      update();
    });
  });
  document.addEventListener('click', function (event) {
    if (!type.contains(event.target)) closeTypeSelect();
  });
  type.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeTypeSelect();
      typeButton.focus();
    }
  });
  viewButtons.forEach(function (button) {
    button.addEventListener('click', function () { setView(button.dataset.view); });
  });
  document.querySelectorAll('.file-download').forEach(function (link) {
    link.addEventListener('click', function () { showToast('Скачивание файла началось'); });
  });
  const requestedView = new URLSearchParams(window.location.search).get('view');
  const initialView = requestedView === 'list' || requestedView === 'grid'
    ? requestedView
    : (localStorage.getItem('ckr-files-view') === 'list' ? 'list' : 'grid');
  setView(initialView);
  update();
})();
