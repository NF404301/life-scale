# 此生年轮 Agent Guide

## 项目定位

这是一个微信小程序，使用微信云开发保存用户资料和人生事件。项目根目录没有前端构建链或包管理脚本，主要通过微信开发者工具运行；`preview/` 是浏览器静态预览，不是生产小程序入口。

## 关键结构

- `app.js` 初始化微信云开发；上线或真机调试前必须把 `env` 从占位值改成实际云环境 ID。
- `app.json` 注册页面和 tabBar，新增页面时同时更新这里。
- `services/db.js` 是云数据库访问边界，页面不要分散直接写集合读写逻辑。
- `utils/date.js` 放日期、年龄和事件序列计算；`utils/progress.js` 放周、月、年进度计算。
- `cloudfunctions/login` 是唯一云函数，用 `wx-server-sdk` 返回当前用户 openid。
- `preview/` 复刻主要交互并使用 `localStorage`，改数据结构或主要体验时要同步静态预览。

## 数据约定

- 云数据库集合只有 `users` 和 `moments`。
- `users` 保存 `nickName`、`birthday`、`signature`、`createdAt`、`updatedAt`。
- `moments` 保存 `title`、`date`、`location`、`description`、`tags`、`occurrenceName`、`importance`、`isMilestone`、`createdAt`、`updatedAt`。
- 依赖微信云开发的创建者权限隔离用户数据；不要在客户端手写跨用户查询。

## 开发注意

- 小程序页面逻辑保持轻量，复杂计算先放进 `utils/`，云数据读写先放进 `services/db.js`。
- 新增字段时同步 `README.md` 的数据结构、`services/db.js` 的 create/update payload、相关页面表单和 `preview/script.js` 的种子数据及保存逻辑。
- 这个项目强调克制、严肃的个人档案感；UI 改动优先延续现有深色标题栏、纸色背景、金色强调和 8px 圆角。
