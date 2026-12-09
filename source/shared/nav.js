(function () {
  var LABELS = ['内容配置', '睡眠监测记录', 'AB 测试配置', '手动返款'];
  var current = typeof window.__DSH_CURRENT__ === 'number'
    ? window.__DSH_CURRENT__
    : Number(document.currentScript && document.currentScript.dataset.current || 0);

  function build() {
    var activeIndex = current;
    if (window.__PROTO__ && window.__PROTO__.UI) {
      var page = window.__PROTO__.UI.active;
      if (page === 'orderManualRefund') activeIndex = 3;
      else if (current === 3) activeIndex = 0;
    }
    var wrap = document.createElement('div');
    wrap.id = 'dsh-fn-nav';
    var label = document.createElement('div');
    label.className = 'dsh-fn-label';
    label.textContent = '功能';
    wrap.appendChild(label);
    LABELS.forEach(function (text, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'dsh-fn-item' + (i === activeIndex ? ' active' : '');
      b.setAttribute('data-dsh-go', String(i));
      b.textContent = text;
      wrap.appendChild(b);
    });
    return wrap;
  }

  function mount() {
    var sb = document.querySelector('aside.sidebar') || document.querySelector('.sidebar');
    if (!sb || sb.querySelector('#dsh-fn-nav')) return;
    sb.insertBefore(build(), sb.firstChild);
    new MutationObserver(mount).observe(sb, { childList: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-dsh-go]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    var i = Number(b.getAttribute('data-dsh-go'));
    if (i !== current && window.parent !== window) window.parent.postMessage({ dshGo: i }, '*');
  }, true);
})();
