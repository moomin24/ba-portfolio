(function () {
  'use strict';
  var key = 'minh-portfolio-theme';
  var root = document.documentElement;
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  var choice = null;
  function readChoice() {
    try {
      var value = localStorage.getItem(key);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (_) { return null; }
  }
  function apply(theme) {
    root.dataset.theme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#10221c' : '#16553f');
    document.querySelectorAll('[data-theme-choice]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme));
    });
  }
  function systemTheme() { return media.matches ? 'dark' : 'light'; }
  choice = readChoice();
  apply(choice || systemTheme());
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.theme-switch').forEach(function (group) {
      group.hidden = false;
      group.querySelectorAll('[data-theme-choice]').forEach(function (button) {
        button.addEventListener('click', function () {
          choice = button.dataset.themeChoice;
          try { localStorage.setItem(key, choice); } catch (_) {}
          apply(choice);
        });
      });
    });
    apply(choice || systemTheme());
  });
  media.addEventListener('change', function () {
    if (!choice) apply(systemTheme());
  });
  window.addEventListener('storage', function (event) {
    if (event.key === key || event.key === null) {
      choice = readChoice();
      apply(choice || systemTheme());
    }
  });
})();
