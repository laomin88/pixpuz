# PixPuz Native 封装指南 (Capacitor)

## 25.1 安装 Capacitor 依赖

```bash
# 安装 Capacitor 核心
npm install @capacitor/core @capacitor/cli

# 安装所需插件
npm install @capacitor/camera
npm install @capacitor/share
npm install @capacitor/haptics
npm install @capacitor/preferences
npm install @capacitor/splash-screen
npm install @capacitor/status-bar
```

## 25.2 初始化 Capacitor 项目

```bash
# 初始化 Capacitor
npx cap init "PixPuz" "com.pixpuz.app" --web-dir=dist

# 这会生成:
# - capacitor.config.ts
# - ios/ 目录 (macOS)
# - android/ 目录
```

## 25.3 添加 Android 平台

```bash
npx cap add android
```

## 25.4 添加 iOS 平台

```bash
# 需要 macOS 和 Xcode
npx cap add ios
```

## 25.5 创建 NativePlatformAdapter

创建 `src/platform/native/adapter.ts`:

```typescript
import { Camera, CameraResultType } from '@capacitor/camera';
import { Share } from '@capacitor/share';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Preferences } from '@capacitor/preferences';
import type { PlatformAdapter } from '../adapter';

export class NativePlatformAdapter implements PlatformAdapter {
  async pickImage() {
    try {
      const result = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.Uri,
      });

      const response = await fetch(result.webPath!);
      const blob = await response.blob();
      const file = new File([blob], 'photo.jpg', { type: 'image/jpeg' });

      return {
        file,
        url: result.webPath!,
      };
    } catch (error) {
      if ((error as any)?.message?.includes('User cancelled')) {
        throw { type: 'cancelled' };
      }
      throw { type: 'unknown' };
    }
  }

  async shareImage(imageUrl: string, text: string) {
    try {
      await Share.share({
        title: 'PixPuz',
        text: text,
        url: imageUrl,
      });
    } catch (error) {
      // Share cancelled or failed
      console.error('Share failed:', error);
      throw error;
    }
  }

  async readBestScores() {
    const { value } = await Preferences.get({ key: 'bestScores' });
    return value ? JSON.parse(value) : {};
  }

  async writeBestScores(scores: Record<string, any>) {
    await Preferences.set({ key: 'bestScores', value: JSON.stringify(scores) });
  }

  async readSettings() {
    const { value } = await Preferences.get({ key: 'settings' });
    return value ? JSON.parse(value) : { soundEnabled: true, hapticsEnabled: true };
  }

  async writeSettings(settings: { soundEnabled: boolean; hapticsEnabled: boolean }) {
    await Preferences.set({ key: 'settings', value: JSON.stringify(settings) });
  }

  playSound(type: string) {
    // Native apps 使用 Capacitor Haptics + 本地音频文件
    // 或使用 Web Audio API (已支持)
  }

  async impact(style: 'light' | 'medium' | 'heavy' = 'medium') {
    const impactStyle =
      style === 'light' ? ImpactStyle.Light :
      style === 'heavy' ? ImpactStyle.Heavy :
      ImpactStyle.Medium;

    await Haptics.impact({ style: impactStyle });
  }
}
```

## 25.6-25.9 集成 Capacitor 插件

已在 25.5 中集成:
- @capacitor/camera (25.6)
- @capacitor/share (25.7)
- @capacitor/haptics (25.8)
- @capacitor/preferences (25.9)

## 25.10 实现平台切换逻辑

创建 `src/platform/index.ts`:

```typescript
import { Capacitor } from '@capacitor/core';
import { WebPlatformAdapter } from './web/adapter';
import { NativePlatformAdapter } from './native/adapter';
import type { PlatformAdapter } from './adapter';

let platformAdapter: PlatformAdapter;

export function getPlatformAdapter(): PlatformAdapter {
  if (!platformAdapter) {
    if (Capacitor.isNativePlatform()) {
      platformAdapter = new NativePlatformAdapter();
    } else {
      platformAdapter = new WebPlatformAdapter();
    }
  }
  return platformAdapter;
}

export function isNative(): boolean {
  return Capacitor.isNativePlatform();
}

export function isIOS(): boolean {
  return Capacitor.getPlatform() === 'ios';
}

export function isAndroid(): boolean {
  return Capacitor.getPlatform() === 'android';
}
```

更新 `src/main.tsx`:

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { getPlatformAdapter } from './platform';

const platformAdapter = getPlatformAdapter();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App platformAdapter={platformAdapter} />
  </React.StrictMode>,
);
```

## 25.11 配置应用图标和启动页

### 生成图标

```bash
npm install @capacitor/assets --save-dev

# 准备 1024x1024 的原始图标: resources/icon.png
# 准备 2732x2732 的启动图: resources/splash.png

npx cap assets
```

### 自定义启动页颜色

在 `capacitor.config.ts` 中:

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pixpuz.app',
  appName: 'PixPuz',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    splashBackgroundColor: '#FFF7EC',
  },
  ios: {
    backgroundColor: '#FFF7EC',
  },
};

export default config;
```

## 25.12 配置应用 ID 和 Bundle ID

### Android (app/build.gradle)

```gradle
android {
    defaultConfig {
        applicationId "com.pixpuz.app"
        minSdkVersion 22
        targetSdkVersion 34
        versionCode 1
        versionName "1.0.0"
    }
}
```

### iOS (App -> General -> Bundle Identifier)

```
com.pixpuz.app
```

## 25.13 配置相机和相册权限

### Android (android/app/src/main/AndroidManifest.xml)

```xml
<manifest>
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
</manifest>
```

### iOS (ios/App/App/Info.plist)

```xml
<key>NSCameraUsageDescription</key>
<string>需要相机权限来拍摄照片用于拼图游戏</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>需要相册权限来选择照片用于拼图游戏</string>
<key>NSPhotoLibraryAddUsageDescription</key>
<string>需要保存分享的图片到相册</string>
```

## 25.14 实现安全区适配

### 安装安全区 CSS

```bash
npm install css-safe-area-polyfill
```

### 更新 index.css

```css
/* 安全区适配 */
@supports (padding: max(0px)) {
  body {
    padding-left: max(0px, env(safe-area-inset-left));
    padding-right: max(0px, env(safe-area-inset-right));
    padding-bottom: max(0px, env(safe-area-inset-bottom));
  }
}

/* iOS 顶部安全区 */
.ios-safe-top {
  padding-top: max(0px, env(safe-area-inset-top));
}

/* iOS 底部安全区 */
.ios-safe-bottom {
  padding-bottom: max(0px, env(safe-area-inset-bottom));
}
```

### 更新 Header 组件

```tsx
<div className={`ios-safe-top bg-[#35D6A6] ${isIOS() ? 'pt-safe' : ''}`}>
```

## 25.15 构建 Android 应用

```bash
# 构建前端
npm run build:prod

# 同步到 Android 项目
npx cap sync android

# 打开 Android Studio
npx cap open android

# 或使用命令行构建
cd android
./gradlew assembleRelease

# 输出: android/app/build/outputs/apk/release/app-release.apk
```

## 25.16 构建 iOS 应用

```bash
# 需要 macOS 和 Xcode

# 构建前端
npm run build:prod

# 同步到 iOS 项目
npx cap sync ios

# 打开 Xcode
npx cap open ios

# 在 Xcode 中:
# 1. 选择目标设备 (真机或模拟器)
# 2. Product -> Archive
# 3. 导出 IPA 文件

# 或使用命令行
cd ios
xcodebuild -workspace App.xcworkspace -scheme App -configuration Release archive -archivePath build/App.xcarchive
xcodebuild -exportArchive -archivePath build/App.xcarchive -exportPath build/export -exportOptionsPlist exportOptions.plist
```

## 验证清单

- [ ] Android 应用可以安装并启动
- [ ] iOS 应用可以安装并启动
- [ ] 相机/相册权限正常工作
- [ ] 触感反馈正常工作
- [ ] 分享功能正常工作
- [ ] 设置持久化正常工作
- [ ] 安全区适配正确
- [ ] 启动页显示正确
- [ ] 应用图标显示正确
