# 人生刻度

一个严肃、克制的个人重要历史时刻微信小程序。用户通过微信登录后，只能管理自己的生命事件，数据保存在微信云开发数据库。

## 第一版范围

- 多用户微信登录
- 云数据库保存用户资料和历史时刻
- 时间轴展示个人重要时刻
- 新增、编辑、删除时刻
- 5 档重要程度
- 不支持图片和视频
- 默认不公开分享
- 生日可跳过；填写后，每个事件会统计发生时年龄
- 支持事件序列，自动统计“第几次获得成就 / 第几次发生某个事件”
- 人生概览
- 人生地图文字版
- 年度回顾

## 云开发准备

1. 在微信开发者工具中打开本项目。
2. 开通云开发，并创建云环境。
3. 修改 `app.js` 里的 `env` 为你的云环境 ID。
4. 部署 `cloudfunctions/login` 云函数。
5. 创建数据库集合：
   - `users`
   - `moments`

建议数据库权限先设置为“仅创建者可读写”，保证每个用户只能访问自己的数据。

## 数据结构

`users`

```js
{
  _openid: "微信用户 openid",
  nickName: "用户昵称",
  birthday: "1995-01-01",
  signature: "人生由一个个刻度组成",
  createdAt: Date,
  updatedAt: Date
}
```

`moments`

```js
{
  _openid: "微信用户 openid",
  title: "第一次来到北京",
  date: "2018-09-01",
  location: "北京",
  description: "那一天是人生阶段变化的开始。",
  tags: ["转折", "城市", "成长"],
  occurrenceName: "来到新城市",
  importance: 5,
  isMilestone: true,
  createdAt: Date,
  updatedAt: Date
}
```
