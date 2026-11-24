---
title: 格式总览：一篇示例文章
date: 2004-05-01 00:00:00
tags: [Markdown, 教程]
categories: [教程]
img_dir: markdown-format-guide
cover: /images/posts/markdown-format-guide/fm.webp
---

这篇示例文章覆盖本站支持的全部书写格式：多级标题、引用、链接、表格、代码块、**LaTeX 公式**、**Mermaid 图表**等。你可以直接复制任意小节到自己的文章里使用。

<!-- more -->

- [x] 多级标题 / 段落 / 行内样式
- [x] 引用、链接、列表（含任务列表）
- [x] 表格、代码块
- [x] LaTeX 公式（行内 + 块级）
- [x] Mermaid 图表（流程图 / 时序图 / 甘特图）
- [x] ABC 乐谱渲染（```abc 代码块，多声部 + 调号 + 拍号）
- [x] Chart.js 图表（line / bar / doughnut / polarArea / radar）
- [x] 水平线、图片语法说明

---

# 一级标题（对应正文 H1）

这是正文段落。Markdown 段落之间用空行分隔，**加粗**、*斜体*、***加粗斜体***、~~删除线~~、`行内代码`、以及 <mark>高亮标记</mark>（HTML 标签也可用）。

## 二级标题

### 三级标题

#### 四级标题

##### 五级标题

###### 六级标题

## 引用（Blockquote）

> 这是一个引用段落。
> 这是引用里的第二行。
>
> > 引用可以嵌套，像这样。
>
> 引用里还能混搭：**加粗**、`code`、[链接](https://example.com)。

## 链接

- 外部链接：[示例官网](https://example.com)、[文档站](https://developer.mozilla.org)
- 站内链接：[归档页](/archives/)、[关于页](/about/)
- 带标题的链接：[GitHub](https://github.com "点击访问 GitHub")
- 自动链接：<https://example.com>
- 引用式链接：[示例链接][ref-example]

[ref-example]: https://example.com "示例站点"

## 列表

### 无序列表

- 技术笔记
- 生活日常
- ACG 分享
  - 番剧推荐
  - 游戏攻略
    - 深层嵌套

### 有序列表

1. 打开终端
2. 为文章起一个吸引人的标题
3. 编辑 Markdown
4. 保存并刷新预览

### 任务列表（GFM）

- [x] 完成主题开发
- [x] 打通公式与图表
- [ ] 部署上线
- [ ] 写一篇长文

## 表格

| A | B | C |
| :--- | :---: | ---: |
| 1 | 111 | aaa |
| 2 | 222 | bbb |
| 3 | 333 | ccc |
| 4 | 444 | ddd |

> 表格支持左对齐 / 居中对齐 / 右对齐（冒号位置控制）。

## 代码块

### JavaScript

```js
// 斐波那契数列
function fib(n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}
console.log(fib(10)); // 55
```

### Python

```python
def greet(name: str) -> str:
    """返回问候语"""
    return f"你好，{name}！"

print(greet("世界"))
```

### Bash

```bash
git add . && git commit -m "update" && git push
```

### JSON

```json
{
  "title": "示例文章",
  "tags": ["Markdown", "教程"],
  "published": true
}
```

> 代码块自动带语法高亮和右上角「复制」按钮。

## LaTeX 公式

### 行内公式

质能方程：$E = mc^2$，勾股定理：$a^2 + b^2 = c^2$，欧拉公式：$e^{i\pi} + 1 = 0$。

用圆括号也行：\(\lim_{x \to 0} \frac{\sin x}{x} = 1\)。

### 块级公式

$$
\sum_{i=1}^{n} i = \frac{n(n+1)}{2}
$$

矩阵：

$$
\begin{pmatrix}
a_{11} & a_{12} \\
a_{21} & a_{22}
\end{pmatrix}
\begin{pmatrix}
x_1 \\
x_2
\end{pmatrix}
=
\begin{pmatrix}
b_1 \\
b_2
\end{pmatrix}
$$

方括号块级公式：

\[
\int_0^\infty e^{-x^2} \, dx = \frac{\sqrt{\pi}}{2}
\]

## Mermaid 图表

### 流程图

```mermaid
graph TD
  A[开始] --> B{判断是否满足条件?}
  B -->|是| C[执行方案]
  B -->|否| D[调整策略]
  C --> E[输出结果]
  D --> E
  E --> F[结束]
```

### 时序图

```mermaid
sequenceDiagram
  participant U as 用户
  participant S as 服务器
  participant D as 数据库
  U->>S: 发送请求
  S->>D: 查询数据
  D-->>S: 返回结果
  S-->>U: 渲染页面
```

### 甘特图

```mermaid
gantt
  title 博客开发计划
  dateFormat  YYYY-MM-DD
  section 功能
    主题开发     :done, a1, 2026-08-01, 10d
    公式图表     :done, a2, 2026-08-11, 5d
    搜索功能     :active, a3, 2026-08-16, 7d
    部署上线     :a4, after a3, 3d
```

## ABC 乐谱（五线谱渲染）

### 单声部：小星星（带播放）

```abc
---
tempo: 120
instrument: piano
loop: true
---
T: 小星星
C: 民谣
M: 4/4
L: 1/4
K: C
C C G G | A A G2 |
F F E E | D D C2 |
G G F F | E E D2 |
G G F F | E E D2 |
C C G G | A A G2 |
F F E E | D D C2 |
```

### 吉他六线谱

```abc
---
tablature: guitar
tempo: 100
instrument: guitar
---
T: 小星星（吉他六线谱）
M: 4/4
L: 1/4
K: G clef=treble
C C G G | A A G2 |
F F E E | D D C2 |
```

### 双声部对位

```abc
---
tempo: 140
instrument: flute
loop: true
---
T: 双声部示例
M: 3/4
L: 1/8
K: G clef=treble
V:1
| "1" d2 e f | g f e d |
V:2
| z4 A B | c B A z |
```

> **Frontmatter 语法**：在 ABC 串开头用 `---` 包 YAML 块，支持字段：
> - `tempo: 100` 速度
> - `instrument: piano|guitar|bass|flute|violin|mandolin|trumpet|drums` 乐器
> - `loop: true` 循环播放
> - `tablature: guitar` 自动加吉他/贝斯/小提琴六线谱
> - `chordgrid: "withMusic"` 在五线谱上方叠加和弦图（6.6.0+）
> - `transpose: {from: "C", to: "D"}` 一键转调（渲染版本）
> - `abcjs: '{"viewportHorizontal":true}'` 直接透传 renderAbc 的 options JSON
>
> 控制栏：▶ 播放 · ■ 停止 · 乐器下拉 · 速度滑块 · ↻ 循环 · ⤓ 下载 MIDI
>
> 语法参考：[ABC Notation 速查](https://abcjs.net/abcjs-guide/guide.html)

## Chart.js 图表（通用，基于 JSON 配置）

### 折线图

```chart
{
  "type": "line",
  "title": "历年发文量",
  "labels": ["2022", "2023", "2024", "2025", "2026"],
  "datasets": [
    { "label": "文章数", "data": [5, 18, 32, 41, 27] }
  ]
}
```

### 柱状图

```chart
{
  "type": "bar",
  "title": "分类分布",
  "labels": ["技术", "生活", "游戏", "硬件", "AI", "学习"],
  "legend": false,
  "datasets": [
    { "label": "文章数", "data": [28, 12, 16, 9, 14, 11], "color": "#FF9700" }
  ]
}
```

### 环形图

```chart
{
  "type": "doughnut",
  "title": "兴趣爱好占比",
  "legend": "right",
  "datasets": [
    { "label": "占比", "data": [30, 20, 15, 12, 13, 10] }
  ]
}
```

### 极区图

```chart
{
  "type": "polarArea",
  "title": "本月游戏时长（小时）",
  "labels": ["MC", "原神", "鸣潮", "卡拉彼丘", "Phira", "BanG Dream!", "深岩银河"],
  "max": 30,
  "datasets": [
    { "label": "时长", "data": [8, 12, 6, 4, 10, 5, 7] }
  ]
}
```

### 雷达图（旧语法向后兼容，自动补 type:radar）

```radar
{
  "title": "技能熟悉度",
  "labels": ["Python", "C++", "Web", "Godot", "硬件", "AI"],
  "max": 10,
  "datasets": [
    { "label": "现状", "data": [9, 8, 7, 6, 8, 7] },
    { "label": "目标", "data": [10, 9, 9, 8, 9, 9] }
  ]
}
```

> 所有图表自动跟随主题暖橙配色，可用 `datasets[].color` 自定义单色，多数据集自动轮换色盘。

## 图片（语法说明）

图片直接引用 `source/images/` 分类目录下的文件：

```md
<!-- 文章配图（放 images/posts/ 下） -->
![文章配图](/images/posts/my-post/photo.webp)

<!-- 封面（front-matter 中配置） -->
cover: /images/posts/my-post/cover.webp
```

本文章的配图目录是 `markdown-format-guide`（front-matter 的 `img_dir` 字段），下面这张图就是用标签语法引用的：

{% postimg fm.webp %}

## 内联 SVG（动画图示）

文章详情页完整支持内联 SVG（含 CSS 动画与 SMIL 动画），直接在 Markdown 里写 `<svg>` 标签即可。适合做波形示意、信号流程图等可动画、可缩放的图示。

### CSS 动画（SVG 内部 `<style>` 驱动）

一个旋转 + dash 伸缩的进度环：

<svg viewBox="0 0 120 120" width="160" height="160" role="img" aria-label="旋转进度环示例">
  <style>
    .fmt-svg-ring { transform-origin: 60px 60px; animation: fmtsvg-spin 2.4s linear infinite; }
    .fmt-svg-arc { stroke-dasharray: 60 190; animation: fmtsvg-dash 1.6s ease-in-out infinite; }
    @keyframes fmtsvg-spin { to { transform: rotate(360deg); } }
    @keyframes fmtsvg-dash { 0%, 100% { stroke-dashoffset: 0; } 50% { stroke-dashoffset: -40; } }
  </style>
  <circle cx="60" cy="60" r="40" fill="none" stroke="#ff8c42" stroke-opacity="0.2" stroke-width="10"/>
  <circle class="fmt-svg-arc" cx="60" cy="60" r="40" fill="none" stroke="#ff8c42" stroke-width="10" stroke-linecap="round" transform="rotate(-90 60 60)"/>
  <g class="fmt-svg-ring">
    <rect x="56" y="2" width="8" height="8" rx="2" fill="#ff8c42"/>
  </g>
</svg>

### SMIL 动画（原生 `<animate>` 标签）

不依赖 CSS 的小球跳动（带挤压形变）：

<svg viewBox="0 0 160 80" width="240" height="120" role="img" aria-label="跳动小球示例">
  <line x1="20" y1="62" x2="140" y2="62" stroke="#ffb27f" stroke-width="3" stroke-linecap="round"/>
  <circle cx="80" cy="30" r="12" fill="#ff8c42">
    <animate attributeName="cy" values="30;18;30;30" keyTimes="0;0.35;0.7;1" dur="1.2s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 1 1; 0 0 0.6 1; 0 0 1 1"/>
    <animate attributeName="rx" values="12;11;13;12" dur="1.2s" repeatCount="indefinite"/>
  </circle>
</svg>

### 呼吸文字

<svg viewBox="0 0 300 60" width="300" height="60">
  <style>
    .fmt-svg-text { animation: fmtsvg-pulse 2s ease-in-out infinite; }
    @keyframes fmtsvg-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
  </style>
  <text class="fmt-svg-text" x="150" y="38" text-anchor="middle" font-size="22" fill="#ff8c42" font-family="system-ui">SVG Render OK ✓</text>
</svg>

### 开源图标示例（Lucide）

三个图标取自知名开源图标库 [Lucide](https://lucide.dev)（ISC 许可，v1.74.0），官方 SVG 源码直接内嵌进文章，再叠加主题色、入场动画与悬停交互：

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="#ff8c42" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Lucide audio-lines 图标" style="margin-right:20px">
  <style>
    .fmt-lu-eq path { transform-box: fill-box; transform-origin: center; animation: fmt-lu-eq 1.1s ease-in-out infinite; }
    .fmt-lu-eq path:nth-child(2) { animation-delay: 0.12s; }
    .fmt-lu-eq path:nth-child(3) { animation-delay: 0.24s; }
    .fmt-lu-eq path:nth-child(4) { animation-delay: 0.36s; }
    .fmt-lu-eq path:nth-child(5) { animation-delay: 0.48s; }
    .fmt-lu-eq path:nth-child(6) { animation-delay: 0.6s; }
    @keyframes fmt-lu-eq { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.45); } }
  </style>
  <g class="fmt-lu-eq">
    <path d="M2 10v3"/>
    <path d="M6 6v11"/>
    <path d="M10 3v18"/>
    <path d="M14 8v7"/>
    <path d="M18 5v13"/>
    <path d="M22 10v3"/>
  </g>
</svg>

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="#ff8c42" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Lucide music 图标" style="margin-right:20px">
  <path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"/>
  <circle cx="18" cy="16" r="3"/>
  <circle cx="6" cy="19" r="3"/>
</svg>

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="#ff8c42" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Lucide cat 图标">
  <style>
    .fmt-lu-cat path { transition: stroke 0.3s; cursor: pointer; }
    .fmt-lu-cat:hover path { stroke: #e2610c; }
  </style>
  <g class="fmt-lu-cat">
    <path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z"/>
    <path d="M8 14v.5"/>
    <path d="M16 14v.5"/>
    <path d="M11.25 16.25h1.5L12 17l-.75-.75Z"/>
  </g>
</svg>

波形条的伸缩是给官方路径叠加的 CSS 动画，猫咪悬停会变色——知名图标库的路径同样可以自由加工。图标源码可在 [lucide.dev](https://lucide.dev/icons) 查阅，复制 SVG 后按需改 `stroke`、尺寸即可嵌入文章。

> **注意事项**：
> - `<svg>` 块前后留空行，避免与 Markdown 语法混排
> - SVG 块内部按纯 HTML 处理，里面的 Markdown 不会被解析
> - 通过 `![]()` / `{% postimg %}` 引用的**外部 .svg 文件**走 `<img>` 渲染：显示正常、CSS 动画有效，但脚本不会执行
> - 类名要加前缀避免和主题样式冲突（本页用 `fmt-svg-` 前缀）

## 其他格式

- 水平线：下方即是
- 上标/下标：`H~2~O`、`x^2^` 这类 GFM 写法本站不支持（会被渲染成删除线或原样输出），请用下面两种方式：
  - HTML：H<sub>2</sub>O、x<sup>2</sup>
  - 公式：$H_2O$、$x^2$
- 换行：行尾两个空格或 \<br> 标签

---


## 提示块（Admonition / Callout）

GitHub / Typora 风格的彩色提示框，支持 **note / tip / info / warning / danger / success / question** 七种类型。

`markdown
> [!warning] 升级前务必备份！
> 本次更新修改了数据库 schema，升级前请先执行 git stash + pg_dump。
`

渲染效果如下：

> [!note] 这是一条 Note
> 常规提示，用于补充说明或背景信息。

> [!tip] 小贴士
> 实用技巧和最佳实践。

> [!warning] 警告
> 需要注意的潜在风险。

> [!danger] 危险
> 可能导致数据丢失或不可逆操作。

> [!success] 成功
> 操作完成、测试通过。

> [!question] 常见问题
> FAQ 条目或思考题。

> 所有提示块可空标题（只写 > [!note] 不写内容也能渲染）。

## 图表 CSV 数据源

除了手写 `datasets` JSON，也可以用 CSV 字符串或远程 CSV 文件快速画图。CSV 格式：**第一行写列名**（第一列 = 数据集标签，后续列 = X 轴 label），**后续每行 = 一个数据集**。

### 内嵌 CSV（直接写在 markdown 里）

````markdown
```chart
{
  "type": "bar",
  "title": "年度文章分类分布（CSV）",
  "csv": "类别,技术,音乐,游戏,生活\n2024,12,4,6,8\n2025,18,7,10,11\n2026,5,3,4,6"
}
```
````

渲染效果：

```chart
{
  "type": "bar",
  "title": "年度文章分类分布（CSV）",
  "csv": "类别,技术,音乐,游戏,生活\n2024,12,4,6,8\n2025,18,7,10,11\n2026,5,3,4,6"
}
```

### 远程 CSV（fetch 加载）

````markdown
```chart
{
  "type": "line",
  "title": "长期趋势（远程 CSV）",
  "dataUrl": "/data/stats.csv"
}
```
````

渲染效果：

```chart
{
  "type": "line",
  "title": "长期趋势（远程 CSV）",
  "dataUrl": "/data/stats.csv"
}
```

> `dataUrl` 支持绝对路径 `/xxx.csv` 或完整 URL；加载失败会静默跳过，不会让图表崩。

## 明暗主题切换

点击顶部导航栏右侧的 **☾ / ☀** 圆形按钮可一键切换亮色/深色主题，偏好会存进浏览器 localStorage，下次访问自动恢复。深色下：
- 所有 CSS 变量整体切到低亮度暖色
- Chart.js 图表文字/网格色同步更新
- Admonition 提示块颜色微调避免过亮刺眼