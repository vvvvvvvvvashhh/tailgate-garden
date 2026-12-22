# 车尾花园 · Tailgate Garden

[English](README.md) · **简体中文**　 /　 作者 **[N1n3VASthR33H](https://github.com/vvvvvvvvvashhh)**

**坐进皮卡后斗，赶在日落前把最后一颗种子送回水塔。** 车会自己转弯，你来守住车尾。打掉购物车的轮子，试试让它横着扫倒一排追兵。

**[下载游戏](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Play.zip)　·　[宣传片](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Cinema.zip)　·　[3D 素材](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Assets.zip)　·　[原声](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Music.zip)　·　[源码 ZIP](https://github.com/vvvvvvvvvashhh/tailgate-garden/archive/refs/heads/main.zip)**

[![《最后一滴露水》宣传片海报](trailer/Tailgate_Garden_Poster.jpg)](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/tag/v1.0.0)

## 先开一局

《车尾花园》是用 Three.js 制作的第一人称街机射击游戏。完整解压 **Play** 包，用桌面版 Chrome 或 Edge 双击 **开始游戏.html** 即可离线玩。第一次推荐「闪电巡游」，六个街区各有 35 秒追车和一场首领战。「环镇长途」有 18 段，基准战斗时间约一小时。

左盆持续收集花露，中盆由你瞄准，右盆自动迎击。补给站可以换盆。打首领先拆两个黄环，再攻红环。

| 操作 | 效果 |
| --- | --- |
| 移动鼠标，按住左键 | 瞄准射击 |
| 右键或空格 | 震退近敌并清除飞弹 |
| Q | 修车 |
| Esc 或 P · F · M | 暂停 · 全屏 · 静音 |

存档跟随浏览器和本地路径。画面卡顿时切换「流畅」，设置里也能减轻车斗颠簸。

| 晴天门廊 · 实机 | 月下水塔 · 实机 |
| --- | --- |
| ![晴天街景](screenshots/1A.jpg) | ![月下水塔](screenshots/6B.jpg) |

## 下载内容

| 下载包 | 内容 | 大小 |
| --- | --- | ---: |
| [Play](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Play.zip) | 离线游戏、兜风电台、66 项图鉴和 40 秒实机演示 | 64.94 MB |
| [Assets](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Assets.zip) | 192 个 Tripo 源 GLB、10 张环境贴图、索引与离线预览页 | 135.66 MB |
| [Cinema](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Cinema.zip) | 《最后一滴露水》1080p60 正片、30 帧轻量版、30 秒首领战、剧照与放映厅 | 390.01 MB |
| [Music](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Music.zip) | 8 首游戏曲目、独立影片配乐和完整立体声混音 | 55.22 MB |

[版本说明](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/tag/v1.0.0) · [SHA-256](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/SHA256SUMS.txt)　宣传片使用独立的演出、布光和离线采样。上方截图与 Play 包中的实机演示可以看到游戏的实时画面。

## 从源码构建

准备 Node.js 20 或更新版本。在[源码包](https://github.com/vvvvvvvvvashhh/tailgate-garden/archive/refs/heads/main.zip)解压后的仓库根目录运行以下命令。Windows PowerShell 遇到脚本限制时可用 `npm.cmd`。

```sh
cd game
npm ci
npm run build
```

构建后在仓库根目录双击 **开始游戏.html** 或 **兜风电台.html**。首次安装依赖要联网，游戏离线运行。源码已经包含原件和紧凑版，无需 Tripo 账号、密钥或额外的素材下载。

### 查看模型

执行 `npm run viewer`，双击根目录的 **预览模型.html**，选择 **game** 文件夹即可浏览。勾选「带动画」可筛出 29 个动画文件，也可单独拖入 GLB。已经发布的 v1.0.0 Assets 压缩包中，这个文件夹叫 **工程**。

[资产索引](资产索引.csv) 列出了中文名、文件 ID、路径、动画数量和 SHA-256。部分角色有多个版本，保留游戏与影片目录可以避免同名模型互相覆盖。

| 资产目录 | 内容 | 大小 |
| --- | --- | ---: |
| [game/models](game/models) · [制作记录](game/Tripo素材清单.json) | 152 个基础模型和 25 个绑定版本 | 69.50 MB |
| [game/cinema/cast](game/cinema/cast) · [制作记录](game/cinema/cast/来源.json) | 7 个新增模型和 8 份高精度重导出 | 59.96 MB |
| [game/surfaces](game/surfaces) | 2 张 HDR 和 8 张地表材质贴图 | 11.07 MB |
| [game/compact](game/compact) | 108 个压缩 GLB 和 8 张 WebP 衍生版本 | 20.19 MB |

修改模型或地表贴图后，构建器会检测变化并回退到原件。安装带 WebP 编码功能的 FFmpeg 后，运行 `npm run optimize` 可刷新紧凑版。部分 GLB 需要查看器支持 Meshopt。

### 从哪里开始改

| 内容 | 入口 |
| --- | --- |
| 追兵与首领 | [roster.js](game/roster.js) · [plan.js](game/plan.js) · [combat.js](game/combat.js) · [attacks.js](game/attacks.js) |
| 植物和车斗 | [catalog.js](game/catalog.js) · [assets.js](game/assets.js) · [bed.js](game/bed.js) · [cockpit.js](game/cockpit.js) |
| 光照、特效和声音 | [lighting.js](game/lighting.js) · [reflections.js](game/reflections.js) · [fx.js](game/fx.js) · [score.js](game/score.js) · [foley.js](game/foley.js) |
| 设计与美术 | [游戏结构](game/游戏结构.md) · [设计准则](design/01_设计准则.md) · [概念提案](concept-art) · [实机画面](screenshots) |
| 宣传片《最后一滴露水》 | [拍摄指南](game/cinema/README.md) · [镜头表](game/cinema/镜头表.md) · [expression.js](game/cinema/expression.js) · [timeline.js](game/cinema/timeline.js) |

### 测试和制作工具

在 `game/` 下运行。浏览器测试默认寻找 Windows 上的 Chrome，其他环境可将 `CHROME_PATH` 指向本机 Chrome 或 Chromium 的可执行文件。

| 命令 | 用途 |
| --- | --- |
| `npm run assets` | 重建素材索引和校验值 |
| `npm test` | 构建并检查开局、射击、暂停与恢复 |
| `npm run test:tour` | 模拟长途行程和检查点恢复 |
| `npm run test:audio` | 检查合成配乐和音效 |
| `npm run test:radio` | 构建后检查电台切歌与播放 |
| `npm run trailer:still` | 渲染返家镜头的一帧 |
| `node album.mjs` | 使用 FFmpeg 将曲目导出到 `game/ost/` |

## 授权和署名

原创代码采用 [MIT 许可](LICENSE)。模型、美术、动画和音频允许**在本项目及衍生版本中非商业使用、修改和分享，并注明来源**。详见[素材许可](ASSETS-LICENSE.md)与[第三方说明](THIRD_PARTY.md)。Poly Haven 环境资源保留其 CC0 许可。

> 素材来自[《车尾花园 · Tailgate Garden》](https://github.com/vvvvvvvvvashhh/tailgate-garden)，作者 N1n3VASthR33H。三维模型使用 Tripo 制作。
