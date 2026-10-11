# 孙畅宏 · 一本关于不同身份的我的书

互动插画书式个人作品集：学生 I LEARN / 职场 I WORK / 生活 I EXPERIENCE / 下一站 WHY HERE。

- 线上地址（海外）：（待填）
- 线上地址（国内）：腾讯云 CloudBase 静态托管
- 仓库：（待填）

## 这是什么

纯静态站点，**没有构建步骤**：`index.html` + `assets/`，推上去就能访问。

```
index.html                 主页骨架（六个章节，内容由 JS 渲染）
cv.html                    可打印简历（浏览器「打印 → 另存为 PDF」）
assets/css/book.css        唯一样式表
assets/js/content.js       ★ 全部文案与文件链接（中英各一份）
assets/js/book.js          渲染 + 翻页 + 抽屉 + 灯箱 + 语言切换
assets/fonts/fonts.css     Inter / Inter Tight（base64 内嵌，断网也生效）
assets/img/                图片
assets/docs/               随站点发布的 PDF 与宣传视频
assets/files/              体积较大的原件（按需）
```

## 怎么改

- **改文案 / 数字 / 链接** → 只改 `assets/js/content.js`
- **换图片** → 用同名文件覆盖 `assets/img/` 下对应文件
- **换主色** → `assets/css/book.css` 顶部 `:root` 的 `--pink`

改完本地直接双击 `index.html` 就能看效果。

## 部署

推送到 `main` 分支后，GitHub Actions 会自动发布到 GitHub Pages。
国内访问用的是腾讯云 CloudBase 静态网站托管（同一个产物目录）。
