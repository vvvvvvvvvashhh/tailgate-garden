# 制作来源与第三方许可

## 模型

三维资产以 **Tripo** 生成与绑定的模型为主。游戏的 [177 份模型记录](game/Tripo素材清单.json) 和影片的 [15 份记录](game/cinema/cast/来源.json) 包含文件名、生成参数或衍生关系。引擎直接读本地文件，不需要账号、链接、API 密钥或在线生成。公开清单省略了平台任务编号。模型自带的来源标识保留在 GLB 内。

## 光照与地表

下面六组资源来自 [Poly Haven，CC0](https://polyhaven.com/license)。项目自身的非商用条款不限制这些独立 CC0 资源。

| 文件前缀 | 资源 |
| --- | --- |
| day | [Kloppenheim 05 Pure Sky](https://polyhaven.com/a/kloppenheim_05_puresky) |
| eve | [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky) |
| road | [Asphalt 01](https://polyhaven.com/a/asphalt_01) |
| tile | [Pavement 01](https://polyhaven.com/a/pavement_01) |
| grass | [Grass Path 3](https://polyhaven.com/a/grass_path_3) |
| wood | [Weathered Planks](https://polyhaven.com/a/weathered_planks) |

## 运行时与开发工具

- 游戏使用 [Three.js](https://github.com/mrdoob/three.js) 和随它分发的 [meshoptimizer 解码器](https://github.com/zeux/meshoptimizer)。两者的 MIT 版权与许可见 [运行时许可](THIRD_PARTY-LICENSES.txt)，随打包游戏一起保留。
- [esbuild](https://github.com/evanw/esbuild) 和 [Playwright Core](https://github.com/microsoft/playwright) 是本地构建与测试依赖。它们由 npm 安装，开发者自行准备浏览器与可选的 FFmpeg、Python 环境。
- 先期美术提案含 AI 辅助生成的概念图。场景与演出由 Three.js 绘制。原宣传片英文招牌使用本机 Showcard Gothic 制作，发布工程使用单独绘制的几何字形。仓库不分发系统字体或由原字体导出的字形库。
