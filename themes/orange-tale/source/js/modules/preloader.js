// ============================================================
// 功能模块：加载动画（Loading 遮罩）
// 结构：遮罩标记在 layout/_partial/preloader.ejs（body 内首个元素）
//       首帧关键 CSS / 主题预置 / 闸门脚本在 layout/_partial/preloader-boot.ejs（head）
// 动效：Loading 文本浮现 / 进度条 / 帷幕上收 在样式层 style.styl
// 本模块只负责「何时揭幕」：真实加载完成 + 最短停留 + 最长兜底
// 契约：
//   - <html> 上的 .pl-gate 控制遮罩显隐与滚动锁；揭幕时加 .pl-ready 放行正文
//   - 揭幕后派发 'ab:layout'（可安全测量布局）与 'ab:reveal'（可开始播放入场动效）
// 配置：theme.features.preloader（详见主题 _config.yml）
// ============================================================

var DEFAULTS = { enable: true, duration: 2500, minDisplay: 900, maxWait: 3200, progress: true, skip: true };

// 把配置规范化为对象；兼容 true/false 的简写
function readConfig(raw) {
  if (raw === false || raw === null) return null;
  if (typeof raw !== 'object') return DEFAULTS;
  if (raw.enable === false) return null;
  var cfg = {};
  Object.keys(DEFAULTS).forEach(function (key) {
    cfg[key] = (raw[key] === undefined || raw[key] === null) ? DEFAULTS[key] : raw[key];
  });
  return cfg;
}

function now() {
  return (window.performance && window.performance.now) ? window.performance.now() : Date.now();
}

// 在 duration 内把进度条从 from 走到 to（不依赖真实网络进度，纯仪式感动画）
function runProgress(el, from, to, duration) {
  el.style.width = from + '%';
  var start = null;
  function step(timestamp) {
    if (start === null) start = timestamp;
    var t = duration > 0 ? Math.min((timestamp - start) / duration, 1) : 1;
    var eased = 1 - Math.pow(1 - t, 3); // easeOutCubic：起步快、收尾稳
    el.style.width = (from + (to - from) * eased) + '%';
    if (t < 1) window.requestAnimationFrame(step);
  }
  window.requestAnimationFrame(step);
}

// 把文本拆成逐字 <i>，并用 --i 给出序号；样式层靠这个序号做 animation-delay 形成波浪。
// 改文案只需改 preloader.ejs 里的文本内容，这里自动适配字数。
function waveChars(host) {
  var text = (host.textContent || '').replace(/^\s+|\s+$/g, '');
  if (!text) return;
  host.textContent = '';
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    var item = document.createElement('i');
    item.style.setProperty('--i', String(i));
    // 省略号单独标记：它自带字内留白，样式层会去掉叠加的字距
    if (ch === '\u2026' || ch === '\u22ef') item.className = 'dot';
    item.textContent = ch;
    host.appendChild(item);
  }
}

export default {
  name: 'preloader',
  init: function (ctx) {
    var cfg = readConfig(ctx && ctx.features ? ctx.features.preloader : undefined);
    if (!cfg) return;

    var root = document.documentElement;
    var overlay = document.getElementById('preloader');
    // 标记缺失（自定义模板等）时兜底放行，避免整站被闸门锁住
    if (!overlay) { root.classList.remove('pl-gate'); return; }

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var total = reduced ? 420 : Math.max(300, Number(cfg.duration) || 0);
    var minDisplay = reduced ? 180 : Math.max(0, Number(cfg.minDisplay) || 0);
    var maxWait = reduced ? 900 : Math.max(total, Number(cfg.maxWait) || 0);
    var startedAt = now();
    var exitTimer = null;
    var done = false;
    var revealed = false;

    // 进度条关键帧时长跟随配置（CSS 里只是静态兜底值）
    var bar = cfg.progress ? overlay.querySelector('.pl-bar-fill') : null;
    if (bar) {
      bar.style.animationDuration = total + 'ms';
    } else {
      var barWrap = overlay.querySelector('.pl-bar');
      if (barWrap && barWrap.parentNode) barWrap.parentNode.removeChild(barWrap);
    }

    // 中央文本逐字拆分（波浪动效依赖每个字符一个 <i>）
    // 模板已服务端拆好 <i> 时跳过重建：JS 再重建一次会瞬时重排文本，造成间距跳变
    var textEl = overlay.querySelector('.pl-text');
    if (textEl && !textEl.querySelector('i')) waveChars(textEl);

    // 遮罩内也跟随明暗主题（切换主题时遮罩颜色与文字同步变化）
    function syncTheme() {
      var theme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      overlay.setAttribute('data-theme', theme);
    }
    syncTheme();
    document.addEventListener('themechange', syncTheme);

    // 揭幕过渡结束后再通知依赖动效错峰启动
    // （否则首页打字机会在遮罩背后把整段标题打完，揭开时已看不到打字过程）
    function announceReveal() {
      if (revealed) return;
      revealed = true;
      try {
        window.dispatchEvent(new CustomEvent('ab:reveal'));
      } catch (e) {
        var ev = document.createEvent('Event');
        ev.initEvent('ab:reveal', true, true);
        window.dispatchEvent(ev);
      }
    }

    function onSkip(e) {
      if (e && e.type === 'keydown' && e.key !== 'Escape' && e.key !== 'Enter' && e.key !== ' ') return;
      exit();
    }

    // 通知「正文已可见，可以安全测量布局了」
    // 加载动画期间正文是 hidden 的，offsetHeight/getBoundingClientRect 会量到 0，
    // 瀑布流这类依赖真实高度的模块必须等这一刻再算一次
    function announceLayout() {
      var ev;
      try {
        ev = new CustomEvent('ab:layout');
      } catch (e) {
        ev = document.createEvent('Event');
        ev.initEvent('ab:layout', true, true);
      }
      window.dispatchEvent(ev);
    }

    function exit() {
      if (done) return;
      done = true;
      if (exitTimer) { window.clearTimeout(exitTimer); exitTimer = null; }
      window.removeEventListener('pointerdown', onSkip);
      window.removeEventListener('keydown', onSkip);
      document.removeEventListener('themechange', syncTheme);
      root.classList.add('pl-exit');
      // 遮罩开始上收的同时放行正文：加 .pl-ready 让各区块错峰归位
      // 注意：必须「新增」一个类来触发过渡。隐藏声明挂在 .pl-gate 上，
      // 单纯移除它不会产生样式差值，过渡根本不会启动（详见 style.styl 说明）
      window.setTimeout(function () {
        root.classList.add('pl-ready');
        root.classList.remove('pl-gate');
        announceLayout();
      }, 100);
      // 正文这时已经露出来了，打字机在这时开打才看得到过程
      window.setTimeout(announceReveal, 380);
      // 收尾：移除遮罩节点与过渡用的类，释放合成层
      window.setTimeout(function () {
        root.classList.remove('pl-exit', 'pl-ready');
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }, reduced ? 500 : 1400);
    }

    // 真实加载已完成：不再等满整段进度条，把剩余进度走完就揭幕
    function finish() {
      var from = 0;
      if (bar) {
        // 先接管 CSS 关键帧动画，取其当前进度作为起点，避免宽度跳变
        if (bar.getAnimations) {
          var running = bar.getAnimations();
          for (var i = 0; i < running.length; i++) {
            var anim = running[i];
            try {
              if (anim.effect && anim.effect.getComputedTiming) {
                from = anim.effect.getComputedTiming().progress || 0;
              }
            } catch (e) {}
            try { anim.cancel(); } catch (e) {}
          }
        }
        from = Math.min(96, Math.max(0, from * 100));
      }
      var remaining = Math.max(260, total * (1 - from / 100) * 0.5);
      var wait = Math.max(remaining, minDisplay - (now() - startedAt));
      if (bar) runProgress(bar, from, 100, wait);
      window.setTimeout(exit, wait + 60);
    }

    // 1) 进度条：从 0 走到 100%
    if (bar) runProgress(bar, 0, 100, total);

    // 调试用：URL 加 ?pl-debug 可让加载动画停在原地，方便慢慢看效果（正式访问无影响）
    var debugHold = /(^|[?&])pl-debug/.test(window.location.search);

    // 2) 兜底：超过 maxWait 无论如何揭幕，避免异常导致卡在加载页
    if (!debugHold) exitTimer = window.setTimeout(exit, maxWait);

    // 3) 真实时机：资源就绪后再收尾（窗口 load 若被外部资源拖住，由 maxWait 接管）
    if (debugHold) return;
    if (document.readyState === 'complete') {
      finish();
    } else {
      window.addEventListener('load', finish);
    }

    // 4) 允许点击 / 按键跳过（不想等的时候给条出路，仅首屏有效）
    if (cfg.skip) {
      window.addEventListener('pointerdown', onSkip);
      window.addEventListener('keydown', onSkip);
      window.setTimeout(function () {
        window.removeEventListener('pointerdown', onSkip);
        window.removeEventListener('keydown', onSkip);
      }, maxWait);
    }
  }
};
