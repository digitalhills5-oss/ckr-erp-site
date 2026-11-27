/* ============================================================================
   Скрипты страниц «Обучение»:
     • education.html       — вкладки, плитки услуг, фильтры и таблица материалов
     • education-page.html  — якорная навигация и скачивание материалов

   ВАЖНО: вкладки (. _tabs) уже обрабатываются в js/app.min.js, поэтому здесь
   их НЕ дублируем — иначе обработчики сработают дважды.
   Выпадающие списки .dropdown тоже уже работают из js/vendors.min.js:
   здесь добавлена только логика «выбранный пункт скрывается» + фильтрация
   по data-value (в vendors.min.js текст подставляется, но data-value не пишется).
   ============================================================================ */

(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* 1. Всплывающее уведомление                                          */
  /* ------------------------------------------------------------------ */
  var toast = document.getElementById("study-toast");
  var toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("_show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("_show");
    }, 2400);
  }

  /* ------------------------------------------------------------------ */
  /* 2. Уведомление о начале скачивания                                  */
  /* ------------------------------------------------------------------ */
  document.addEventListener("click", function (event) {
    var link = event.target.closest ? event.target.closest('a[download]') : null;
    if (!link) return;
    var name = link.getAttribute("download") || "файла";
    showToast("Скачивание файла началось: " + name);
  });

  /* ================================================================== */
  /* ЧАСТЬ A. Страница раздела (education.html)                          */
  /* ================================================================== */
  var tableBody = document.getElementById("study-table-body");
  if (tableBody) {
    initSection();
  }

  function initSection() {
    var rows = [
      { title: "Редизайн сайтов", niche: "Туризм", service: "редизайн", kasev: "устаревший сайт, мало заявок, неудобный интерфейс", date: "06.10.2025", ver: "v 1.1 (25mb)" },
      { title: "Редизайн сайтов", niche: "Туризм", service: "рерайт и копирайтинг", kasev: "устаревший сайт, мало заявок, неудобный интерфейс", date: "06.10.2025", ver: "v 1.1 (25mb)" },
      { title: "Контекстная реклама", niche: "Туризм", service: "контекстная реклама", kasev: "мало заявок, неудобный интерфейс", date: "14.10.2025", ver: "v 1.2 (18mb)" },
      { title: "Рерайт и копирайтинг", niche: "Ритейл", service: "рерайт и копирайтинг", kasev: "неудобный интерфейс", date: "18.10.2025", ver: "v 1.0 (12mb)" },
      { title: "Создание лендингов", niche: "Строительство", service: "редизайн", kasev: "устаревший сайт, мало заявок", date: "21.10.2025", ver: "v 1.1 (25mb)" },
      { title: "Контекстная реклама", niche: "Медицина", service: "контекстная реклама", kasev: "мало заявок", date: "02.11.2025", ver: "v 2.0 (31mb)" }
    ];

    var search = document.getElementById("study-search");
    var emptyEl = document.getElementById("study-empty");
    var filters = { case: "", niche: "", service: "" };

    /* --- рендер тела таблицы (шапка уже в разметке) --- */
    function render() {
      var head = tableBody.querySelector("tr");
      tableBody.innerHTML = "";
      if (head) tableBody.appendChild(head);

      var visible = 0;

      rows.forEach(function (row) {
        if (filters.case && row.kasev.indexOf(filters.case) === -1) return;
        if (filters.niche && row.niche.toLowerCase() !== filters.niche) return;
        if (filters.service && row.service.toLowerCase() !== filters.service) return;

        if (search) {
          var q = search.value.trim().toLowerCase();
          if (q) {
            var hay = (row.title + " " + row.niche + " " + row.service + " " + row.kasev).toLowerCase();
            if (hay.indexOf(q) === -1) return;
          }
        }

        visible += 1;

        var tr = document.createElement("tr");
        tr.innerHTML =
          '<td><a class="study__row-link" href="education-page.html">' + row.title + "</a></td>" +
          "<td>" + row.niche + "</td>" +
          "<td>" + row.service + "</td>" +
          "<td>" + row.kasev + "</td>" +
          "<td>" + row.date + "</td>" +
          '<td><a class="study__download" href="downloads/presentation-context-ads.pdf" download="' +
          row.title + '">' + row.ver + "</a></td>";
        tableBody.appendChild(tr);
      });

      if (emptyEl) emptyEl.hidden = visible !== 0;
    }

    /* --- выпадающие списки фильтров ---
       .dropdown уже открывается/закрывается в vendors.min.js.
       Здесь только: запоминаем data-value и подставляем подпись.        */
    var dropdowns = document.querySelectorAll(".study__filters .dropdown");

    Array.prototype.forEach.call(dropdowns, function (dd) {
      var current = dd.querySelector(".dropdown__current");
      var label = current ? current.querySelector("span") : null;
      var items = dd.querySelectorAll(".dropdown__item");

      Array.prototype.forEach.call(items, function (item) {
        item.addEventListener("click", function () {
          var key = current ? current.getAttribute("data-filter") : null;
          var value = item.getAttribute("data-value") || "";

          if (key) filters[key] = value;

          if (label) {
            label.textContent = value ? item.textContent.trim() : defaultLabel(key);
          }
          if (current) current.classList.toggle("_empty", !value);

          render();
        });
      });
    });

    function defaultLabel(key) {
      if (key === "case") return "Касдев";
      if (key === "niche") return "Ниша";
      if (key === "service") return "Услуга";
      return "";
    }

    if (search) {
      search.addEventListener("input", render);
    }

    render();
  }

  /* ================================================================== */
  /* ЧАСТЬ B. Детальная страница материала (education-page.html)         */
  /* ================================================================== */

  /* --- 3. График: свернуть / развернуть --- */
  var chart = document.getElementById("study-chart");
  var chartToggle = document.getElementById("study-chart-toggle");

  if (chart && chartToggle) {
    chartToggle.addEventListener("click", function () {
      var collapsed = chart.classList.toggle("_collapsed");
      chartToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      chartToggle.firstChild.nodeValue = collapsed ? "Показать гр. " : "Скрыть гр. ";
    });
  }

  /* --- 4. Подсказка на графике: выставляется над графиком, поверх него --- */
  var plot = document.querySelector(".study-chart__plot");
  var tip = document.getElementById("study-chart-tip");

  if (plot && tip) {
    /* положение задаётся в CSS (.study-chart__tip): top/right внутри plot */
    tip.removeAttribute("style");
  }

  /* --- 5. Якорная навигация: активный пункт при прокрутке --- */
  var nav = document.getElementById("study-nav");
  if (nav) {
    var links = Array.prototype.slice.call(nav.querySelectorAll("a"));

    var sections = links
      .map(function (a) {
        var href = a.getAttribute("href");
        if (!href || href.charAt(0) !== "#") return null;
        var el = document.getElementById(href.slice(1));
        return el ? { link: a, el: el } : null;
      })
      .filter(Boolean);

    function markActive() {
      var offset = 90;
      var current = null;

      sections.forEach(function (s) {
        var rect = s.el.getBoundingClientRect();
        if (rect.top - offset <= 0) current = s;
      });

      links.forEach(function (a) {
        a.classList.remove("_active");
      });
      if (current) current.link.classList.add("_active");
    }

    if (sections.length) {
      window.addEventListener("scroll", markActive, { passive: true });
      markActive();
    }
  }
})();
