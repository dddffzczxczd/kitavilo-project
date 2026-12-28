# Kitavilo Project

用 Electron、React 和 TypeScript 开始一个桌面应用。模板已接入 [Kitavilo UI](https://github.com/dddffzczxczd/kitavilo-ui)，提供首页、可折叠侧栏、面包屑、外观设置和主题记忆。克隆后可以直接开发，无需另行下载组件库源码。

| 浅色模式 | 深色模式 |
| :---: | :---: |
| ![浅色主题下的首页](images/light.png) | ![深色主题下的首页](images/dark.png) |

## 快速启动

准备 Node.js 24、npm 和 Git。首次安装需要访问 npm、GitHub Releases 和 Electron 下载服务。

```sh
git clone https://github.com/dddffzczxczd/kitavilo-project.git my-app
cd my-app
npm ci
npm run dev
```

在首页点击「外观设置」，试试切换主题和收起侧栏。重启后会恢复主题，侧栏折叠状态只在当前窗口有效。

## 改成自己的应用

关闭开发窗口，在项目根目录执行以下命令。把 `my-app` 换成唯一的小写包名，把「我的应用」换成窗口标题。

```sh
npm pkg set name=my-app productName="我的应用"
npm install --package-lock-only
npm run dev
```

`name` 决定本地数据目录，例如 Windows 的 `%APPDATA%\my-app`。修改后会使用新的目录，原有偏好不会自动迁移。`productName` 控制窗口标题和应用内显示名称。

通过 Git 克隆时，`origin` 默认指向模板仓库。向自己的仓库提交前，先运行 `git remote -v` 核对地址，再用 `git remote set-url origin <自己的仓库地址>` 替换远端。

## 从哪里开始改

| 目标 | 文件 | 修改位置 |
| --- | --- | --- |
| 替换首页 | [Home.tsx](src/renderer/src/Home.tsx) | 用业务内容替换欢迎区，保留需要的导航回调 |
| 增加页面 | [App.tsx](src/renderer/src/App.tsx) | 在 `items` 添加唯一的 `id`、标签和图标，并在 `main` 中按 `active` 渲染对应页面 |
| 修改外观 | [style.css](src/renderer/src/style.css) | 调整页面布局和间距 |
| 恢复主题 | [index.tsx](src/renderer/src/index.tsx) | 在首次渲染前读取已保存的主题 |
| 调整窗口 | [主进程入口](src/main/index.ts) | 设置初始尺寸、最小尺寸和单实例行为 |
| 调整构建 | [electron.vite.config.ts](electron.vite.config.ts) | 配置标题注入、React 去重和构建选项 |
| 修改回归检查 | [smoke.cjs](smoke.cjs) | 菜单、按钮或页面文字变化时，同步更新对应断言 |

渲染进程默认启用沙箱与上下文隔离，关闭 Node.js 集成。需要文件或系统能力时，在主进程处理操作，通过 preload 只暴露所需接口。

## 开发与验证

在项目根目录执行命令。切换开发版和构建版前先关闭已有窗口，避免单实例机制把焦点切回旧窗口。

| 命令 | 用途 |
| --- | --- |
| `npm ci` | 按锁文件重新安装依赖 |
| `npm run dev` | 启动开发窗口 |
| `npm run check` | 只检查 TypeScript 类型 |
| `npm test` | 构建后验证导航、Tab 顺序、侧栏、主题和 840 × 620 最小布局 |
| `npm run build` | 检查类型并构建到 `out/`，不生成安装程序 |
| `npm start` | 启动上一次构建的应用 |

## 界面开发规范

安装依赖后，阅读 `node_modules/kitavilo-ui/README.md` 的「应用界面开发规范」。规范与组件版本一起锁定，更新组件时同步更新。也可以[在线查看最新版](https://github.com/dddffzczxczd/kitavilo-ui#应用界面开发规范)。

根目录的 `AGENTS.md` 提醒 Codex 在开发界面前读取已安装的规范和 `node_modules/kitavilo-ui/dist/types/index.d.ts`，优先复用现有组件。更新成功后，脚本只在缺少入口时追加一次「Kitavilo UI 组件复用」段落。不会改写原有内容，也不会替换已存在的入口。首次添加后请重新开启 Codex 会话。

旧项目的更新脚本不会随 npm 依赖升级。只需把[模板 AGENTS.md](./AGENTS.md) 的内容追加到原文件一次，或将[更新脚本](./update-ui.mjs) 的变更合并到本项目。已有自定义规则时保留原文。之后照常运行更新命令。

## 更新组件库

模板通过带版本号的 [GitHub Release](https://github.com/dddffzczxczd/kitavilo-ui/releases) 安装组件库。应用启动时不会自动更新。要升级到最新正式版，运行以下命令。

```sh
npm run update:ui
npm test
```

也可以指定版本，例如回退到 `0.1.0`。版本号不带 `v` 前缀。

```sh
npm run update:ui -- 0.1.0
npm test
```

检查通过后一起提交 `package.json`、`package-lock.json` 和首次新增或追加的 `AGENTS.md`。更新命令不会修改模板页面和窗口代码。

## 常见问题

- **安装卡在下载阶段**。查看终端报错中的下载地址。npm 源可用时，GitHub 附件或 Electron 二进制文件仍可能下载失败。恢复访问后重新运行 `npm ci`。
- **修改后仍看到旧页面**。开发时使用 `npm run dev`。如果用 `npm start`，先关闭旧窗口并重新执行 `npm run build`。
- **只想给已有应用加控件**。直接按照 [Kitavilo UI 安装说明](https://github.com/dddffzczxczd/kitavilo-ui) 接入即可。
