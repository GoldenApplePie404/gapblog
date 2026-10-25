// ============================================================
// 账单页模块（/bill/）：静态账本展示 + Chart.js 图表
// 数据：source/data/bills.json（构建时原样拷贝为 /data/bills.json，运行时 fetch）
// 数据约定：amount 负数 = 支出，正数 = 收入（与 bill2-2 账本一致）
// 产出：汇总卡 4 项 + 年度收支柱状图 + 累计净投入折线图 + 明细表
// 主题切换：监听 themechange 事件，destroy 后用当前 CSS 变量重建图表
// 依赖：本地 js/vendor/chart.min.js（与通用 chart 模块共用）
// ============================================================
import { loadScript } from './loader.js';

var charts = []; // { inst, build }，主题切换时重建

// ---------- 工具 ----------

// 读当前主题的图表用色（每次构建重读，深浅自适应）
function themeColors() {
  var dark = document.documentElement.getAttribute('data-theme') === 'dark';
  var style = getComputedStyle(document.documentElement);
  function v(name, fallback) {
    var val = style.getPropertyValue(name).trim();
    return val || fallback;
  }
  return {
    dark: dark,
    text: v('--text', dark ? '#e8dfd2' : '#241F19'),
    muted: v('--muted', dark ? '#9f9280' : '#8A8073'),
    primary: v('--primary', '#FF9700'),
    grid: dark ? 'rgba(232,223,210,0.15)' : 'rgba(36,31,25,0.10)',
    tooltipBg: dark ? 'rgba(29,24,17,0.95)' : 'rgba(36,31,25,0.9)',
    income: dark ? '#90d090' : '#2e9e63',
    expense: dark ? '#ff8080' : '#d9534f'
  };
}

function hexToRgba(hex, a) {
  var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) return hex;
  return 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + a + ')';
}

// 金额展示：绝对值最多保留 2 位小数并去掉多余的 0，收入带 +
function fmtAmount(n) {
  var v = Math.round(Math.abs(n) * 100) / 100;
  var s = v.toFixed(2);
  if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
  if (n > 0) return '+' + s;
  if (n < 0) return '-' + s;
  return '0';
}

// ---------- 渲染 ----------

function renderSummary(rows) {
  var income = 0, expense = 0;
  rows.forEach(function (r) {
    if (r.amount > 0) income += r.amount;
    else expense += -r.amount;
  });
  var net = income - expense;
  var map = {
    expense: fmtAmount(-expense),
    income: fmtAmount(income),
    net: fmtAmount(net),
    count: String(rows.length)
  };
  Object.keys(map).forEach(function (key) {
    var el = document.querySelector('[data-bill="' + key + '"]');
    if (el) el.textContent = map[key];
  });
}

function renderRows(rows) {
  var tbody = document.querySelector('[data-bill-rows]');
  if (!tbody) return;
  tbody.textContent = '';
  var sorted = rows.slice().sort(function (a, b) {
    return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
  });
  sorted.forEach(function (r) {
    var tr = document.createElement('tr');

    var tdDate = document.createElement('td');
    tdDate.className = 'bill-col-date';
    tdDate.textContent = r.date;

    var tdSource = document.createElement('td');
    tdSource.textContent = r.source;

    var tdType = document.createElement('td');
    var badge = document.createElement('span');
    badge.className = 'bill-badge ' + (r.amount > 0 ? 'income' : 'expense');
    badge.textContent = r.amount > 0 ? '收入' : '支出';
    tdType.appendChild(badge);

    var tdAmount = document.createElement('td');
    tdAmount.className = 'bill-col-amount ' + (r.amount > 0 ? 'bill-pos' : 'bill-neg');
    tdAmount.textContent = fmtAmount(r.amount);

    tr.appendChild(tdDate);
    tr.appendChild(tdSource);
    tr.appendChild(tdType);
    tr.appendChild(tdAmount);
    tbody.appendChild(tr);
  });
}

function renderError() {
  var tbody = document.querySelector('[data-bill-rows]');
  if (!tbody) return;
  tbody.textContent = '';
  var tr = document.createElement('tr');
  var td = document.createElement('td');
  td.colSpan = 4;
  td.className = 'bill-loading';
  td.textContent = '账单数据加载失败，请稍后刷新重试。';
  tr.appendChild(td);
  tbody.appendChild(tr);
}

// ---------- 图表 ----------

// 按年聚合：{ '2022': {income, expense}, ... }
function groupByYear(rows) {
  var map = {};
  rows.forEach(function (r) {
    var y = String(r.date).slice(0, 4);
    if (!map[y]) map[y] = { income: 0, expense: 0 };
    if (r.amount > 0) map[y].income += r.amount;
    else map[y].expense += -r.amount;
  });
  return map;
}

// 按月聚合并累计：[{ month: 'YYYY-MM', cum: n }, ...]（按时间升序）
function cumulativeNet(rows) {
  var map = {};
  rows.forEach(function (r) {
    var m = String(r.date).slice(0, 7);
    map[m] = (map[m] || 0) + r.amount;
  });
  var months = Object.keys(map).sort();
  var acc = 0;
  return months.map(function (m) {
    acc += map[m];
    return { month: m, cum: Math.round(acc * 100) / 100 };
  });
}

function baseOptions(theme, yTitle) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        labels: { color: theme.text, font: { family: 'LXGW WenKai, Noto Sans SC, sans-serif' } }
      },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        // tooltip 底色恒为深色，亮色模式下 --text 也是深色，必须改用浅色字，否则黑底黑字
        titleColor: theme.dark ? theme.text : '#fff',
        bodyColor: theme.dark ? theme.text : '#fff',
        borderColor: theme.grid,
        borderWidth: 1
      }
    },
    scales: {
      x: {
        ticks: { color: theme.muted, font: { family: 'LXGW WenKai, Noto Sans SC, sans-serif' } },
        grid: { color: theme.grid }
      },
      y: {
        title: { display: !!yTitle, text: yTitle || '', color: theme.muted },
        ticks: { color: theme.muted, font: { family: 'LXGW WenKai, Noto Sans SC, sans-serif' } },
        grid: { color: theme.grid }
      }
    }
  };
}

function buildYearChart(ChartCtor, rows) {
  var canvas = document.getElementById('billYearChart');
  if (!canvas) return null;
  var theme = themeColors();
  var byYear = groupByYear(rows);
  var years = Object.keys(byYear).sort();
  var inst = new ChartCtor(canvas.getContext('2d'), {
    type: 'bar',
    data: {
      labels: years,
      datasets: [
        {
          label: '收入',
          data: years.map(function (y) { return Math.round(byYear[y].income * 100) / 100; }),
          backgroundColor: hexToRgba(theme.income, 0.75),
          borderColor: theme.income,
          borderWidth: 1,
          borderRadius: 6
        },
        {
          label: '支出',
          data: years.map(function (y) { return Math.round(byYear[y].expense * 100) / 100; }),
          backgroundColor: hexToRgba(theme.expense, 0.75),
          borderColor: theme.expense,
          borderWidth: 1,
          borderRadius: 6
        }
      ]
    },
    options: baseOptions(theme, '')
  });
  return { inst: inst, build: function () { return buildYearChart(ChartCtor, rows); } };
}

function buildTrendChart(ChartCtor, rows) {
  var canvas = document.getElementById('billTrendChart');
  if (!canvas) return null;
  var theme = themeColors();
  var series = cumulativeNet(rows);
  var inst = new ChartCtor(canvas.getContext('2d'), {
    type: 'line',
    data: {
      labels: series.map(function (p) { return p.month; }),
      datasets: [{
        label: '累计净投入',
        data: series.map(function (p) { return p.cum; }),
        borderColor: theme.primary,
        backgroundColor: hexToRgba(theme.primary, 0.15),
        fill: true,
        tension: 0.3,
        pointRadius: 2,
        pointBackgroundColor: theme.primary
      }]
    },
    options: baseOptions(theme, '')
  });
  return { inst: inst, build: function () { return buildTrendChart(ChartCtor, rows); } };
}

// ---------- 模块入口 ----------

export default {
  name: 'bill',
  init: function () {
    var page = document.getElementById('billPage');
    if (!page) return; // 非账单页直接跳过

    var base = (window.__AB__ && window.__AB__.base) || '/';
    fetch(base + 'data/bills.json')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (rows) {
        if (!Array.isArray(rows)) throw new Error('bad data');
        var normalized = rows.map(function (r) {
          return { date: String(r.date), source: String(r.source), amount: Number(r.amount) || 0 };
        });
        renderSummary(normalized);
        renderRows(normalized);
        loadScript(base + 'js/vendor/chart.min.js', function (err) {
          if (err || !window.Chart) return;
          var ChartCtor = window.Chart;
          rebuild(ChartCtor, normalized);
          // 主题切换：destroy 全部实例后按当前主题色重建
          document.addEventListener('themechange', function () {
            rebuild(ChartCtor, normalized);
          });
        });
      })
      .catch(function (e) {
        if (window.console) console.error('[bill] 数据加载失败:', e);
        renderError();
      });
  }
};

function rebuild(ChartCtor, rows) {
  charts.forEach(function (c) { c.inst.destroy(); });
  charts = [];
  var y = buildYearChart(ChartCtor, rows);
  if (y) charts.push(y);
  var t = buildTrendChart(ChartCtor, rows);
  if (t) charts.push(t);
}
