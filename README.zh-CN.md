[English](README.md) | 简体中文

# Bloub 桌面宠物

一只住在 DeepSeek Harness 界面里的 Bloub 桌宠：可以拖动、可以摸，专注时陪你工作，休息时打盹，还带着一个 25/5 番茄钟。

默认形象是紫色**云朵**，搭配**全息贴纸**材质。

本插件基于 [AwA.Bloub](https://github.com/AwAUI/AwA.Bloub) 的造型、配色、表情和动作参数，使用浏览器 Canvas 独立渲染。它通过 `shell.overlay` 悬浮在 DSH 界面上，**不会替换** DSH 的品牌、logo、状态图标或任何既有界面。

> **项目关系**：这是一个独立的第三方插件，不是 AwAUI / AwA.Bloub 官方仓库的一部分，也未获得其维护者背书。`AwA.Bloub` 和 `Bloub` 的名称仅用于说明来源；完整代码来源审计和许可证见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 怎么玩

- **拖动**：按住宠物拖到界面内任意位置；松开后位置会保留，窗口缩放或切换全屏时也会保持在相同的相对位置。
- **点击**：宠物会随机做跳起、大笑、眨眼、点头、歪头、惊讶等动作，并冒出对话气泡；再点一下还有爱心。
- **右键或右上角小按钮**：打开「小衣橱」，可以切换造型（云朵 / 章鱼 / 幽灵 / 圆角方）、材质（毛绒 / 扁平 / 全息贴纸 / LED 点阵）和配色。
- **番茄钟**：点宠物下方的 `25:00` 胶囊打开番茄钟面板，开始 25 分钟专注，随后休息 5 分钟。专注时宠物会进入敲键盘的工作状态，休息时会变得困倦。
- **键盘**：`Tab` 聚焦宠物后，`Enter` 或空格触发互动；`Esc` 关闭小衣橱。

计时胶囊常驻在宠物下方，显示当前阶段的时间和状态；点击它可直接打开番茄钟面板。

## 番茄钟

- 专注 25 分钟，休息 5 分钟；专注完成后切换到“休息待开始”，需要点“开始休息”才会进入休息，不会自动开始。
- 支持开始、暂停、继续、重置，以及当日完成的番茄计数。
- 计时使用时间戳，不依赖页面每秒累积；刷新页面或重新打开界面后会恢复进度。如果计时在页面关闭期间结束，下次打开时会结算并切换阶段。
- 番茄钟只在 DeepSeek Harness 的 Web 界面打开期间可靠提醒；它不发送系统通知、不发声音、不访问网络。

## 数据与隐私

在浏览器允许 `localStorage` 时，状态会保存在当前浏览器中（键前缀为 `dsh-awa-bloub-pet:v1`）：宠物位置、外观偏好、番茄钟进度和欢迎提示是否看过。插件不包含网络请求，不读取会话内容，不向任何地方发送数据。停用或移除插件后，桌宠立即消失；浏览器本地数据仍会保留，方便再次启用时恢复。

## 安装与停用

从 npm 安装：

```sh
dsh plugin --profile web add dsh-awa-bloub-pet
```

也可以直接从 GitHub 安装：

```sh
dsh plugin --profile web add github:xia-shang/dsh-awa-bloub-pet
```

如果你使用其他 profile，把 `web` 换成对应名称即可。安装后重启 `dsh web`（或在插件生效后刷新 Web 界面），桌宠会出现在右下角；无需新建会话，新会话中同样可见。

仓库地址：<https://github.com/xia-shang/dsh-awa-bloub-pet>

npm 包地址：<https://www.npmjs.com/package/dsh-awa-bloub-pet>

也可以在 DSH 插件管理器中从本地目录安装。停用插件行或移除 bundle 即可移除桌宠。

## 实现说明

- 使用 DSH Client 的 `shell.overlay` slot；整个悬浮层默认点击穿透，只有宠物、气泡、计时胶囊和小衣橱接收指针事件。
- 没有引入第三方运行时依赖，也没有额外构建步骤；`client.js` 即浏览器模块。
- 造型轮廓来自 AwA.Bloub 的 512 点径向采样；动作时长和相位参考其 `BuiltInStates` / `BuiltInActions`。
- 材质为 Web 端的重新实现：`Plush` 使用内外两层绒毛笔触与渐变，`Sticker` 使用全息渐变和模切白边，`Matrix` 使用点阵与发光眼睛，并非 GPU 着色器的逐像素移植。
- 遵循系统的“减少动态效果”设置：待机呼吸、毛发摆动、全息闪烁和光标跟随会静止，点击动作和计时状态仍会响应。
- 当前提供 4 种造型、4 种材质和 6 种配色，而不是 AwA.Bloub 全量 14 造型 / 11 配色 / 4 材质。

## 致谢

特别感谢这两个开源项目：

- **[AwA.Bloub](https://github.com/AwAUI/AwA.Bloub)**：提供了完整的 Bloub 造型轮廓、配色、表情、动作编排和动画时序。本插件的造型与行为参数直接学习并改编自它的源码。
- **[Bloub](https://github.com/meowsora/bloub)**（MeowSora）：创作了 Bloub 这个富有表现力的 AI agent 形象，以及原始的形状设计、动画编排与着色器模型。没有这个设计，就没有这只桌宠。

也感谢所有上游贡献者，以及 DeepSeek Harness 提供的 `shell.overlay` 等客户端扩展能力，让桌宠可以作为独立悬浮层出现，而不干扰原生界面。

## 参与贡献

欢迎提交 issue 和 Pull Request，中文、英文都可以。小修复、文档和翻译改进，和新增功能一样欢迎。

- **问题反馈 / 功能建议**：请在 issue 中说明预期行为、实际结果和复现步骤；如果方便，附上 DSH 版本、浏览器，以及截图或简短录屏。
- **Pull Request**：请保持改动聚焦，说明用户可见的变化，并在提交前运行 `node --check client.js`、在 DSH 中验证相关行为。修改可见文案时，请同步更新 `locale/en.json` 和 `locale/zh.json`；行为或使用方式变化时，请同步更新中英文 README。
- **代码与素材**：只提交你有权分享的内容，并保持 `THIRD_PARTY_NOTICES.md` 中的第三方署名准确。
- 本插件是独立项目；与插件本身相关的问题请在本项目的 issue 区反馈，不要提交到上游 AwA.Bloub 仓库。

## 许可

插件代码采用 MIT License；从 AwA.Bloub（及其上游 meowsora/bloub）复制或改编的具体内容、许可证全文和署名见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 与 [licenses/AwA.Bloub.LICENSE](licenses/AwA.Bloub.LICENSE)。
