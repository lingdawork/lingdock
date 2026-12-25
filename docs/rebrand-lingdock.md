# 灵坞 LingDock 品牌升级（0.13.0）

`dsh-desktop` 从 0.13.0 起对外品牌升级为 **灵坞 LingDock**，仓库同步更名为 `lingdawork/lingdock`。首轮只改展示与发布身份，不改安装标识和用户数据目录，避免已有安装升级后丢会话或出现双实例数据。

## 命名

| 项目 | 取值 |
| --- | --- |
| 中文名 | 灵坞 |
| 英文名 | LingDock |
| 备选英文名 | LingDaDock（仅品牌规范必须带 LingDa 前缀时使用） |
| GitHub / Gitee 仓库 | `lingdawork/lingdock` |
| 兼容旧名 | DSH Desktop、`dsh-desktop` |

`dsh-dock` 不采用：npm 上已有 `wycto/dsh-dock`，且 `dsh-` 前缀容易被当成 DSH 插件。

## 本轮改动范围

- 对外可见品牌：README、首次启动引导、窗口与托盘显示名、恢复提示、发布说明与 GitHub Release 标题、Windows 代码签名显示元数据。
- 仓库与包元数据：`package.json` 的 `name`、`version`、描述、仓库地址、关键词与发布仓库；`package-lock.json` 顶层元数据同步。
- 更新源：`src/main/update/update-config.ts` 改为 `https://github.com/lingdawork/lingdock/releases/latest/download/`。
- 应用显示名：`dshDesktopIdentity.productName` 与 `extraMetadata.productName` 改为 `灵坞 LingDock`；构建 `productName` 改为 `LingDock`，开发包为 `LingDock Dev`。
- 应用标识与产物：`build.appId` 改为 `ai.lingda.lingdock.desktop`，开发包为 `ai.lingda.lingdock.desktop.dev`；安装包/归档前缀改为 `lingdock-*` / `lingdock-dev-*`；Linux 可执行文件名改为 `lingdock` / `lingdock-dev`。

## 有意保持不变

- 用户数据目录：仍保留 `lingda-dsh-desktop` / `lingda-dsh-desktop-dev`，避免已有安装升级后丢失会话与设置。
- 安装包与归档文件名前缀：`dsh-desktop-*` / `lingdock-dev-*`。
- Linux 可执行文件名：`dsh-desktop` / `dsh-desktop-dev`。
- 内部包名、补丁 id、协议名与目录（如 `packages/dsh-desktop-*`、`dsh-desktop://`、`build/dsh-desktop.patch.yml`）。

这些属于升级链路与运行时契约，不在首轮品牌展示改动里切换；如果后续要做彻底技术更名，需另立迁移版本，保留旧数据目录迁移与更新源过渡。

## 后续

1. 在 GitHub 与 Gitee 将仓库重命名为 `lingdock`，并更新默认分支远端。
2. `feat/lingwu-m0` 分支的展示名、包名、产物名、appId、HarmonyOS bundle 与 native bridge 标识统一到 `灵坞 / LingDock / lingdock`。
3. 等 0.13.0 打包与实机验证通过后再发布；数据目录切换需单独做迁移。