# 芽芽大冒险

一款可用触屏或键盘游玩的像素解谜游戏。陪芽芽穿过山谷、工坊和星河，在 30 章、300 关中收集 900 颗星星。

[在线游玩](https://yaya-sprout-adventure.happypigeon32.chatgpt.site) · [操作和关卡说明](src/README.md)

## 快速开始

| 文件 | 用法 |
| --- | --- |
| [dist/Sprout.html](dist/Sprout.html) | 在 GitHub 文件页下载原始文件，用浏览器打开即可离线游玩，全部关卡、音效代码和字体均已内嵌。 |
| [dist/Sprout-source.zip](dist/Sprout-source.zip) | 下载并解压，打开 `Sprout/index.html`，或将 `Sprout/` 中的内容部署到静态网站。 |
| [src/](src/) | 可编辑源码、字体和字体授权文件。直接打开 `src/index.html` 即可运行。 |
| [build.py](build.py) | 用 Python 标准库生成和校验两个打包文件。 |

存档仅保存在当前浏览器。原网址、其他域名和本地文件的进度可能各自独立。仓库中没有玩家存档。

## 修改与打包

修改 `src/` 后，在仓库根目录使用 Python 3.9 或更新版本运行以下命令。

```sh
python3 build.py
python3 build.py --check
```

第一条命令更新 `dist/`，第二条校验离线版与源码是否一致，并逐个核对压缩包中的文件。提交时一并提交更新后的产物。新增按需加载的章节文件时，请同步更新 `build.py` 中的 `PACKS`。

网页版从第 101 关起按需加载章节，离线版包含全部 300 关。游戏使用的像素字体为 Fusion Pixel Font 子集，授权信息见 [OFL.txt](src/OFL.txt) 和 [LICENSES](src/LICENSES/)。
