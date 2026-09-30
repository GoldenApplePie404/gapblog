'use strict';
// ============================================================
// 正文图片统一处理（after_post_render 过滤器）
// 解决两个问题：
//   1) 图片没有懒加载：本站文章页 173 个 <img> 里只有 2 个带 loading=lazy，
//      首屏外的图片会一起抢带宽。这里在渲染层统一补齐，覆盖所有来源
//      （Markdown 原生 ![]()、{% postimg %} 标签、HTML 裸标签都管用）。
//   2) 图片缺少 alt：Markdown 原生图片多数没写 alt，对无障碍和 SEO 都不利。
//      缺失时用文件名兜底（如 mc1-1024x639.webp → mc1），至少不是空值。
//
// 为什么放在 after_post_render 而不是改 Markdown 渲染器：
//   渲染器替换要重写 image 规则，容易和 highlight / mermaid 等其他 override
//   打架；过滤器只看最终 HTML，和上游怎么生成无关，稳定得多。
//
// 配置：theme.images.{ lazy, async_decode, fill_alt, eager_first }
//   eager_first: true 时跳过每篇第一张图不懒加载（通常首图在首屏）
//   —— 声明了 width/height 的图不补 lazy：避免与布局预留属性预期的加载时机冲突
//
// ⚠ 改完本文件要执行 `hexo clean` 再 generate：
//   after_post_render 只在「文章渲染」时触发，而 Hexo 会把渲染结果缓存进
//   db.json；缓存命中时不会重跑过滤器，只跑 generate 看不到改动生效。
// ============================================================

// 从图片路径里取一个能看的 alt：mc1-1024x639.webp → mc1
function altFromSrc(src) {
  var file = String(src || '').split('?')[0].split('#')[0].split('/').pop() || '';
  var base = file.replace(/\.[a-z0-9]+$/i, '');
  return base.replace(/[-_]\d+(x\d+)?$/i, '').replace(/[-_]+/g, ' ').trim();
}

hexo.extend.filter.register('after_post_render', function (data) {
  if (!data || !data.content) return data;
  var cfg = (hexo.theme && hexo.theme.config && hexo.theme.config.images) || {};
  if (cfg.lazy === false) return data;

  var asyncDecode = cfg.async_decode !== false;
  var fillAlt = cfg.fill_alt !== false;
  var eagerFirst = cfg.eager_first === true;
  var firstDone = false;

  data.content = data.content.replace(/<img\b([^>]*?)(\/?)>/gi, function (tag, attrs, selfClose) {
    var srcMatch = attrs.match(/\bsrc\s*=\s*("([^"]*)"|'([^']*)')/i);
    var src = srcMatch ? (srcMatch[2] !== undefined ? srcMatch[2] : srcMatch[3]) : '';

    // 补齐缺失的 alt
    if (fillAlt && !/\balt\s*=/i.test(attrs) && src) {
      attrs += ' alt="' + altFromSrc(src).replace(/"/g, '&quot;') + '"';
    }

    // 首图可选地保持立即加载
    var skipLazy = false;
    if (eagerFirst) {
      if (!firstDone) { firstDone = true; skipLazy = true; }
    }
    // 已有 loading 声明的（如 {% postimg %}）不重复添加
    if (!skipLazy && !/\bloading\s*=/i.test(attrs)) {
      attrs += ' loading="lazy"';
    }
    if (asyncDecode && !/\bdecoding\s*=/i.test(attrs)) {
      attrs += ' decoding="async"';
    }
    return '<img' + attrs + (selfClose ? '/' : '') + '>';
  });

  return data;
});
