# The Last Drop · 宣传片制作指南

[镜头表](镜头表.md) · [成品发布页](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases)

第一次建议在仓库的 `game` 目录运行 `npm ci`，再执行 `npm run trailer:still`。查看 `cinema/review/glance/home-033.jpg`，可先核对模型、灯光和浏览器的 WebGL 支持。片场使用本地回环地址与无头浏览器，无需连接 Tripo。默认寻找 Windows 上的 Chrome，其他环境请先设置 `CHROME_PATH` 为本机浏览器的可执行文件路径。

## 如何改镜头

- [片场资源清单](files.mjs) 与 [专用模型记录](cast/来源.json) 对应本目录的 cast 模型。片场还会加载上一级的 models、surfaces 和游戏脚本。保留仓库目录结构。
- [镜头和焦点](shoot.js)、[街区](garden.js)、[巡游](promenade.js)、[暴雨](deluge.js) 负责场景与运镜。[车队](fleet.js)、[人群](pack.js)、[面部动作](expression.js)、[司机眼神](portrait.js) 和 [雨后](afterrain.js) 负责表演。home 与 title 用 reply=1 的双人版本。
- [立体片名](sign.js) 挤出 [专为公开工程绘制的字形](title-letters.js)。原成片的字样来自本机字体，公开工程使用不同造型。更换片名时请补齐用到的字母。
- [镜头采样](lens.js)、[绘制循环](film.js) 和 [渲染脚本](roll.mjs) 负责快门、光照及调色。影片输出 1920 × 1080，16∶9 满幅。

## 拍摄与混音

以下命令从本文件所在的 `game/cinema` 目录运行，示例使用 PowerShell。完整输出需在 PATH 中安装含 libx264 的 FFmpeg、FFprobe 和 Python 3。建议在独立环境中用 `python -m pip install -r requirements.txt` 安装 Python 依赖。只渲染单帧无需安装 Python。请为原始镜头和音频分轨预留磁盘空间。

先看一帧或一组镜头。冒号后的数字是相对镜头开头的 30 Hz 剪辑单位。

```powershell
node roll.mjs proof home:14:33:65 reply=1 w=1280 n=12 fps=60 to=review/glance
node roll.mjs proof thunder:18 clash:40 bloom:36 w=1280 n=12 fps=60 to=review/duel
```

下列命令保留现成的同名底片，缺失的镜头会补拍。要另做一版，可以用新的 to 目录并检查后再调整 [成片选镜](finish.py) 中的 source 函数。最终合成只取 build/buddy 中的这两个镜头。

```powershell
node roll.mjs master 0-3 fps=60 scale=0.38 mirror=3 to=build/hd
node roll.mjs master 4-18 fps=60 scale=0.286 mirror=2 shadow=2560 to=build/hd
node roll.mjs master 19-36 gift fps=60 scale=0.347 mirror=3 shadow=3072 to=build/hd
node roll.mjs master home fps=60 reply=1 n=45 mirror=4 shadow=3584 to=build/buddy
node roll.mjs master title fps=60 reply=1 n=32 mirror=3 shadow=3072 to=build/buddy
node roll.mjs photo cover:22 w=1920 n=128 fps=60 shutter=0.164 mirror=7 format=jpg to=review/keyfinal
```

[音乐](audio/overture.py) 为每分钟 144 拍、50 小节的原创配乐。白天、暴雨、混音依次取前面生成的分轨。最后生成的 master.wav 含音乐和音效，music.wav 是单独的配乐。两者均为 48 kHz、24 位双声道。

```powershell
python audio/overture.py
python audio/roads.py
python audio/storm.py
python audio/printmix.py
```

## 合成与复核

下列合成步骤会更新同名交付物。先关闭占用同名文件的播放器。两份完整版各自从 4:4:4 底片直接转码，30 帧版按每两帧取第一帧。正式交付用 H.264 High、Rec.709、4:2:0、AAC 立体声、方形像素和 MP4 快速启动。

```powershell
python finish.py master lite music storm
Copy-Item -LiteralPath 'review/keyfinal/cover-022.jpg' -Destination '../../trailer/Tailgate_Garden_Poster.jpg'
python gallery.py
python finish.py check
python release_qc.py
python inspect_release.py
node show-test.mjs

# 可选，需要安装 Microsoft Edge
node show-test.mjs edge
node playback.mjs
```

- [质量检查](release_qc.py) 使用三份成片和最终选用的底片。比较每个画格缩至 192×108 后的平均像素偏差，检查画面相邻帧、四边和音频峰值。检查可发现常见错位和重复，无法替代对表演、焦点及穿插的逐镜观察。

- [放映厅测试](show-test.mjs) 可检查浏览器中的章节、版本切换、原声和剧照。[连续播放](playback.mjs) 结果受机器负载、显示器刷新率和解码器影响。
- 下载 [Cinema 包](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Cinema.zip) 后直接解压，打开包内的「放映厅.html」。要用仓库的放映厅检查成片，请将 MP4 和 M4A 复制到 `trailer/`，将压缩包的「剧照」目录复制为 `trailer/stills/`。仓库中的放映厅使用英文目录名。
