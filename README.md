# 车尾花园 · Tailgate Garden

作者　**[N1n3VASthR33H](https://github.com/vvvvvvvvvashhh)**

**坐进皮卡后斗，赶在日落前把最后一颗种子送回水塔。** 车会自己转弯，你来守住车尾。打掉购物车的轮子，试试让它横着扫倒一排追兵。

[下载完整工程 ZIP](https://github.com/vvvvvvvvvashhh/tailgate-garden/archive/refs/heads/main.zip)　·　[成品发布页](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases)　·　[查找 3D 模型](资产索引.csv)　·　[重拍宣传片](工程/cinema/README.md)　·　[游戏原声](工程/score.js)

![《最后一滴露水》宣传片海报](宣传片/Tailgate_Garden_Poster.jpg)

**Tailgate Garden** is a first-person Three.js rail shooter. Defend a moving pickup truck with three potted plants. The game runs offline in desktop Chrome or Edge. The interface is in Chinese. To play from source, run the three commands below and open **开始游戏.html**. The source archive includes every model needed to build the game. Original code is MIT. Project media may be used, modified and shared non-commercially in this game and its derivatives with credit. See [asset terms](ASSETS-LICENSE.md).

## 先开一局

下载[完整工程](https://github.com/vvvvvvvvvashhh/tailgate-garden/archive/refs/heads/main.zip)，解压后按[下面的步骤](#在这个版本上接着做)构建，双击根目录的 **开始游戏.html**。如果手里已有 **Tailgate-Garden-Play.zip**，可以直接解压游玩。推荐启用硬件加速的桌面 Chrome 或 Edge，配合鼠标横屏游玩。只带走这一份 HTML 也能离线玩，不需要服务器、Tripo 账号或 API 密钥。

- 第一次玩选「闪电巡游」。每个街区先追车 35 秒，再挑战首领。「环镇长途」有 18 段，基准战斗时间约一小时。补给站可以换盆。
- 左盆持续收集花露，中盆由你瞄准，右盆自动迎击。按住左键开火，右键或空格震退，Q 修车，P 或 Esc 暂停，F 全屏。先打首领的黄环，再攻红环。
- 存档跟随浏览器和本地路径。画面卡顿时切换「流畅」，设置中还能减轻车斗颠簸。

| 晴天门廊 · 实机 | 月下水塔 · 实机 |
| --- | --- |
| ![晴天街景](实机画面/1A.jpg) | ![月下水塔](实机画面/6B.jpg) |

## 在这个版本上接着做

准备 Node.js 20 或更新版本。从仓库根目录运行以下命令，Windows PowerShell 遇到脚本限制时可用 `npm.cmd`。

```sh
cd 工程
npm ci
npm run build
```

根目录会生成 **开始游戏.html** 和 **兜风电台.html**。首次安装依赖要联网，游戏运行时无需联网。工程包含素材原件和紧凑版，不用先下载 Releases。修改游戏模型或路面贴图后，构建器会检测内容变化并回退到原件。安装带 WebP 编码的 FFmpeg 后执行 `npm run optimize` 可刷新紧凑版并重新打包。

| 想做什么 | 从这里开始 |
| --- | --- |
| 加追兵、调波次 | [追兵图鉴](工程/roster.js) · [街区与敌人牌组](工程/plan.js) · [战斗](工程/combat.js) · [首领攻击](工程/attacks.js) |
| 改植物和道具 | [植物与道具表](工程/catalog.js) · [模型映射](工程/assets.js) · [车斗](工程/bed.js) · [第一人称机位](工程/cockpit.js) |
| 改视效和声音 | [光照](工程/lighting.js) · [路面反射](工程/reflections.js) · [特效](工程/fx.js) · [乐谱](工程/score.js) · [音效](工程/foley.js) |
| 理解整套设计 | [游戏结构](工程/游戏结构.md) · [设计准则](车尾花园_设计/01_设计准则.md) · [概念提案](车尾花园_美术提案) · [实机截图](实机画面) |
| 重拍《最后一滴露水》 | [拍摄指南](工程/cinema/README.md) · [镜头表](工程/cinema/镜头表.md) · [角色表情](工程/cinema/expression.js) · [时间线](工程/cinema/timeline.js) |

### 想先看模型或听原声

完成安装后，在 `工程` 目录运行 `npm run viewer`，双击仓库根目录新生成的 **预览模型.html**。选择 **工程** 文件夹即可浏览全部源 GLB。按“带动画”可筛出 29 个文件。若要试听或导出配乐，运行 `npm run build` 后打开 **兜风电台.html**，或者安装 FFmpeg 后执行 `node album.mjs`，MP3 会写入 `工程/ost`。

成品统一放在 [Releases](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases)。查找游戏请选择 **Play**，源素材和预览页选 **Assets**，宣传片及放映厅选 **Cinema**，游戏与影片原声选 **Music**。发布页尚未列出对应文件时，可以直接使用上面的源码和构建命令。

### 如何找模型

[资产索引](资产索引.csv) 可按中文名、用途、文件 ID 和动画剪辑数筛选。所有文件都在本机读取。有些名称对应不止一个版本，索引中的路径能区分原型、绑定版与影片版。

| 资产目录 | 内容 | 大小 |
| --- | --- | ---: |
| [游戏原件](工程/models) · [Tripo 记录](工程/Tripo素材清单.json) | 152 个基础模型及 25 个绑定版本 | 69.50 MB |
| [影片原件](工程/cinema/cast) · [Tripo 记录](工程/cinema/cast/来源.json) | 7 个新增模型及 8 个高精度重导出版本 | 59.96 MB |
| [环境](工程/surfaces) | 2 张 HDR 和 8 张地表材质贴图 | 11.07 MB |
| [紧凑版](工程/compact) | 108 个 GLB 和 8 张 WebP，来自以上原件 | 20.19 MB |

**192 份源 GLB 中有 29 份含动画。** 游戏和影片有同名文件，合并目录时请保留路径。素材压缩包内的原件与仓库相同。部分 GLB 用到 Meshopt，查看器需要支持相应扩展。体积按十进制计算。

### 开发与测试

在 `工程` 目录运行。浏览器测试默认寻找 Windows 常见安装路径，其他环境可把 `CHROME_PATH` 指向本机的 Chrome 或 Chromium 可执行文件。

| 命令 | 用途 |
| --- | --- |
| `npm run viewer` | 生成离线模型预览页，附带一个可播放的轮滑追兵示例 |
| `npm run assets` | 重建资产索引，读取 GLB 元数据并计算 SHA-256 |
| `npm test` | 构建并测试离线入口、射击、暂停和恢复 |
| `npm run test:audio` | 检查合成曲目与音效 |
| `npm run test:radio` | 在构建后检查电台切歌和播放 |
| `npm run test:tour` | 生成开发版本并测试行程 |
| `npm run trailer:still` | 用影片的三维片场渲染返家镜头的一帧 |

影片使用独立的演出、布光和多重采样。实时游戏画面请看上面的两张截图或 Play 包中的 40 秒实机演示。想使用放映厅、播放三版影片或浏览剧照，请完整解压 Cinema 包。仓库不包含视频底片与构建缓存。

## 授权

- [MIT](LICENSE) 适用于本项目的原创程序代码。
- [项目素材许可](ASSETS-LICENSE.md) 允许在《车尾花园》及其衍生版本中非商业使用、修改和分享项目美术与音频，并注明来源。该许可同样适用于模型、动画和渲染成品。
- [第三方内容](THIRD_PARTY.md) 保留各自的许可，包括 Poly Haven 的 CC0 环境资源。三维模型使用 Tripo 制作。

建议署名为「素材来自《车尾花园 · Tailgate Garden》，作者 N1n3VASthR33H。三维模型使用 Tripo 制作。[原项目](https://github.com/vvvvvvvvvashhh/tailgate-garden)」。
