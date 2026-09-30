// ============================================================
// 站内搜索模块
// 契约：export default { name: 'search', init(ctx) }
// 数据源：/search.json（由 themes/orange-tale/scripts/search.js 生成）
// 行为：防抖 250ms / 多词 AND 匹配 / 关键词高亮 / Enter 跳转首个 / Esc 关闭 / 点击外部关闭
// 开关：_config.yml features.search = false 时不加载
// ============================================================
export default {
  name: 'search',

  init(ctx) {
    var wrap = document.querySelector('[data-search]');
    if (!wrap) return;
    var input = wrap.querySelector('input[type="search"]');
    var panel = wrap.querySelector('.search-results');
    if (!input || !panel) return;

    var INDEX_URL = '/search.json';
    var index = null;
    var timer = null;

    // 索引载入后为每条预存小写检索串（_hay）。
    // 原先是在 query() 里每次按键都对全部文章重新拼串 + toLowerCase()，
    // 按本站正文体量属于纯浪费；这里改成只算一次。
    function buildIndex(data) {
      var list = Array.isArray(data) ? data : [];
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        it._hay = (String(it.title || '') + ' ' +
          (it.tags || []).join(' ') + ' ' +
          (it.categories || []).join(' ') + ' ' +
          String(it.content || '')).toLowerCase();
      }
      return list;
    }

    function loadIndex() {
      if (index) return Promise.resolve(index);
      return fetch(INDEX_URL)
        .then(function (r) { return r.json(); })
        .then(function (data) { index = buildIndex(data); return index; });
    }

    function query(q) {
      var tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
      if (!tokens.length) return [];
      return index.filter(function (item) {
        var hay = item._hay || '';
        for (var i = 0; i < tokens.length; i++) {
          if (hay.indexOf(tokens[i]) === -1) return false; // 多词 AND
        }
        return true;
      }).slice(0, 10);
    }

    function highlight(text, q) {
      var out = String(text == null ? '' : text);
      var tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
      tokens.forEach(function (t) {
        var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
        out = out.replace(re, '<mark>$1</mark>');
      });
      return out;
    }

    // 摘要优先在正文里定位关键词取上下文；找不到就用索引预存的 excerpt。
    // 注意 sub 可能为空 —— 必须兜底，否则会往页面里插入字面量 "undefined"。
    function excerpt(item, q) {
      var text = item.content || '';
      var t = (q.toLowerCase().split(/\s+/).filter(Boolean)[0] || '').trim();
      var idx = t ? text.toLowerCase().indexOf(t) : -1;
      var start = idx > 60 ? idx - 40 : 0;
      var sub = text.substr(start, 110) || '';
      if (!sub) sub = item.excerpt || '';
      var snippet = (start > 0 ? '…' : '') + sub + (text.length > start + sub.length ? '…' : '');
      return highlight(snippet, q);
    }

    function render(q) {
      var items = query(q);
      panel.innerHTML = '';
      if (!items.length) {
        var empty = document.createElement('div');
        empty.className = 'search-empty';
        empty.textContent = '没有找到相关文章';
        panel.appendChild(empty);
      } else {
        items.forEach(function (item) {
          var a = document.createElement('a');
          a.className = 'search-result-item';
          a.href = item.path;
          var meta = [item.date].concat(item.categories || []).filter(Boolean).join(' · ');
          a.innerHTML =
            '<div class="s-title">' + highlight(item.title, q) + '</div>' +
            (meta ? '<div class="s-meta">' + meta + '</div>' : '') +
            '<div class="s-excerpt">' + excerpt(item, q) + '</div>';
          panel.appendChild(a);
        });
      }
      panel.hidden = false;
    }

    function closePanel() { panel.hidden = true; }

    function run(q) {
      loadIndex().then(function () { render(q); }).catch(function (e) {
        closePanel();
        if (window.console) console.error('[AB] search index load failed:', e);
      });
    }

    input.addEventListener('input', function () {
      clearTimeout(timer);
      var q = input.value;
      if (!q.trim()) { closePanel(); return; }
      timer = setTimeout(function () { run(q); }, 250);
    });

    input.addEventListener('focus', function () {
      if (input.value.trim()) run(input.value);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closePanel(); input.blur(); }
      if (e.key === 'Enter') {
        var first = panel.querySelector('a.search-result-item');
        if (first) { e.preventDefault(); window.location.href = first.getAttribute('href'); }
      }
    });

    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) closePanel();
    });
  }
};
