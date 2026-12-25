# 灵坞 LingDock 品牌升级（0.13.0）

`dsh-desktop` 从 0.13.0 起统一更名为 **灵坞 LingDock**，仓库同步更名为 `lingdawork/lingdock`。当前仍处于验证阶段，不做旧名兼容、旧数据目录迁移或双实例兼容，所有展示名与技术标识一次性统一到 `LingDock / lingdock`。

## 命名

| 项目 | 取值 |
| --- | --- |
| 中文名 | 灵坞 |
| 英文名 | LingDock |
| 备选英文名 | LingDaDock（仅品牌规范必须带 LingDa 前缀时使用） |
| GitHub / Gitee 仓库 | `lingdawork/lingdock` |
| 代码与包前缀 | `lingdock` / `lingdock-*` |
| 应用标识 | `ai.lingda.lingdock.desktop`（开发包 `.dev`） |

`dsh-dock` 不采用：npm 上已有 `wycto/dsh-dock`，且 `dsh-` 前缀容易被当成 DSH 插件。

## 统一范围

- 对外可见品牌：README、首次启动引导、窗口与托盘显示名、恢复提示、发布说明与 GitHub Release 标题、Windows 代码签名显示元数据。
- 仓库与包元数据：`package.json` 的 `name`、`version`、描述、仓库地址、关键词与发布仓库；内部工作区包统一为 `packages/lingdock-*` 与 `lingdock-*` 依赖名，`package-lock.json` 同步更新。
- 更新源：`src/main/update/update-config.ts` 使用 `https://github.com/lingdawork/lingdock/releases/latest/download/`。
- 应用显示名：`lingdockIdentity.productName` 与 `extraMetadata.productName` 为 `灵坞 LingDock`；构建 `productName` 为 `LingDock`，开发包为 `LingDock Dev`。
- 应用标识与产物：`build.appId` 为 `ai.lingda.lingdock.desktop`，开发包为 `ai.lingda.lingdock.desktop.dev`；安装包/归档前缀为 `lingdock-*` / `lingdock-dev-*`；Linux 可执行文件名为 `lingdock` / `lingdock-dev`。
- 运行与构建标识：用户数据目录为 `lingdock` / `lingdock-dev`；应用协议为 `lingdock://`；补丁文件为 `build/lingdock*.patch.yml`；环境变量、Cookie、DOM 全局对象与样式类统一使用 `LINGDOCK_*`、`lingdock-session`、`lingdock*`。
- 鸿蒙 M0 分支 `feat/lingdock-m0` 的包名、appId、bundle、native bridge 与 node-host 标识同步统一到 `LingDock / lingdock`。

## 验证阶段约定

- 不保留旧用户数据迁移；切换后使用全新的 `lingdock` 数据目录。
- 不保留旧协议、旧包名与旧环境变量兼容层。
- 发布前以全新安装重新验证安装、启动、更新与数据读写链路。

## 后续

1. 仓库已在 GitHub 与 Gitee 更名为 `lingdock`，双远端分支已同步。
2. 主分支与 `feat/lingdock-m0` 已完成全量命名统一，CI 与全新环境实机验证通过后再发布。
3. 历史文档 `docs/history/`、`docs/upstream-reference/` 作为存档保留原貌，不代表当前命名。
