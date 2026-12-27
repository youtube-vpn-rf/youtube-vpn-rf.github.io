(function () {
  'use strict';

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-tg-resolve]') : null;
    if (!btn) return;
    var tgUri = btn.getAttribute('data-tg-resolve') || '';
    var fbUrl = btn.getAttribute('data-tg-fallback') || btn.getAttribute('href') || '';
    if (!tgUri) return;
    ev.preventDefault();
    var left = false;
    function onHide() { left = true; cleanup(); }
    function cleanup() {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('blur', onHide);
    }
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onHide);
    window.addEventListener('blur', onHide);
    try { window.location.href = tgUri; } catch (e) {}
    window.setTimeout(function () {
      cleanup();
      if (!left && fbUrl) {
        window.open(fbUrl, '_blank', 'noopener,noreferrer');
      }
    }, 1200);
  });

  var ADVICE = {
    youtube: {
      proto: 'VLESS Reality (TCP + TLS 1.3)',
      node: 'Хельсинки или Стокгольм (пинг 35-48 мс)',
      tip: 'Для стабильного видео 1080p/4K отключите дублирующие расширения прокси и включите защищенный DNS поверх HTTPS.'
    },
    telegram: {
      proto: 'VLESS Reality или MTProto для чатов',
      node: 'Хельсинки или Франкфурт (пинг 38-52 мс)',
      tip: 'Для голосовых звонков держите системный профиль и снимите жесткое ограничение фона в настройках батареи.'
    },
    discord: {
      proto: 'VLESS Reality (системный маршрут)',
      node: 'Франкфурт или Варшава (пинг 40-55 мс)',
      tip: 'Сверьте системное время, очистите кэш приложения и проверьте пересылку голосовых пакетов.'
    },
    instagram: {
      proto: 'VLESS Reality (TCP 443)',
      node: 'Стокгольм или Амстердам (пинг 42-56 мс)',
      tip: 'После переключения с Wi-Fi на LTE переподключите сессию и перезапустите приложение из памяти.'
    },
    games: {
      proto: 'VLESS Reality + резерв WireGuard (UDP)',
      node: 'Ближайший европейский узел (пинг 32-46 мс)',
      tip: 'Зафиксируйте MTU 1400-1420, отключите фоновые загрузки и используйте Wi-Fi 5 ГГц или кабель.'
    }
  };
  var NET_NOTE = {
    wifi: 'В домашнем Wi-Fi проверьте DNS на роутере и временно отключите IPv6 при потере пакетов.',
    lte: 'В мобильной сети LTE/5G держите активным TCP-стек VLESS Reality и включите автопереподключение.',
    pub: 'В публичной сети Wi-Fi используйте полный системный туннель с шифрованием TLS 1.3.'
  };
  var DEV_NOTE = {
    mobile: 'На смартфоне добавьте клиент в исключения энергосбережения.',
    desktop: 'На ПК проверьте, что активен ровно один виртуальный сетевой адаптер.',
    router: 'На роутере добавьте локальные банки и госсервисы в список прямого доступа.'
  };
  var boxes = document.querySelectorAll('[data-top-checker]');
  for (var i = 0; i < boxes.length; i++) {
    (function (box) {
      var btn = box.querySelector('[data-chk-run]');
      var out = box.querySelector('[data-chk-out]');
      var s1 = box.querySelector('[data-chk-svc]');
      var s2 = box.querySelector('[data-chk-net]');
      var s3 = box.querySelector('[data-chk-dev]');
      if (!btn || !out) return;
      btn.addEventListener('click', function () {
        var a = ADVICE[s1 ? s1.value : 'youtube'] || ADVICE.youtube;
        out.innerHTML =
          '<div><strong>Протокол:</strong> ' + a.proto + '</div>' +
          '<div><strong>Узел:</strong> ' + a.node + '</div>' +
          '<div><strong>Рекомендация:</strong> ' + a.tip + ' ' + (NET_NOTE[s2 ? s2.value : 'wifi'] || '') + ' ' + (DEV_NOTE[s3 ? s3.value : 'mobile'] || '') + '</div>';
        out.classList.add('is-open');
      });
    })(boxes[i]);
  }

  var items = Array.prototype.slice.call(document.querySelectorAll('[data-item-card]'));
  if (items.length) {
    var catBtns = Array.prototype.slice.call(document.querySelectorAll('[data-cat-filter]'));
    var searchInp = document.querySelector('[data-catalog-search]');
    var counterEl = document.querySelector('[data-catalog-count]');
    var groups = Array.prototype.slice.call(document.querySelectorAll('[data-group-sec]'));
    var activeCat = 'all';

    try {
      var qp = new URLSearchParams(window.location.search);
      var initCat = qp.get('cat');
      if (initCat) activeCat = initCat;
    } catch (e) {}

    function applyFilter(updateUrl) {
      var q = searchInp ? String(searchInp.value || '').trim().toLowerCase() : '';
      var vis = 0;
      for (var c = 0; c < items.length; c++) {
        var el = items[c];
        var ck = el.getAttribute('data-cat') || '';
        var ttl = (el.getAttribute('data-title') || '').toLowerCase();
        var show = (activeCat === 'all' || ck === activeCat) && (!q || ttl.indexOf(q) !== -1);
        el.hidden = !show;
        if (show) vis++;
      }
      for (var g = 0; g < groups.length; g++) {
        var gItems = groups[g].querySelectorAll('[data-item-card]');
        var anyVis = false;
        for (var gi = 0; gi < gItems.length; gi++) {
          if (!gItems[gi].hidden) { anyVis = true; break; }
        }
        groups[g].hidden = !anyVis;
      }
      for (var b = 0; b < catBtns.length; b++) {
        var on = (catBtns[b].getAttribute('data-cat-filter') || '') === activeCat;
        catBtns[b].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      if (counterEl) {
        counterEl.textContent = 'Показано: ' + vis + ' из ' + items.length;
      }
      if (updateUrl && window.history && window.history.replaceState) {
        try {
          var url = new URL(window.location.href);
          if (activeCat === 'all') url.searchParams.delete('cat');
          else url.searchParams.set('cat', activeCat);
          window.history.replaceState(null, '', url.pathname + url.search + url.hash);
        } catch (e) {}
      }
    }

    for (var k = 0; k < catBtns.length; k++) {
      catBtns[k].addEventListener('click', function () {
        activeCat = this.getAttribute('data-cat-filter') || 'all';
        applyFilter(true);
      });
    }
    if (searchInp) {
      searchInp.addEventListener('input', function () { applyFilter(false); });
    }
    applyFilter(false);
  }
})();
