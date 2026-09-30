'use strict';
// ============================================================
// 共享工具：阅读时长 / 字数统计（服务端）
// 供 scripts/reading-stats.js（注册 helper 给 EJS 用）
// 与 scripts/search.js（给搜索索引写入 stats 字段）共用
// 文件名以 0 开头，确保在其他脚本之前加载并把函数挂到 global
//
// 为什么不能直接数字符长度：
//   1) 技术文章里代码块占比很高，把代码算成「字」会让时长严重虚高
//      （本站实测代码块占源文件 57%）
//   2) 中文按「字」读、英文按「词」读，用同一个速率估算不准确
//   3) 图片 alt、Markdown 标记、表格分隔符等不该计入
// ============================================================

// 围栏代码块（``` 或 ~~~，含语言标识行），跨行
var FENCE = /(^|\n)[ \t]*(```|~~~)[\s\S]*?\n[ \t]*\2[ \t]*(?=\n|$)/g;
// 行内代码 `xxx`
var INLINE_CODE = /`[^`\n]*`/g;

/**
 * 把正文转成「纯散文文本」
 * 顺序很重要：先去代码块（此时标签还在，能连整块一起吃掉），
 * 再剥标签，最后解码实体——反过来会把代码内容漏进统计。
 */
function toProse(content) {
  return String(content == null ? '' : content)
    .replace(FENCE, ' ')                        // 围栏代码块
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')      // 高亮后的 <pre> 块
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')                   // 其余标签
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"').replace(/&#0*39;/gi, "'")
    .replace(INLINE_CODE, ' ')                  // 行内代码
    .replace(/[*_~#>|=\-\s]+/g, ' ')            // 残留 Markdown 标记
    .trim();
}

/**
 * 统计字数与预计阅读时长
 * @param {string} content 正文（HTML 或 Markdown 均可）
 * @param {{cjkPerMinute?:number, wordsPerMinute?:number, minMinutes?:number}} [opts]
 * @returns {{chars:number, cjk:number, words:number, minutes:number}}
 */
function readingStats(content, opts) {
  var o = opts || {};
  var cjkRate = Number(o.cjkPerMinute) > 0 ? Number(o.cjkPerMinute) : 300;
  var wordRate = Number(o.wordsPerMinute) > 0 ? Number(o.wordsPerMinute) : 200;
  var minMinutes = Number(o.minMinutes) > 0 ? Number(o.minMinutes) : 1;

  var text = toProse(content);
  var cjk = (text.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g) || []).length;
  var words = (text.match(/[A-Za-z][A-Za-z0-9'’\-]*/g) || []).length;
  // 数字按半个词计，避免长串数字被完全忽略
  var nums = (text.match(/\d+/g) || []).length;
  var minutes = Math.max(minMinutes, Math.round(cjk / cjkRate + (words + nums * 0.5) / wordRate));

  return { chars: cjk + words, cjk: cjk, words: words, minutes: minutes };
}

// 暴露给同目录其他 hexo 脚本（同一次加载共用 global）
global.__AB_READING__ = { toProse: toProse, readingStats: readingStats };

module.exports = readingStats;
