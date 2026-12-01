# 译练 · 学术英语翻译

纯静态刷题网站，支持第一阶段与第二阶段独立练习，无需后端、数据库或 API 密钥。

## 功能

- 每次打开选择阶段，侧栏可随时切换。
- 第一阶段：2 套、100 题（80 道选择题、20 道填空题）。
- 第二阶段：4 套、140 题（120 道选择题、20 道翻译题）。
- 分卷、分题型、随机练习、错题重练、收藏、原卷下载。
- 填空支持原卷多个参考答案；翻译题对照参考译文后自评。
- 两阶段的进度、草稿、错题、收藏和备份独立。续练恢复题目位置、已答状态、答案和未提交选择。
- 顶部倒计时目标为北京时间 `2026-12-02 08:40`。每秒递减、每分钟读取系统时间校准，切换页面时立即校准，到点显示提示。修改时间请编辑 `dist/countdown.js` 的 `examTime`。

## 上传 GitHub

1. 在 GitHub 新建仓库，建议仓库名 `translation-practice`，默认分支使用 `main`。
2. 上传本文件夹里面的全部内容，让 `index.html`、`README.md`、`dist`、`scripts`、`tests`、`.github` 位于仓库根目录，不要再多套一层 `github-upload`。
3. ZIP 需要先解压，不要只把 ZIP 文件上传到仓库。确认 `.github/workflows/pages.yml` 也上传了；若浏览器拖拽忽略隐藏目录，可使用 GitHub Desktop 或 Git 上传。

也可以在本文件夹打开终端，执行以下命令（替换用户名和仓库名）：

```sh
git init
git add .
git commit -m "Initial translation practice site"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/translation-practice.git
git push -u origin main
```

## 发布 GitHub Pages

1. 仓库打开 **Settings → Pages**。
2. 在 **Build and deployment → Source** 中选择 **GitHub Actions**。
3. 打开 **Actions → Deploy GitHub Pages → Run workflow** 手动运行一次。以后推送到 `main` 会自动发布。
4. 工作流成功后，在 Pages 设置页或工作流环境中打开实际生成的网址。

配置仅发布 `dist/`，不会把测试、开发脚本或本地学习记录作为网站内容上传。工作流使用 GitHub 官方 Pages Actions：[官方配置说明](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。

根目录也提供 `index.html`，会自动打开 `dist/index.html`。如果选择从分支发布，可在 Pages 的 Source 中选择 **Deploy from a branch → main → / (root)**。此方式不需要运行 Actions；请同时上传根目录 `.nojekyll` 和完整 `dist/`。两种方式任选一种即可。

## 本地使用

可以直接打开根目录 `index.html` 或 `dist/index.html`。使用本地 HTTP 预览时，安装 Node.js 20 或更新版本后执行：

```sh
npm run preview
```

打开终端显示的本地链接。运行网站与本地预览不需要 `npm install`。

学习记录保存在当前浏览器、当前网址的 localStorage。**原 Sites 网址、本地预览与 GitHub Pages 的记录不会自动互通**：请先在原网址导出对应阶段进度，再到新网址选择相同阶段导入。不要清除浏览器网站数据。

## 校验与测试

不安装依赖也可以检查静态资源和题库：

```sh
npm run check
```

完整浏览器测试是可选开发步骤：

```sh
npm install
npx playwright install chromium
npm test
```

测试覆盖阶段隔离、续练恢复、判分、收藏、备份、倒计时和手机布局。截图及测试临时文件位于 `tmp/`，已被 Git 忽略。可通过 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` 指定已有浏览器，否则使用 Playwright 安装的 Chromium。安装依赖后可提交生成的 `package-lock.json`，以固定开发依赖版本。

## 维护题库

网页源码和独立题库都在 `dist/`。保留题目 ID 可以继续兼容已有进度。

```sh
python -m pip install -r requirements.txt
python scripts/extract-stage1.py
python scripts/extract.py
npm run check
```

脚本从 `dist/papers/` 的原卷重新提取，分别写入第一阶段 `stage1-questions.js` 和第二阶段 `questions.js`。重新提取会覆盖对应题库文件；若手工修订过题库，请先保存修订。

```text
.github/workflows/pages.yml  GitHub Pages 发布配置
index.html                  仓库根目录入口，自动打开网站
.nojekyll                   从分支根目录发布时保留静态文件
dist/                       可直接部署的网站
  papers/                   四份 PDF、两份 Word 原卷
scripts/                    静态检查、本地预览、题库提取、测试入口
tests/                      可移植的浏览器测试
package.json                开发命令与可选测试依赖
requirements.txt            可选的 PDF 提取依赖
```
