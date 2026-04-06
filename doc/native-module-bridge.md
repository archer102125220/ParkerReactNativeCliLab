# React Native CLI — Native Module Bridge 開發指南

> 以 **自訂原生彈窗 (NativeAlert)** 為範例，完整示範如何讓 TypeScript 端呼叫 Android (Kotlin) 及 iOS (Objective-C) 的原生 API。

---

## 目錄

1. [概念總覽](#1-概念總覽)
2. [專案檔案結構](#2-專案檔案結構)
3. [呼叫鏈架構](#3-呼叫鏈架構)
4. [Android 端實作](#4-android-端實作)
   - 4.1 [NativeAlertModule.kt — 原生模組本體](#41-nativealertmodulekt--原生模組本體)
   - 4.2 [NativeAlertPackage.kt — Package 包裝](#42-nativealertpackagekt--package-包裝)
   - 4.3 [MainApplication.kt — 手動註冊 Package](#43-mainapplicationkt--手動註冊-package)
5. [iOS 端實作](#5-ios-端實作)
   - 5.1 [NativeAlertModule.h — Header 宣告](#51-nativealertmoduleh--header-宣告)
   - 5.2 [NativeAlertModule.m — 實作](#52-nativealertmodulem--實作)
   - 5.3 [加入 Xcode 專案](#53-加入-xcode-專案)
6. [TypeScript Bridge 層](#6-typescript-bridge-層)
7. [從畫面呼叫 Native Module](#7-從畫面呼叫-native-module)
8. [常見問題 & 排查](#8-常見問題--排查)
9. [延伸：如何新增更多方法](#9-延伸如何新增更多方法)

---

## 1. 概念總覽

**Native Module** 是 React Native 提供的機制，讓 JavaScript/TypeScript 程式碼可以呼叫平台原生的 API 或程式碼（即 Kotlin/Java、Swift/Objective-C）。

> **使用時機**：當 React Native 內建元件無法滿足需求時，例如呼叫特定平台 SDK、存取裝置感測器、或使用平台原生 UI 元件。

本範例以「顯示原生彈窗」為示意：

| 平台 | 使用的原生 API |
|------|---------------|
| Android | `android.app.AlertDialog` (Kotlin) |
| iOS | `UIAlertController` (Objective-C) |

---

## 2. 專案檔案結構

```
ParkerReactNativeCliLab/
│
├── android/app/src/main/java/com/parkerreactnativeclilab/
│   ├── NativeAlertModule.kt      ← 【Android】原生模組：定義暴露給 TS 的方法
│   ├── NativeAlertPackage.kt     ← 【Android】Package：向 RN 系統註冊模組
│   └── MainApplication.kt        ← 【Android】✏️ 手動 add(NativeAlertPackage())
│
├── ios/ParkerReactNativeCliLab/
│   ├── NativeAlertModule.h       ← 【iOS】Header 宣告（Obj-C）
│   └── NativeAlertModule.m       ← 【iOS】實作：RCT macro + UIAlertController
│
├── modules/
│   └── NativeAlertModule.ts      ← 【TS】Bridge 橋接層：型別定義 + NativeModules 存取
│
└── screens/
    └── NativeModuleScreen.tsx    ← 【TS】示範畫面：呼叫 Bridge 並顯示結果
```

---

## 3. 呼叫鏈架構

```
┌─────────────────────────────────────────────────────┐
│  TypeScript / React 畫面（NativeModuleScreen.tsx）   │
│                                                     │
│  await NativeAlertModule.showAlert(title, message)  │
└───────────────────┬─────────────────────────────────┘
                    │ import
                    ▼
┌─────────────────────────────────────────────────────┐
│  Bridge 橋接層（modules/NativeAlertModule.ts）        │
│                                                     │
│  NativeModules["NativeAlert"].showAlert(...)        │
└──────────┬──────────────────────────┬───────────────┘
           │ Android                  │ iOS
           ▼                          ▼
┌──────────────────┐        ┌──────────────────────┐
│ NativeAlertModule│        │  NativeAlertModule.m  │
│ .kt (Kotlin)     │        │  (Objective-C)        │
│                  │        │                       │
│ AlertDialog      │        │  UIAlertController    │
└────────┬─────────┘        └────────────┬──────────┘
         │                               │
         └──────────── Promise ──────────┘
                   resolve("confirm")
                   resolve("cancel")
                   reject("ERROR_CODE", msg)
```

**重點**：TS 端只需呼叫 Bridge 層，Bridge 層負責透過 `NativeModules` 物件與原生端溝通。原生端透過 `Promise` resolve / reject 把結果傳回 TS。

---

## 4. Android 端實作

### 4.1 `NativeAlertModule.kt` — 原生模組本體

**路徑**：`android/app/src/main/java/com/parkerreactnativeclilab/NativeAlertModule.kt`

```kotlin
class NativeAlertModule(
  private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

  // 1. 模組名稱：必須與 TS 端 NativeModules["NativeAlert"] 的 key 一致
  override fun getName(): String = "NativeAlert"

  // 2. @ReactMethod：標記此方法可被 JS/TS 端呼叫
  //    Promise 是非同步回傳值的機制（對應 TS 端的 Promise<T>）
  @ReactMethod
  fun showAlert(title: String, message: String, promise: Promise) {
    // AlertDialog 需在主執行緒建立
    Handler(Looper.getMainLooper()).post {
      val activity = currentActivity
      if (activity === null || activity.isFinishing) {
        promise.reject("NO_ACTIVITY", "目前沒有可用的 Activity")
        return@post
      }

      AlertDialog.Builder(activity)
        .setTitle(title)
        .setMessage(message)
        .setPositiveButton("確認") { dialog, _ ->
          dialog.dismiss()
          promise.resolve("confirm")   // ← 回傳給 TS
        }
        .setNegativeButton("取消") { dialog, _ ->
          dialog.dismiss()
          promise.resolve("cancel")    // ← 回傳給 TS
        }
        .setOnCancelListener {
          promise.resolve("cancel")    // ← 按硬體返回鍵
        }
        .show()
    }
  }
}
```

**關鍵重點**：

| 項目 | 說明 |
|------|------|
| 繼承 `ReactContextBaseJavaModule` | 讓 RN 識別這是一個 Native Module |
| `getName()` | 模組名稱必須與 TS 端 `NativeModules["NativeAlert"]` 的 key 相同 |
| `@ReactMethod` | 將方法暴露給 JS Bridge，**不加此 annotation 則 TS 端無法呼叫** |
| `Promise` 參數 | 對應 TS 端的 `Promise<T>`；呼叫 `.resolve()` 或 `.reject()` 傳回結果 |
| `Handler(Looper.getMainLooper())` | AlertDialog 必須在主執行緒執行，否則會 crash |

---

### 4.2 `NativeAlertPackage.kt` — Package 包裝

**路徑**：`android/app/src/main/java/com/parkerreactnativeclilab/NativeAlertPackage.kt`

```kotlin
class NativeAlertPackage : ReactPackage {

  // 回傳此 Package 包含的所有 Native Module
  override fun createNativeModules(
    reactContext: ReactApplicationContext,
  ): List<NativeModule> = listOf(NativeAlertModule(reactContext))

  // 回傳自訂 View 清單（本範例無自訂 View）
  override fun createViewManagers(
    reactContext: ReactApplicationContext,
  ): List<ViewManager<*, *>> = emptyList()
}
```

**為何需要 Package？**  
React Native 使用 Package 清單來管理所有 Native Module，每個模組必須包在 Package 裡才能被 RN 的 Bridge 系統發現和載入。

---

### 4.3 `MainApplication.kt` — 手動註冊 Package

**路徑**：`android/app/src/main/java/com/parkerreactnativeclilab/MainApplication.kt`

```kotlin
packageList = PackageList(this).packages.apply {
  // ↓ 將自訂 Package 手動加入清單
  add(NativeAlertPackage())
},
```

> **注意**：對於有支援 Autolink 的第三方套件（透過 `react-native link`），不需要手動加入。但自己寫的 Native Module 必須手動 `add()`。

---

## 5. iOS 端實作

### 5.1 `NativeAlertModule.h` — Header 宣告

**路徑**：`ios/ParkerReactNativeCliLab/NativeAlertModule.h`

```objc
#import <React/RCTBridgeModule.h>

// 繼承 NSObject 並遵從 RCTBridgeModule 協議
// → 讓 RN Bridge 識別並載入此模組
@interface NativeAlertModule : NSObject <RCTBridgeModule>
@end
```

---

### 5.2 `NativeAlertModule.m` — 實作

**路徑**：`ios/ParkerReactNativeCliLab/NativeAlertModule.m`

```objc
#import "NativeAlertModule.h"
#import <UIKit/UIKit.h>

@implementation NativeAlertModule

// RCT_EXPORT_MODULE(模組名稱)
// → 向 RN Bridge 註冊此模組
// → 括號內的名稱對應 TS 端 NativeModules["NativeAlert"]
RCT_EXPORT_MODULE(NativeAlert)

// RCT_EXPORT_METHOD：把方法暴露給 JS Bridge
// resolve / reject 對應 TS 端的 Promise<T>
RCT_EXPORT_METHOD(showAlert:(NSString *)title
                  message:(NSString *)message
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
  // UIKit 操作必須在主執行緒
  dispatch_async(dispatch_get_main_queue(), ^{
    UIViewController *rootVC =
      UIApplication.sharedApplication.delegate.window.rootViewController;

    if (rootVC == nil) {
      reject(@"NO_VIEW_CONTROLLER", @"找不到 rootViewController", nil);
      return;
    }

    UIAlertController *alert =
      [UIAlertController alertControllerWithTitle:title
                                          message:message
                                   preferredStyle:UIAlertControllerStyleAlert];

    [alert addAction:[UIAlertAction actionWithTitle:@"取消"
                                             style:UIAlertActionStyleCancel
                                           handler:^(UIAlertAction *a) {
      resolve(@"cancel");   // ← 回傳給 TS
    }]];

    [alert addAction:[UIAlertAction actionWithTitle:@"確認"
                                             style:UIAlertActionStyleDefault
                                           handler:^(UIAlertAction *a) {
      resolve(@"confirm");  // ← 回傳給 TS
    }]];

    [rootVC presentViewController:alert animated:YES completion:nil];
  });
}

// 宣告模組初始化是否需要在主執行緒
// NO = 在背景執行緒初始化（推薦：避免影響啟動效能）
+ (BOOL)requiresMainQueueSetup { return NO; }

@end
```

**關鍵重點**：

| 項目 | 說明 |
|------|------|
| `RCT_EXPORT_MODULE(NativeAlert)` | 向 RN Bridge 註冊模組，名稱對應 TS 端的 key |
| `RCT_EXPORT_METHOD` | 暴露方法給 JS Bridge，**必須使用此 macro** |
| `RCTPromiseResolveBlock` / `RCTPromiseRejectBlock` | 對應 TS 端的 Promise resolve / reject |
| `dispatch_async(dispatch_get_main_queue(), ...)` | UIKit 操作必須在主執行緒 |
| `requiresMainQueueSetup` | 未實作時 RN 會印出警告，建議明確宣告 |

---

### 5.3 加入 Xcode 專案

> [!IMPORTANT]
> `.h` 和 `.m` 檔案**必須手動加入 Xcode Target** 才會被編譯，直接放進資料夾是不夠的。

步驟：
1. 用 Xcode 開啟 `ios/ParkerReactNativeCliLab.xcworkspace`
2. 在左側 **Project Navigator** 中，對 `ParkerReactNativeCliLab` 資料夾按右鍵
3. 選擇 **Add Files to "ParkerReactNativeCliLab"…**
4. 選取 `NativeAlertModule.h` 和 `NativeAlertModule.m`
5. 確認 **Add to targets: ParkerReactNativeCliLab** 有打勾
6. 點擊 **Add**

完成後重新 build 即可。

---

## 6. TypeScript Bridge 層

**路徑**：`modules/NativeAlertModule.ts`

```typescript
import { NativeModules, Platform } from 'react-native';

// 1. 定義 TypeScript 介面（方法簽名必須與原生端一致）
export type AlertResult = 'confirm' | 'cancel';

interface INativeAlertModule {
  showAlert(title: string, message: string): Promise<AlertResult>;
}

// 2. 透過 NativeModules 取得原生模組的參考
//    名稱 "NativeAlert" 對應：
//    - Android: getName() 回傳的字串
//    - iOS:     RCT_EXPORT_MODULE() 括號內的名稱
const { NativeAlert } = NativeModules;

// 3. 開發期偵測：模組找不到時給出明確提示
if (NativeAlert === undefined || NativeAlert === null) {
  console.warn(`[NativeAlertModule] 找不到原生模組 "NativeAlert"。`);
}

// 4. 型別斷言：使用 as unknown as T（比 as any 更安全的慣例）
const NativeAlertModule = NativeAlert as unknown as INativeAlertModule;

export default NativeAlertModule;
```

**型別斷言說明**：

```typescript
// ❌ 直接斷言（TypeScript 會拒絕，因為型別不兼容）
const mod = NativeAlert as INativeAlertModule;

// ❌ 使用 any（關掉所有型別檢查，違反專案規則）
const mod = NativeAlert as any as INativeAlertModule;

// ✅ 先 unknown 再斷言（標準慣例，保留型別安全性）
const mod = NativeAlert as unknown as INativeAlertModule;
```

---

## 7. 從畫面呼叫 Native Module

**路徑**：`screens/NativeModuleScreen.tsx`

```typescript
import NativeAlertModule from '../modules/NativeAlertModule';

// 在 async 函式中呼叫
const handleShowAlert = useCallback(async () => {
  try {
    // await 等待原生端的 Promise 回傳
    const result = await NativeAlertModule.showAlert(
      '來自原生的彈窗',
      '這個彈窗由平台原生 API 繪製',
    );

    // result 的型別是 'confirm' | 'cancel'，TypeScript 完全型別安全
    console.log(result); // "confirm" 或 "cancel"

  } catch (error: unknown) {
    // 原生端呼叫 promise.reject() / reject() 時進入此區塊
    console.error(error);
  }
}, []);
```

---

## 8. 常見問題 & 排查

### ❓ `NativeModules.NativeAlert` 是 `undefined`

| 可能原因 | 解決方式 |
|----------|----------|
| Android: `NativeAlertPackage` 未加入 `MainApplication.kt` | 確認 `add(NativeAlertPackage())` 有在 `packages.apply {}` 內 |
| iOS: `.m` 和 `.h` 未加入 Xcode Target | 依照 [5.3 節](#53-加入-xcode-專案) 步驟加入後重新 build |
| 模組名稱拼寫錯誤 | 確認 `getName()` (Android) 和 `RCT_EXPORT_MODULE()` (iOS) 的名稱與 `NativeModules["NativeAlert"]` 完全一致 |
| 尚未 rebuild | 新增原生模組後必須重新完整 build，Metro hot reload 不會更新原生層 |

### ❓ iOS crash：`must be used from main thread only`

原生的 UI 操作（`UIAlertController`、`AlertDialog`）必須在主執行緒執行：
- iOS: `dispatch_async(dispatch_get_main_queue(), ^{ ... })`
- Android: `Handler(Looper.getMainLooper()).post { ... }`

### ❓ 新增方法後 TS 端型別不更新

更新 `modules/NativeAlertModule.ts` 的 `INativeAlertModule` 介面，加入新方法的簽名即可。

---

## 9. 延伸：如何新增更多方法

以「取得裝置平台資訊」為例，展示新增方法的完整步驟：

**第一步：Android — 加入 `@ReactMethod`**

```kotlin
// NativeAlertModule.kt
@ReactMethod
fun getPlatformInfo(promise: Promise) {
  promise.resolve("Android ${android.os.Build.VERSION.RELEASE}")
}
```

**第二步：iOS — 加入 `RCT_EXPORT_METHOD`**

```objc
// NativeAlertModule.m
RCT_EXPORT_METHOD(getPlatformInfo:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
  NSString *version = [[UIDevice currentDevice] systemVersion];
  resolve([NSString stringWithFormat:@"iOS %@", version]);
}
```

**第三步：TypeScript — 更新介面**

```typescript
// modules/NativeAlertModule.ts
interface INativeAlertModule {
  showAlert(title: string, message: string): Promise<AlertResult>;
  getPlatformInfo(): Promise<string>;  // ← 新增
}
```

**第四步：重新 build**，然後即可在任何畫面呼叫：

```typescript
const info = await NativeAlertModule.getPlatformInfo();
// Android: "Android 14"
// iOS:     "iOS 17.4"
```

---

> 文件最後更新：2026-04-06  
> 對應範例程式碼位於 `screens/NativeModuleScreen.tsx`
