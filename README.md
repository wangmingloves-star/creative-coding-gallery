# 海风与星弦

五个可以在浏览器里打开的小作品。下载对应的 HTML 文件，双击即可离线体验。想听配乐时，点击画面里的声音按钮。

| 作品 | 打开文件 | 看点与玩法 |
| --- | --- | --- |
| 借风去海边 | [借风去海边.html](借风去海边.html) | 点击让鹈鹕乘风飞高，按 T 切换月夜，按 S 保存画面。 |
| 鹈鹕的海岸骑行 | [index.html](index.html) | 沿木栈道追落日。 |
| 像素海岸骑行 | [pixel.html](pixel.html) | 看像素小岛与浪花。 |
| Coast Drive | [Coastline/index.html](Coastline/index.html) | 用方向键开车，按 T 切换光照。[操作说明](Coastline/README.md) |
| 星弦 | [Astra/星弦.html](Astra/星弦.html) | 划过琴弦，或用数字键 1–7 演奏。[制作说明](Astra/README.md) |

## 下载源码

仓库保留源码、可直接运行的网页和构建骑行动画用的两张 PNG。视频、音频文件和测试截图可在本地生成。

```sh
git clone https://github.com/wangmingloves-star/creative-coding-gallery.git
cd creative-coding-gallery
```

## 修改动画

在项目根目录运行 `node Breeze/build.js` 可重新生成《借风去海边》。两个骑行版本分别由 `node build.js` 和 `node pixel/build.js` 生成。

如需录制像素动画，先在根目录运行 `node pixel/record.js` 生成配乐，再运行 `python pixel/video.py`。录制需要 Playwright、Chrome 和 FFmpeg。
