# 博客文章编辑器客户端 · 技术方案

> 状态：草案 v1（待评审）
> 关联：gapblog（Hexo 8 + orange-tale 主题）

## 一、目标与非目标

### 目标

做一个**本地桌面客户端**，把当前「指令 + 文本编辑器 + AI 辅助」的写作流程产品化：

1. 文章管理：创建 / 删除 / 编辑 / 查找（标题、标签、分类、日期检索）
2. 素材管理：每篇文章的 `images/posts/<slug>/` 目录可视化，上传即用
3. 图片自动处理：上传 PNG/JPG → 自动 webp 转换（与现有管线同参数）→ 自动命名 → 生成 `{% postimg %}` 标签插入
4. front-matter 表单化：title / date / tags / categories / img_dir / cover 等参数不再手写
5. Markdown 编辑：原版源码编辑 + 实时预览双模式
6. 预览保真：mermaid、chart、ABC 乐谱、KaTeX 公式、admonition、postimg 全部按站点真实效果渲染

### 非目标（明确不做）

- 不做可视化块编辑器（一期）；预览内点击图表块编辑放到二期
- 不做主题/样式编辑器（归入远期路线 v2，见第九节）
- 不内置 git 操作（沿用现有手动 commit/push 习惯，最多提供一键按钮）
- 不支持非 gapblog 的其他 Hexo 站点（配置硬编码当前仓库即可）
- 不做在线模式（归入远期路线 v2，但 P0 架构需为其预留边界，见第九节）

## 二、方案选型

| 方案 | 优势 | 劣势 | 结论 |
|---|---|---|---|
| **Electron + Node** | Hexo/sharp/chokidar 全是 Node 原生库，零跨语言摩擦；Hexo 官方 Node API 可直接调用 | 内存占用高（~150MB+）；包体 ~80MB | **推荐** |
| Tauri 2 | 包体小（~10MB）、内存低 | 文件操作、图片转换需要 Rust 或 Node sidecar，与 Hexo 生态对接全是绕路 | 不选 |
| VS Code 插件 | 复用现有编辑器，无新应用 | webview UI 能力受限，素材管理器/表单体验打折；「客户端」感弱 | 备选 |
| hexo-admin 增强 | 成本最低，跑在现有 hexo server 里 | 无独立窗口、无素材管理器、UI 定制天花板低 | 快速验证备选 |

**决策依据**：博客生态（Hexo 8、pnpm、sharp 管线）全部是 Node。Electron 主进程就是 Node，`hexo` 可以作为**库**直接 `require`，官方 API 覆盖建文章/渲染/全文检索，不需要 spawn CLI 拼字符串。跨语言收益（Tauri 的体积优势）抵不上生态摩擦成本。

## 三、总体架构

```
┌─────────────────────── Electron 客户端 ────────────────────────┐
│  渲染进程 (Vue 3 + Vite)          主进程 (Node.js)              │
│  ┌──────────────────┐   IPC    ┌───────────────────────────┐  │
│  │ 文章列表/搜索     │ ──────→ │ HexoService               │  │
│  │ Markdown 编辑器   │         │   hexo 库实例(建/改/渲染)   │  │
│  │ front-matter 表单 │         │   内部 hexo server (预览)  │  │
│  │ 素材管理器        │ ──────→ │ AssetService              │  │
│  │  └ 拖拽上传       │         │   sharp: 缩放+webp 转换    │  │
│  └──────────────────┘         │   文件命名/冲突检测         │  │
│         │ iframe 预览          │ WatchService (chokidar)    │  │
│         └──────────────────→  │   监听 _posts + images     │  │
│                                └───────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
              │ 直接读写                          │ 复用
              ▼                                  ▼
   e:\In_development\gapblog\source\    主题现有渲染组件
   （_posts/ + images/posts/）          (mermaid/chart/abc/KaTeX)
```

**核心设计原则：预览不做二次实现**。渲染进程的预览面板是 iframe，指向主进程启动的内部 hexo server（如 `http://127.0.0.1:4321/<slug>/`）。主题的所有渲染组件天然生效，客户端永远不用跟着主题渲染逻辑升级。

## 四、技术栈明细

| 层 | 选型 | 说明 |
|---|---|---|
| 桌面壳 | Electron（最新稳定版） | 主进程 Node 22，与 CI 一致 |
| 前端框架 | Vue 3 + Vite + TypeScript | 表单/列表类 UI 开发效率高；若偏好 React 可换，无架构影响 |
| 编辑器 | CodeMirror 6 | 轻量、markdown 语法包成熟；Monaco 过重（面向代码工程） |
| front-matter | gray-matter | 解析/序列化 YAML front-matter，表单双向绑定 |
| Hexo 交互 | `hexo` 库模式（`new Hexo(cwd)` + `hexo.init()`） | `hexo.post.create/update`、`hexo.render`、本地检索 |
| 预览服务 | 内部 `hexo server -p 4321`（程序化启动） | iframe 直连，保真渲染 |
| 图片处理 | sharp | LANCZOS 缩放（宽 >1280 缩到 1280）→ `quality: 88` webp；RGBA 透明通道保留 |
| 文件监听 | chokidar | 监听 `source/_posts/**` 与 `source/images/posts/**`，外部改动同步 UI |
| 状态管理 | Pinia | 文章列表 / 当前编辑状态 |
| 打包 | electron-builder | Windows NSIS 安装包（个人使用，绿色版亦可） |

## 五、核心模块设计

### 1. HexoService（主进程）

- 常驻一个 hexo 库实例（`silent: true`），提供 IPC API：
  - `list-posts()` → 扫描 `_posts/*.md`，gray-matter 解析出元数据 + 正文
  - `create-post(meta)` / `update-post(slug, meta, content)` / `delete-post(slug)`
  - `render-preview(slug)` → 依赖内部 hexo server，返回预览 URL
- **实例管理坑点**：hexo 库实例有缓存（db.json），外部手改文件后需要 `hexo.locals` 失效处理；所有写文件操作统一走本服务，避免缓存错乱
- 文章改名（slug 变更）= 新建 + 迁移素材目录 + 删旧文，作为一个原子操作

### 2. AssetService（主进程）

- 上传流程：拖拽/粘贴 → 按当前文章 `img_dir` 定位目录 → sharp 转换 → 冲突检测（同目录同名则提示，参考现有「系列文章共用图片库、文件名全局唯一」约定）→ 插入 `{% postimg xxx.webp %}` 或标准图片语法
- 转换参数与现有 Python 管线对齐：宽 >1280 → LANCZOS 缩至 1280；quality 88；透明通道保留
- 素材面板：网格缩略图 + 引用计数（哪些文章用了这张图）+ 重命名（自动联动 md 内引用替换）

### 3. 编辑器面板（渲染进程）

- 左：文章列表（按日期分组，支持标题/标签过滤搜索）
- 中：CodeMirror 6 源码模式（唯一编辑模式，不做富文本——和 Typora 路线区分开，保 md 可控性）
- 右：front-matter 表单 + 素材栏
- 底部/切换：iframe 预览（可分屏可切换）
- 自动保存草稿（内存 + localStorage），手动「写入文件」确认落盘——避免 AI/手动编辑期误覆盖

### 4. 检索

一期用内存过滤（列表数据全量在内存，38 篇文章毫无压力）；不引入本地搜索引擎。

## 六、里程碑切分

### P0 — 能用（最小可用）
- Electron 骨架 + 文章列表 + CodeMirror 编辑 + 保存
- front-matter 表单（title/date/tags/categories/img_dir）
- 博客本地服务托管：启动/停止/重启 + 状态灯（HexoService.DevServerManager，端口 4000 单实例）
- iframe 预览（复用托管的服务实例）

### P1 — 好用（替代现有手工作流）
- 图片拖拽上传 → 自动 webp → 自动插入 postimg 标签
- 素材目录面板（浏览/删除/重命名联动）
- 创建/删除文章（含素材目录迁移）
- 搜索过滤

### P2 — 顺手
- 草稿与外部修改检测（chokidar 冲突提示）
- 一键 git commit（可选，沿用现有 commit message 习惯）
- 新建文章模板（系列文章 front-matter 快捷填充）

### P3 — 锦上添花（二期讨论再定）
- 预览内块编辑：点击 mermaid/chart 块 → 侧边代码面板热编辑
- AI 辅助接口（调本地/远端 LLM 改稿）

## 七、风险与成本

1. **hexo 库模式文档少**：官方 API 覆盖够用，但实例缓存/热重载有坑，P0 阶段优先验证
2. ~~**双 server 内存**~~：已由「服务托管单实例设计」（第十一节）消除——预览与浏览器测试共用一个 hexo server
3. **主题耦合**：预览依赖主题渲染——但这正是需求本身，不算风险；客户端不解析渲染组件，仅透传
4. **维护成本**：主题若改 front-matter 约定（如 img_dir），客户端表单需同步；把字段定义做成配置文件降低改动成本

## 八、远期路线（v2+，评审方向）

三个已明确的未来方向，**它们反过来约束 P0 的架构**：核心能力必须做成与 UI 无关的「无头服务层」，UI 壳只是它的第一个消费者。

```
┌───────────── 消费者层（可插拔） ─────────────┐
│  Electron 桌面 UI │ Web 在线 UI │ Agent 工具 │
└──────────────────┬──────────────────────────┘
                   │ 统一 API（IPC / HTTP / Tool Schema）
        ┌──────────▼──────────┐
        │   Core 无头服务层     │
        │  HexoService         │
        │  AssetService        │
        │  StyleService (v2)   │
        │  AgentService (v2)   │
        └─────────────────────┘
```

### 1. 在线开发模式

- 形态：Core 服务层脱离 Electron，以独立 Node 服务（Express/Fastify）暴露同一套 HTTP API；Web UI 与桌面 UI 共用渲染层代码
- 架构约束（P0 落实）：所有业务逻辑放主进程服务层，**渲染进程不做任何文件读写**，UI 只调 API——这样 Core 换个传输层（IPC → HTTP）即可上 Web
- 风险：公网暴露文件系统 API 必须加鉴权与路径白名单；在线模式建议仅局域网/带 token 部署

### 2. 样式修改（可视化 + 源码双模式）

- 形态：StyleService 直接操作 `themes/orange-tale/source/css/style.styl` 与布局模板
- 双模式设计：
  - 源码模式 = 内置编辑器直接开 styl/ejs 文件（复用文章编辑器组件，几乎零成本）
  - 可视化模式 = 预览 iframe 内注入选择器拾取器，点击元素 → 定位到对应 styl 规则 → 表单改变量/数值 → stylus 增量编译 → iframe 热刷新
- 现有基础可复用：主题已是 CSS 变量驱动（亮/暗双套变量），可视化编辑的第一层就是变量面板（改 `--primary` 等即时全局生效）
- 架构约束（P0 落实）：文件读写 API 按类型泛化设计（`read-file`/`write-file`/`list-dir` 而非只针对 `_posts`），样式功能直接复用，不必推倒
- 已知坑：Stylus 编译对部分现代 CSS 语法敏感（历史上 `color-mix()` 曾静默产出 0 字节 CSS），StyleService 必须校验编译产物尺寸再落盘

### 3. Agent 全面接入

- 形态：AgentService 把 Core 服务层的每个 API 注册为 agent 工具（tool schema），agent 可执行与人类用户完全相同的操作集：建文章、传图、改样式、查素材、git commit……
- 关键收益：**Core 服务层设计成 agent 可调用 = 自动获得可测试性**（每步操作可被脚本验证）
- 架构约束（P0 落实）：
  - 每个 API 要有清晰的输入输出 schema 与错误语义（agent 靠结构化结果决策，不接受「静默失败」）
  - 写操作预留 `dryRun` 参数（agent 可先模拟后执行，人类可审查 diff）
  - 危险操作（删除、批量替换、git push）设确认门
- 演进路径：P0~P2 先把 Core API 做规范 → v2 接 MCP/自定义 tool 层 → agent 从「单步工具调用」进化为「工作流执行」（如：AI 生成文章 + 自动配图 + 预览自查 + 提交草稿）

## 九、工程结构与 Git 策略

### 定位与 Git 线

- 客户端是博客的**衍生项目**：独立仓库 `gapblog-editor`，拥有自己的提交历史（单独 git 线）
- 博客仓库通过 **git submodule** 挂载客户端：`gapblog/editor` → `gapblog-editor`。博客 git「包含」客户端（一眼可见、可锁版本），但两边历史互不污染
- 客户端开发与博客开发完全解耦：博客 push 不触发客户端 CI，反之亦然；只有对接约定变更时两边同步发版

```
gapblog/                    # 博客仓库（现有 main 线）
└── editor/                 # submodule → gapblog-editor
gapblog-editor/             # 客户端独立仓库（pnpm workspace monorepo）
├── apps/
│   └── desktop/            # Electron 壳（主进程入口、IPC 装配、打包配置）
├── packages/
│   ├── core/               # 无头服务层：HexoService / AssetService / WatchService（纯 Node，无 UI 依赖）
│   ├── ui/                 # Vue 渲染层组件：文章列表/编辑器/素材面板/表单（桌面与未来 Web 共用）
│   └── shared/             # 类型与约定：front-matter schema、webp 转换参数、路径常量
└── package.json            # workspace 根
```

### 与博客的对接管线（单一事实源）

博客侧的约定全部收敛到 `packages/shared`，core 只依赖约定、不硬编码路径：

- `blog-convention.ts`：`BLOG_ROOT`（默认 `e:\In_development\gapblog`，可配置覆盖）、`_posts/`、`images/posts/<slug>/`、主题路径等目录映射
- `front-matter.schema.ts`：字段定义（title/date/tags/categories/img_dir/cover...），表单与解析共用，主题约定变更只改这里
- `image-pipeline.ts`：webp 转换参数（LANCZOS / >1280 / q88 / RGBA 保留）与 `{% postimg %}` 标签模板——与现有 Python 管线行为完全对齐
- `preview.ts`：内部 hexo server 启动参数、iframe URL 规则

> 注：`editor-client-plan.md` 本文件放在博客仓库根目录仅为评审用；客户端立项后博客仓库 `.gitignore` 加一行排除，或移入客户端仓库的 docs/。

## 十、决议记录（2026-11-22）

| # | 问题 | 决议 | 理由 |
|---|---|---|---|
| 1 | Vue 3 还是 React | **Vue 3** | 表单/列表类 UI 用 v-model 直绑 front-matter，模板接近 HTML，后续自行/agent 维护成本低 |
| 2 | 打包方式 | **dev 模式起步，P2 末用 electron-builder 打正式包**（含 `--dir` 绿色版选项） | 打包配置前期无意义，但必须在 P2 踩一次「dev 可用、打包路径失效」的坑（process.cwd vs app.getPath） |
| 3 | 一键 git commit | **做，放 P2；只 commit 不 push** | commit 可逆、push=发布不可逆，保持手动 push 习惯；GitService 用 simple-git，commit 前展示变更文件清单，同时为 v2 agent「提交草稿」工作流铺路 |
| 4 | 素材重命名联动 | **升到 P1，与上传同级** | 系列共用图片库（文件名全局唯一）的维护刚需；替换需全库扫描三种引用形式（postimg 标签 / front-matter cover / 标准图片语法），必须原子操作防死链 |

## 十一、服务托管：编辑器管理博客本地服务

编辑器内置博客本地服务的生命周期管理（启动/停止/重启），替代「手动开终端跑 hexo server」：

- **单实例设计**：主进程托管一个 hexo server（端口 4000），**同时服务两个消费者**——编辑器内的预览 iframe + 系统浏览器的外部测试。消除了「编辑器内部预览服务 + 用户手动 dev server」双实例并存的内存浪费
- UI 提供服务状态灯（运行中/已停止/编译中）与启动/停止/重启按钮；启动失败（如端口占用、编译报错）在编辑器内展示终端输出，不弹黑窗口
- 「在浏览器打开」按钮：`shell.openExternal('http://localhost:4000')`，沿用现有浏览器测试习惯
- 监听 `chokidar` 文件变更 → hexo server 热重载照常生效；编辑器未保存的草稿不落盘，不影响 server
- 归属：HexoService 下设 `DevServerManager`，P0 实现（预览依赖它，天然一起做）
