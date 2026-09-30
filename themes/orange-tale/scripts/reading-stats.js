'use strict';
// ============================================================
// 阅读时长 helper：注册给 EJS 模板直接用
//   <%- readingStats(post.content) %>                 → 仅「约 X 分钟」
//   <%- readingStats(post.content, { showCount: true }) %> → 「N 字 · 约 X 分钟」
// 统计算法见 scripts/0-reading-stats.js（去代码块 + 中英文分速率）
// 配置：theme.reading.{ words_per_minute, cjk_per_minute, min_minutes, show_count }
// ============================================================
hexo.extend.helper.register('readingStats', function (content, opts) {
  var stats = global.__AB_READING__;
  if (!stats) return '';
  var cfg = (hexo.theme && hexo.theme.config && hexo.theme.config.reading) || {};
  var options = {
    cjkPerMinute: cfg.cjk_per_minute,
    wordsPerMinute: cfg.words_per_minute,
    minMinutes: cfg.min_minutes
  };
  var r = stats.readingStats(content, options);
  // showCount 优先取调用方显式传参，其次取主题配置
  var showCount = (opts && opts.showCount !== undefined)
    ? !!opts.showCount
    : (cfg.show_count !== false);
  return showCount
    ? (r.chars + ' 字 · 约 ' + r.minutes + ' 分钟')
    : ('约 ' + r.minutes + ' 分钟');
});

// 单独暴露分钟数，便于模板只要数字时使用
hexo.extend.helper.register('readingMinutes', function (content) {
  var stats = global.__AB_READING__;
  if (!stats) return 1;
  var cfg = (hexo.theme && hexo.theme.config && hexo.theme.config.reading) || {};
  return stats.readingStats(content, {
    cjkPerMinute: cfg.cjk_per_minute,
    wordsPerMinute: cfg.words_per_minute,
    minMinutes: cfg.min_minutes
  }).minutes;
});
