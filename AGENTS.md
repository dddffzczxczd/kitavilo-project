<!-- kitavilo-ui:guidance -->
## Kitavilo UI 组件复用

- 在本项目开发或修改界面前，先读取 node_modules/kitavilo-ui/README.md 中的「应用界面开发规范」和 node_modules/kitavilo-ui/dist/types/index.d.ts 中的公开组件清单。更新组件库后重新读取，按需继续查看所用控件的类型声明。
- 优先从 kitavilo-ui 公开入口复用已有组件。能用现有控件、属性、插槽、回调或组合实现的界面，不要重复编写控件、样式和交互。业务逻辑留在应用层。
- 沿用主题变量，检查深浅色、窄窗口和键盘操作。遵循本项目原有规范。如依赖尚未安装或旧版缺少规范，说明缺失情况，不要猜测 API。
