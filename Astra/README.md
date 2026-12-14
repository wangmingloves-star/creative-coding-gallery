# 星弦 · GPT-6.3 Astra

[打开七弦星空琴](星弦.html)　影片和配乐可以按下方说明在本机生成。

影片以“星星会唱歌吗？”为起点，用图像分析、编程和交互设计把七颗星变成一件乐器。片长 30 秒，横屏 16∶9，60 帧每秒。中文动效字幕配原创立体声音乐，无旁白。

在浏览器中单独打开 `星弦.html`，点击“演奏星弦”可听到影片第 15 秒开始的主旋律。也可以点星星、划过琴弦，或按数字键 1–7。这个文件可以独立离线使用。

## 创作说明

七颗星的位置和音高是为短片设计的。星等、距离和真实天体观测数据没有参与配乐。画面是创意演示，模型名称及能力介绍参考 [OpenAI 的 GPT-6.3 Astra 介绍](https://openai.com/index/introducing-gpt-6-3-astra/)和 [ChatGPT 发布说明](https://help.openai.com/en/articles/6825453-chatgpt-release-notes)。

## 在本机重新渲染

`score_notes.json` 保存音序，`soundtrack.py` 合成配乐。动画由 `film.py`、`typeface.py`、`graphics.py` 和同目录着色器生成。使用本机 Windows、OpenGL、Python、FFmpeg 和系统字体。以下命令在本目录执行，重新合成音乐会更新 `score.wav`。

```powershell
python soundtrack.py
python film.py --width 3840 --fps 60 --nvenc --out Astra-render.mp4
python verify.py Astra-render.mp4
```

只看关键帧可运行 `python film.py --width 1280 --preview 2 5 9 13 17 22 27`，预览图保存在 `proof` 目录。
