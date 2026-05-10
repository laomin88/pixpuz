# PixPuz 应用商店准备指南

## 26.1 撰写隐私政策

### 隐私政策内容模板

创建 `public/privacy-policy.html`:

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>隐私政策 - PixPuz</title>
  <meta name="theme-color" content="#35D6A6">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
      background: #FFF7EC;
    }
    h1 { color: #35D6A6; }
    h2 { color: #2D8B5E; margin-top: 30px; }
    ul { padding-left: 20px; }
  </style>
</head>
<body>
  <h1>隐私政策 - PixPuz</h1>
  <p>最后更新: 2025年1月</p>

  <h2>1. 信息收集</h2>
  <p>PixPuz 是一款本地运行的拼图游戏，我们不会收集、存储或传输您的任何个人信息。</p>
  <ul>
    <li><strong>照片</strong>: 您选择的照片仅在本地处理，不会上传到任何服务器</li>
    <li><strong>游戏记录</strong>: 您的最好成绩存储在本地设备上</li>
    <li><strong>设置</strong>: 音效和触感偏好设置存储在本地</li>
  </ul>

  <h2>2. 权限使用</h2>
  <ul>
    <li><strong>相机/相册</strong>: 用于选择游戏照片，照片不会离开您的设备</li>
    <li><strong>触感反馈</strong>: 提供游戏过程中的触感体验</li>
    <li><strong>网络权限</strong>: PWA 版本需要网络加载，但游戏功能可离线使用</li>
  </ul>

  <h2>3. 第三方服务</h2>
  <p>本应用不使用任何第三方分析服务、广告服务或数据追踪服务。</p>

  <h2>4. 数据安全</h2>
  <p>所有用户数据存储在本地设备上，应用删除时所有数据将一同清除。</p>

  <h2>5. 儿童隐私</h2>
  <p>本应用适合所有年龄段使用，不收集任何个人信息，特别适合儿童使用。</p>

  <h2>6. 联系我们</h2>
  <p>如有任何隐私相关问题，请联系: privacy@pixpuz.com</p>
</body>
</html>
```

## 26.2 部署隐私政策页面

### 部署到主域名

将 `privacy-policy.html` 部署到:
- https://pixpuz.com/privacy-policy.html

### 在应用中添加隐私政策链接

更新 `StartScreen.tsx`:

```tsx
<a href="/privacy-policy.html" target="_blank" className="text-gray-500 text-sm">
  隐私政策
</a>
```

## 26.3 准备应用图标 (1024x1024)

### 图标规格

**Google Play:**
- 512x512 (应用图标)
- 推荐: 1024x1024 (用于自动生成各种尺寸)

**App Store:**
- 1024x1024 (必需)

### 设计要求

- 品牌色: #35D6A6
- 简洁的 4x4 像素网格设计
- 一个珊瑚色 (#FF6B6B) 强调块
- 无文字,无透明背景
- 边缘有 10% 安全区

### 使用脚本生成图标

```bash
# 安装依赖
npm install sharp --save-dev

# 创建脚本 scripts/generate-icons.ts
```

```typescript
// scripts/generate-icons.ts
import sharp from 'sharp';

const sizes = [
  { name: 'icon-72.png', size: 72 },
  { name: 'icon-96.png', size: 96 },
  { name: 'icon-128.png', size: 128 },
  { name: 'icon-144.png', size: 144 },
  { name: 'icon-152.png', size: 152 },
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-384.png', size: 384 },
  { name: 'icon-512.png', size: 512 },
];

async function generateIcons() {
  for (const { name, size } of sizes) {
    await sharp('resources/icon.png')
      .resize(size, size)
      .toFile(`public/icons/${name}`);
  }
  console.log('Icons generated!');
}

generateIcons();
```

## 26.4 准备各尺寸截图

### Google Play (必需)

| 设备类型 | 尺寸 | 数量 |
|---------|------|------|
| 手机 | 320px - 3840px (宽/高) | 至少 2 张 |
| 平板 | 320px - 3840px (宽/高) | 至少 1 张 |

### App Store (必需)

| 设备类型 | 尺寸 | 数量 |
|---------|------|------|
| iPhone 6.7" | 1290x2796 | 3 张 |
| iPhone 6.5" | 1242x2688 | 3 张 |
| iPhone 5.5" | 1242x2208 | 3 张 |
| iPad Pro 12.9" | 2048x2732 | 2 张 |
| iPad Pro 11" | 1668x2388 | 2 张 |

### 截图内容建议

1. **启动页**: "拍照或选择照片"
2. **难度选择**: "选择难度"
3. **游戏进行中**: 拼图界面
4. **完成页面**: "新纪录!"分享界面
5. **设置页面**: 音效和触感开关

## 26.5 准备预览视频 (可选)

### Google Play

- 15-30 秒
- MP4 或 WebM
- 推荐: 1920x1080 (16:9) 或 1080x1920 (9:16)

### App Store

- 15-30 秒
- M4V, MP4 或 MOV
- 推荐: 2160x3840 (iPhone 6.7" Pro Max)

### 视频内容

1. 展示完整游戏流程 (选图 → 难度 → 游戏 → 完成)
2. 突出像素化效果
3. 展示分享功能

## 26.6 编写应用名称、描述

### Google Play

**应用名称**: PixPuz - 照片像素拼图

**简短描述**:
把你的照片变成有趣的像素拼图游戏

**完整描述**:
```
PixPuz 是一款极简的像素拼图游戏，你可以用任何照片来玩！

🎮 游戏特色
• 3 种难度: 简单 3×3、普通 4×4、困难 5×5
• 像素化艺术效果: 你的照片会变成复古像素风格
• 偷看功能: 每局有 3 次偷看机会
• 成绩记录: 记录每个难度的最佳成绩
• 完全离线: 游戏过程中无需网络

📸 如何开始
1. 拍照或从相册选择照片
2. 选择游戏难度
3. 欣赏你的照片的像素化预览
4. 开始拼图挑战！

🎯 游戏规则
• 点击选择拼块，再点击另一个拼块交换位置
• 将所有拼块还原到正确位置完成游戏
• 完成后可分享你的成绩

🔒 隐私保护
• 照片仅在本地处理，不会上传任何服务器
• 不收集任何个人信息
• 适合所有年龄段

下载 PixPuz，开始你的像素拼图之旅！
```

### App Store

**应用名称**: PixPuz - 照片像素拼图

**副标题**: 把照片变成拼图游戏

**描述**:
```
PixPuz 是一款创意十足的像素拼图游戏，将你珍爱的照片转化为有趣的拼图挑战。

主要功能：
• 📷 任意照片: 拍照或从相册选择
• 🎮 三种难度: 3×3 简单、4×4 普通、5×5 困难
• 🎨 像素化效果: 照片会变成复古像素风格
• 👁️ 偷看功能: 每局 3 次机会
• 🏆 成绩记录: 追踪你的最佳表现
• 📤 成果分享: 完成后分享你的成绩

隐私承诺：
• 照片仅在本地处理，不收集任何数据
• 适合所有年龄段使用

立即下载，开始你的像素拼图之旅！
```

**关键词**:
拼图, 游戏, 照片, 像素, 休闲, 益智

## 26.7 填写数据安全声明

### Google Play 数据安全表

**数据类型**:
- 不收集

**权限**:
- 相机/相册: 仅用于选择游戏照片，照片不离开设备

**安全实践**:
- 数据加密: 不适用 (无数据传输)
- 数据共享: 不与任何第三方共享

### App Store 数据安全

**收集的数据**:
- 无

**使用的权限**:
- 照片: 选择游戏照片 (照片不离开设备)
- 触感: 提供游戏反馈

## 26.8 完成年龄分级问卷

### Google Play

**内容分级**: E (Everyone)

**理由**:
- 无暴力内容
- 无成人内容
- 无用户生成内容
- 无广告
- 无应用内购买

### App Store

**年龄分级**: 4+

**理由**:
- 极少/不成人内容
- 无暴力或恐怖内容
- 无成瘾内容
- 无不雅内容

## 26.9 提交 Google Play 审核

### 提交前检查清单

- [ ] 应用图标 512x512
- [ ] 至少 2 张手机截图
- [ ] 隐私政策 URL
- [ ] 内容分级问卷
- [ ] 数据安全表
- [ ] 应用签名正确
- [ ] 测试账号 (如需要)

### 提交步骤

1. 登录 [Google Play Console](https://play.google.com/console)
2. 创建新应用
3. 填写应用信息 (名称、描述、截图等)
4. 上传 APK/AAB 文件
5. 填写内容分级
6. 填写数据安全表
7. 定价和分发 (选择所有国家/地区)
8. 提交审核

### 审核时间

- 通常: 1-3 天
- 可能: 7 天

## 26.10 提交 App Store 审核

### 提交前检查清单

- [ ] 应用图标 1024x1024
- [ ] 3-10 张截图 (每种设备类型)
- [ ] 隐私政策 URL
- [ ] App Store Connect 信息完整
- [ ] Bundle ID 正确
- [ ] 版本号和构建号递增
- [ ] 测试账号 (如需要)

### 提交步骤

1. 登录 [App Store Connect](https://appstoreconnect.apple.com)
2. 创建新应用
3. 填写应用信息 (名称、副标题、描述等)
4. 上传构建版本
5. 填写版本信息
6. 添加截图和预览视频
7. 填写定价和销售范围
8. 提交审核

### 审核时间

- 通常: 1-2 天
- 可能: 3-7 天

### 常见拒绝原因

- 隐私政策链接无效或内容不完整
- 截图不符合规格
- 应用图标不符合指南
- 功能描述与实际不符
- 没有处理状态栏 (iOS)
- 没有处理安全区 (iPhone X+)

### 审核加速

如有紧急情况,可申请加急审核:
- App Store Connect → 我的 App → 选择应用 → App 信息 → 加急审核

---

## 上线后维护

### 版本更新

- 修复 Bug
- 新增功能
- 适配新系统版本

### 用户反馈

- 监控应用商店评论
- 及时回复用户问题
- 根据反馈改进应用

### 数据分析

- 监控崩溃率
- 跟踪用户留存
- 分析使用数据 (如添加分析功能)
