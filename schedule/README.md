# anton's schedule

双击 index.html 即可预览。用 VS Code 等文本编辑器打开同一个文件即可修改，无需安装依赖。

## 修改位置

- 搜索 <style> 调整布局、字体和颜色。靠后的样式可能覆盖靠前的规则。
- 搜索 class="stickers" 修改贴纸区的 SVG。
- 搜索 const schedule= 修改行程。title 用于月、周视图，detail 用于每日详情。time 留空会显示 Time TBA。
- type 的 0、1、2、3 分别对应 only anton、stage、video、event。生日另设 birthday 为 true。
- 搜索 function render() 查看日历渲染逻辑。

## 协作

源码包含行程。只分享给受邀协作者。使用独立副本时请保留原件，改完后交回 index.html。使用 Git 时请从最新版本创建分支，提交修改后发起合并请求。

提交前检查手机和桌面布局，试用 Month、Week、Day、分类筛选和日期翻页。确认 2027 年 1 月之前的日期仍然隐藏。
