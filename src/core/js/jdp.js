(function () {
  "use strict";
  // Mirrors getOverlayRoot()/getShellMetrics() in the main app script (separate
  // IIFE scope, so it needs its own copy): popups live inside .window-shell so
  // they're real descendants of it and scale correctly when fullscreen applies
  // its CSS transform to the shell.
  function jdpOverlayRoot() {
    return document.querySelector('.window-shell') || document.querySelector('.hero-visual') || document.body;
  }
  function jdpShellMetrics() {
    var shell = document.querySelector('.window-shell');
    var rect = shell ? shell.getBoundingClientRect() : null;
    var zoom = shell ? (parseFloat(getComputedStyle(shell).zoom) || 1) : 1;
    var scale = zoom !== 1 ? zoom : (rect && shell && shell.offsetWidth ? rect.width / shell.offsetWidth : 1);
    return { shell: shell, rect: rect, scale: scale || 1 };
  }
  const P = "۰۱۲۳۴۵۶۷۸۹";
  const toP = (n) => String(n).replace(/\d/g, (d) => P[d]);
  const MONTH_NAMES = [
    "فروردین",
    "اردیبهشت",
    "خرداد",
    "تیر",
    "مرداد",
    "شهریور",
    "مهر",
    "آبان",
    "آذر",
    "دی",
    "بهمن",
    "اسفند",
  ];
  const DAY_NAMES = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

  function isLeap(jy) {
    return ((((jy - 474) % 2820) + 474 + 38) * 682) % 2816 < 682;
  }
  function daysInMonth(jy, jm) {
    return jm <= 6 ? 31 : jm <= 11 ? 30 : isLeap(jy) ? 30 : 29;
  }

  function toJalali(gy, gm, gd) {
    var g_d = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    gy -= 1600;
    gm -= 1;
    gd -= 1;
    var gdn =
      365 * gy +
      Math.floor((gy + 3) / 4) -
      Math.floor((gy + 99) / 100) +
      Math.floor((gy + 399) / 400);
    for (var i = 0; i < gm; i++) gdn += g_d[i];
    if (gm > 1 && ((gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0)) gdn++;
    gdn += gd;
    var jdn = gdn - 79,
      jnp = Math.floor(jdn / 12053);
    jdn %= 12053;
    var jy = 979 + 33 * jnp + 4 * Math.floor(jdn / 1461);
    jdn %= 1461;
    if (jdn >= 366) {
      jy += Math.floor((jdn - 1) / 365);
      jdn = (jdn - 1) % 365;
    }
    var j_d = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];
    for (var i = 0; i < 11 && jdn >= j_d[i]; i++) jdn -= j_d[i];
    return [jy, i + 1, jdn + 1];
  }

  function dayOfWeek(jy, jm, jd) {
    var g_d = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    var jy2 = jy - 979,
      jm2 = jm - 1,
      jd2 = jd - 1;
    var jdn = 365 * jy2 + Math.floor(jy2 / 4) * (8 * 365 + 2);
    var months2 = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];
    for (var i = 0; i < jm2; i++) jdn += months2[i];
    jdn += jd2;
    var gdn = jdn + 79;

    return (gdn + 6) % 7; // 0=sat,1=sun,2=mon,3=tue,4=wed,5=thu,6=fri
  }

  var active = null;

  function format(jy, jm, jd) {
    return (
      toP(String(jy).padStart(4, "0")) +
      "/" +
      toP(String(jm).padStart(2, "0")) +
      "/" +
      toP(String(jd).padStart(2, "0"))
    );
  }

  function createPicker(input, opts) {
    var now = new Date(),
      today = toJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
    var state = { mode: "day", year: today[0], month: today[1], sel: null };

    var el = document.createElement("jdp-container");
    el.style.display = "none";
    el._jdpInput = input;
    jdpOverlayRoot().appendChild(el);

    function pos() {
      var r = input.getBoundingClientRect();
      var m = jdpShellMetrics();
      var shellLeft = m.rect ? m.rect.left : 0;
      var shellTop = m.rect ? m.rect.top : 0;
      var scale = m.scale;
      var er = el.getBoundingClientRect();
      var ew = er.width / scale, eh = er.height / scale;
      var sw = m.rect ? m.rect.width / scale : window.innerWidth;
      var sh = m.rect ? m.rect.height / scale : window.innerHeight;
      var top = (r.bottom - shellTop) / scale + 4,
        left = (r.right - shellLeft) / scale - ew;
      if (left < 4) left = 4;
      if (left + ew > sw - 4) left = sw - ew - 4;
      if (top + eh > sh - 4)
        top = (r.top - shellTop) / scale - eh - 4;
      el.style.top = top + "px";
      el.style.left = left + "px";
    }

    function render() {
      if (state.mode === "day") renderDay();
      else if (state.mode === "month") renderMonth();
      else renderYear();
      requestAnimationFrame(pos);
    }

    function renderDay() {
      var dow = dayOfWeek(state.year, state.month, 1);
      var dim = daysInMonth(state.year, state.month);
      var rows = "";
      for (var i = 0; i < dow; i++) rows += '<div class="jdp-day jdp-empty"></div>';
      for (var d = 1; d <= dim; d++) {
        var isToday = d === today[2] && state.month === today[1] && state.year === today[0];
        var isSel =
          state.sel &&
          d === state.sel[2] &&
          state.month === state.sel[1] &&
          state.year === state.sel[0];
        var isFri = (dow + d - 1) % 7 === 6;
        var cls =
          "jdp-day" +
          (isToday ? " jdp-today" : "") +
          (isSel ? " jdp-selected" : "") +
          (isFri ? " holly-day" : "");
        rows += '<div class="' + cls + '" data-d="' + d + '">' + toP(d) + "</div>";
      }
      el.innerHTML =
        '<div class="jdp-header">' +
        '<button class="jdp-btn" data-act="py">&#8249;</button>' +
        '<button class="jdp-btn" data-act="pm">&#8249;</button>' +
        '<span class="jdp-title" data-act="month">' +
        MONTH_NAMES[state.month - 1] +
        " " +
        toP(state.year) +
        "</span>" +
        '<button class="jdp-btn" data-act="nm">&#8250;</button>' +
        '<button class="jdp-btn" data-act="ny">&#8250;</button>' +
        "</div>" +
        '<div class="jdp-weekdays">' +
        DAY_NAMES.map((n) => '<div class="jdp-day-name">' + n + "</div>").join("") +
        "</div>" +
        '<div class="jdp-table">' +
        rows +
        "</div>" +
        '<div class="jdp-footer">' +
        '<button class="jdp-btn-today" data-act="today">امروز</button>' +
        '<button class="jdp-btn-empty" data-act="clear">پاک</button>' +
        '<button class="jdp-btn-close" data-act="close">بستن</button>' +
        "</div>";
    }

    function renderMonth() {
      var months = MONTH_NAMES.map(
        (m, i) =>
          '<div class="jdp-month' +
          (i + 1 === state.month ? " jdp-selected" : "") +
          '" data-m="' +
          (i + 1) +
          '">' +
          m +
          "</div>",
      ).join("");
      el.innerHTML =
        '<div class="jdp-header">' +
        '<button class="jdp-btn" data-act="py">&#8249;</button>' +
        '<span class="jdp-title" data-act="year">' +
        toP(state.year) +
        "</span>" +
        '<button class="jdp-btn" data-act="ny">&#8250;</button>' +
        "</div>" +
        '<div class="jdp-months">' +
        months +
        "</div>" +
        '<div class="jdp-footer"><button class="jdp-btn-close" data-act="close">بستن</button></div>';
    }

    function renderYear() {
      var base = Math.floor((state.year - 1) / 12) * 12 + 1,
        yrs = "";
      for (var y = base; y < base + 12; y++)
        yrs +=
          '<div class="jdp-year' +
          (y === state.year ? " jdp-selected" : "") +
          '" data-y="' +
          y +
          '">' +
          toP(y) +
          "</div>";
      el.innerHTML =
        '<div class="jdp-header">' +
        '<button class="jdp-btn" data-act="pyb">&#8249;</button>' +
        '<span class="jdp-title">' +
        toP(base) +
        " – " +
        toP(base + 11) +
        "</span>" +
        '<button class="jdp-btn" data-act="nyb">&#8250;</button>' +
        "</div>" +
        '<div class="jdp-years">' +
        yrs +
        "</div>" +
        '<div class="jdp-footer"><button class="jdp-btn-close" data-act="close">بستن</button></div>';
    }

    function open() {
      if (active && active !== picker) active.close();
      active = picker;
      jdpOverlayRoot().appendChild(el);
      el.style.display = "block";
      render();
    }
    function close() {
      el.style.display = "none";
      if (active === picker) active = null;
    }

    el.addEventListener("click", function (e) {
      e.stopPropagation();
      var t = e.target.closest("[data-act],[data-d],[data-m],[data-y]");
      if (!t) return;
      var act = t.dataset.act,
        d = t.dataset.d,
        m = t.dataset.m,
        y = t.dataset.y;
      if (d) {
        state.sel = [state.year, state.month, +d];
        input.value = format(state.year, state.month, +d);
        input.dispatchEvent(new Event("change", { bubbles: true }));
        if (opts.hideAfterChange !== false) close();
        else render();
      } else if (m) {
        state.month = +m;
        state.mode = "day";
        render();
      } else if (y) {
        state.year = +y;
        state.mode = "month";
        render();
      } else if (act === "pm") {
        state.month--;
        if (state.month < 1) {
          state.month = 12;
          state.year--;
        }
        render();
      } else if (act === "nm") {
        state.month++;
        if (state.month > 12) {
          state.month = 1;
          state.year++;
        }
        render();
      } else if (act === "py") {
        state.year--;
        render();
      } else if (act === "ny") {
        state.year++;
        render();
      } else if (act === "pyb") {
        state.year -= 12;
        render();
      } else if (act === "nyb") {
        state.year += 12;
        render();
      } else if (act === "month") {
        state.mode = state.mode === "month" ? "year" : "month";
        render();
      } else if (act === "year") {
        state.mode = "year";
        render();
      } else if (act === "today") {
        state.year = today[0];
        state.month = today[1];
        state.sel = today.slice();
        input.value = format(today[0], today[1], today[2]);
        input.dispatchEvent(new Event("change", { bubbles: true }));
        if (opts.hideAfterChange !== false) close();
        else render();
      } else if (act === "clear") {
        state.sel = null;
        input.value = "";
        input.dispatchEvent(new Event("change", { bubbles: true }));
        render();
      } else if (act === "close") close();
    });

    var picker = { open, close, el, input };
    return picker;
  }

  var pickers = new WeakMap();

  function attachPicker(input, opts) {
    if (pickers.has(input)) return;
    var p = createPicker(input, opts);
    pickers.set(input, p);
    input.addEventListener("click", function (e) {
      e.stopPropagation();
      p.open();
    });
    input.addEventListener("focus", function () {
      p.open();
    });
    input.readOnly = false;
  }

  document.addEventListener("click", function () {
    if (active) active.close();
  });

  var watchedSelectors = new Set();

  window.jalaliDatepicker = {
    startWatch: function (opts) {
      opts = opts || {};
      var sel = opts.selector || "input[data-jdp]";
      function watch() {
        document.querySelectorAll(sel).forEach((el) => {
          if (!pickers.has(el)) attachPicker(el, opts);
        });
        // Sweep orphaned pickers: their owning input was removed by a
        // re-render (e.g. switching form templates), but the jdp-container
        // itself was never torn down since it lives outside that subtree.
        document.querySelectorAll("jdp-container").forEach((el) => {
          if (el._jdpInput && !document.body.contains(el._jdpInput)) el.remove();
        });
      }
      watch();
      // Guard: only attach one observer per selector, ever. Without this,
      // every renderFormPaper()/openTaskDialog() call (i.e. every field
      // drag, template swap, or "add task" popover) stacked a brand-new
      // full-subtree MutationObserver that never got disconnected.
      if (watchedSelectors.has(sel)) return;
      watchedSelectors.add(sel);
      var obs = new MutationObserver(watch);
      obs.observe(document.body, { childList: true, subtree: true });
    },
  };
})();
