# 漱星阁开局指南 · 五子棋开局交互网页

> 把《漱星阁开局指南》RenLib 棋谱库与腾讯文档打点统计做成纯静态、免安装、电脑与手机通用的五子棋开局查询网页。**无后端、无数据库、无登录，打开即用。**

中文 | [English](#english)

## 在线地址

| 入口 | 地址 | 说明 |
| --- | --- | --- |
| ★ 主站（交互网页） | <https://shuxingge-renju-guide.app.workbuddy.host/?sharecode=XRWCS3K2W3> | 功能最全，持续更新 |
| GitHub Pages 镜像 | <https://dong-guang.github.io/shuxingge-renju-guide/> | 纯静态镜像，不依赖 WorkBuddy |
| 开局目录（静态索引） | <https://dong-guang.github.io/shuxingge-renju-guide/openings.html> | 249 个开局、打点结论、PDF 页码，便于搜索引擎收录 |
| 251 页 PDF 在线阅读 | <https://dong-guang.github.io/kaijuzhinan.PDF/> | 配套阅读器（另一个仓库 [`kaijuzhinan.PDF`](https://github.com/Dong-Guang/kaijuzhinan.PDF)） |
| 腾讯文档统计表 | <https://docs.qq.com/sheet/DTU1OVHhiRmVIZUpo?tab=BB08J2> | 各打点最短胜步数与胜率统计源表 |

## 这个项目做什么

《漱星阁开局指南》是五子棋（连珠）开局、禁手规则与打点胜率分析资料。本项目把 `.lib` 棋谱库、PDF 页码与腾讯文档结论/批注/修订记录整合为**单页交互应用**：

- 棋盘上直接显示开局标记、打点（含 `W51√`、`L`、`黑近胜`、`胜率` 等结论）与同形点彩点；
- 悬停（电脑）或长按（手机）约 1 秒，弹出该单元格的**结论 + 全部同形局面 + 腾讯文档全部批注**；
- 同形局面（D4 八种对称 + 换序落子）可一键跳转，PDF 页码自动同步；
- 表格单元格内容查找、棋谱注释查找、批注筛选、修订记录、按日/月/年折叠的更新日志；
- 电脑端注释框可折叠、拖拽调宽，字号随宽度在 0.7～1 倍间缩放；手机端触摸禁选保护与自适应拖拽面板。

## 功能一览

| 功能 | 说明 |
| --- | --- |
| 棋盘交互 | 点击标记/打点进入分支，右键或点击已落子棋子回退，双击退到该手之前，键盘 `←/→/Home/End/Alt+←/→` |
| 悬停 / 长按结论框 | 显示「X打 ·【结论】」与同形局面；可拖动并锚定，批注框与修订框默认随动、也可单独拖动 |
| 腾讯文档批注 | 按单元格加载全部批注（批注人、时间、正文），同一单元格按新到旧排序，长批注可展开全文 |
| 修订记录 | 长按结论行查看单元格改写历史（改后内容、修改人、时间，最新在前） |
| 同形查询 | 列出当前局面的全部同形局面（对称 + 落子换序），跳转后可用「上个分支」返回 |
| 查找 | 支持「标记和注释 / 表格批注 / 表格单元格内容 / 棋谱注释 / 棋盘标记」五种范围，支持排除同形、批注人筛选 |
| PDF 页码 | 与《漱星阁开局指南》251 页 PDF 对应，在「棋谱注释」标题栏显示；换序与对称落子同样能定位 |
| 静态数据 | 249 条结论拆为 13 个 JSON 分片，按清单加载并有 `localStorage` 缓存；打开网页不访问在线表格 |

## 快速开始

纯静态站点，不需要安装依赖、不需要构建：

```bash
python -m http.server 8000
# Windows 若无 python 可改用：py -m http.server 8000
```

浏览器打开 <http://localhost:8000>。直接双击 `index.html` 也可以，但部分浏览器会限制本地 `fetch`，推荐用上面的本地服务。

> **部署方式**：把本仓库根目录所有文件上传到任意静态托管（GitHub Pages / Cloudflare Pages / Nginx / 对象存储）即可，不需要服务器脚本。

## 目录结构

```text
.
├── index.html               # 交互网页主入口（内嵌棋谱解析、Canvas 绘制、UI 与元数据）
├── lib.bin                  # 棋谱库（RenLib 3.x 二进制，GBK 编码）
├── conc/
│   ├── manifest.json        # 结论分片清单与页序（版本 e18a7f736404）
│   └── p_*.json             # 13 个结论分片，共 249 个开局
├── comments.json            # 腾讯文档单元格批注
├── revisions.json           # 单元格修订历史
├── openings.html            # 静态开局目录（纯文本，便于搜索引擎收录）
├── og-image.png             # 社交分享预览图
├── favicon.svg              # 站点图标
├── sw.js                    # 静态缓存 Service Worker
├── robots.txt / sitemap.xml # 搜索引擎收录配置
├── README.md / LICENSE      # 说明与非商业许可协议
└── tools/                   # 维护者工具（不参与站点运行）
```

## 数据与维护工具（维护者）

`tools/` 目录保存本地一键更新与发布脚本，不需要部署到线上：

- `tools/versioning.py "说明"`：备份当前版本并重建 `site/`；
- `tools/site_publish.py`：一键发布到 WorkBuddy 站点，或 `--target github` 发布到 GitHub Pages；
- `tools/merge_editor.py`：把在线编辑器保存的排版改动自动合并回主源码，回填权威数据块；
- `tools/build_openings_index.py`：从 `lib.bin` 与 `conc/` 重新生成 `openings.html`、`robots.txt`、`sitemap.xml`；
- `tools/build_og_image.mjs`：重新生成社交分享预览图。

数据增删改请通过本地更新面板完成，再执行发布；不要直接编辑构建产物。

## 非商业许可与版权

- 本仓库全部内容（网页代码、构建脚本、文档、棋谱库、结论与批注数据、图片等）采用 [漱星阁开局指南非商业许可协议 1.0](LICENSE)（SRNCL-1.0）：**仅允许非商业性的个人学习、研究、非营利教学与自用**；**禁止任何商业用途**；**不授予任何专利许可，禁止专利使用及基于本作品技术方案申请专利**。
- 《漱星阁开局指南》PDF 文档、`.lib` 棋谱库、腾讯文档统计内容、東光之印.ai 印章与相关原创素材版权归原作者及许可人所有，未经书面许可不得转载、改编、出版或用于商业用途。
- 任何商业用途或专利使用，均须事先取得作者书面授权（可通过仓库主页或 Issue 联系）。
- 页面为纯静态离线数据，不含任何账号凭据、云服务密钥或用户追踪代码。

## 搜索关键词

漱星阁开局指南、五子棋开局、五子棋棋谱、五子棋禁手规则、连珠开局库、打点最短胜步数、胜率统计、盘面标记、棋谱注释、同形局面、PDF 第 250 页、RenLib、Gomoku / Renju opening guide。

---

<a id="english"></a>
## English

**Shuxingge Renju Opening Guide** — a static, dependency-free interactive web app for studying the *Shuxingge Opening Guide* (五子棋 / Renju). It renders RenLib `.lib` board marks and comments on a 15×15 canvas, links each fourth-move position to its PDF page, and shows cached cell conclusions, annotations, revision history and D4-symmetric / transposed equivalent positions. Runs entirely in the browser with no backend, no login and no cloud database.

- Main site: <https://shuxingge-renju-guide.app.workbuddy.host/?sharecode=XRWCS3K2W3>
- GitHub Pages mirror: <https://dong-guang.github.io/shuxingge-renju-guide/>
- Static opening index: <https://dong-guang.github.io/shuxingge-renju-guide/openings.html>
- Companion 251-page PDF reader: <https://dong-guang.github.io/kaijuzhinan.PDF/>

All files in this repository are licensed under the [Shuxingge Renju Guide Non-Commercial License 1.0 (SRNCL-1.0)](LICENSE): **non-commercial use only; commercial use is prohibited; no patent license is granted and patent use is prohibited.** Original guide content, `.lib` data and statistics remain copyright of their respective authors. Commercial or patent use requires prior written permission from the author.

## 致谢

内容与原版 PDF：東光之印.ai · 数据与排版维护：Dong-Guang · 构建工具与交互实现：为本项目的手机全浏览器兼容与静态化需求定制。
