'use strict';
// ============================================================
// 站内搜索：生成 /search.json 索引（零依赖，无第三方服务）
// 前端模块 source/js/modules/search.js 负责匹配与渲染
//
// 字段：title / path / date / tags / categories / stats / content
//   stats   = { chars, minutes }，由 scripts/0-reading-stats.js 统一口径算出
//   content = 纯文本正文，长度受 theme.search.max_content 限制
//
// 为什么要限制 content 长度：
//   本站 16 篇文章的纯文本合计约 56.8 万字符，全量塞进索引会让
//   search.json 达到 885 KB，用户首次搜索要一次性下载。
//   正文其实只用于「全文匹配」和「结果摘要（约 110 字）」两件事，
//   截断后匹配能力基本不变，体积可下降 80% 以上。
// 配置：theme.search.{ full_text, max_content }
//   full_text: false  → 索引里不存正文，只用标题/标签/分类匹配（索引最小）
// ============================================================

function stripHTML(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

// 结果摘要取开头一段，避免长文在结果里被截成半句
var EXCERPT_LEN = 160;

hexo.extend.generator.register('search', function (locals) {
  var cfg = (hexo.theme && hexo.theme.config && hexo.theme.config.search) || {};
  var fullText = cfg.full_text !== false;
  var maxContent = Number(cfg.max_content) > 0 ? Number(cfg.max_content) : 2000;

  var posts = locals.posts.sort('-date').map(function (post) {
    var tags = (post.tags && post.tags.toArray ? post.tags.toArray() : []).map(function (t) { return t.name; });
    var cats = (post.categories && post.categories.toArray ? post.categories.toArray() : []).map(function (c) { return c.name; });

    var item = {
      title: post.title || '',
      path: '/' + (post.path || ''),
      date: post.date ? post.date.format('YYYY-MM-DD') : '',
      tags: tags,
      categories: cats
    };

    // 与模板共用同一套统计口径（去代码块 + 中英文分速率）
    if (global.__AB_READING__) {
      var r = global.__AB_READING__.readingStats(post.content);
      item.stats = { chars: r.chars, minutes: r.minutes };
    }

    if (fullText) {
      var text = stripHTML(post.content);
      item.excerpt = text.slice(0, EXCERPT_LEN);
      item.content = text.slice(0, maxContent);
    }

    return item;
  });

  return { path: 'search.json', data: JSON.stringify(posts) };
});
