/**
 * modules/NativeAlertModule.ts
 *
 * TypeScript 端的 Native Module 橋接層 (Bridge Layer)。
 *
 * 職責：
 * 1. 透過 NativeModules 取得原生模組的參考
 * 2. 定義 TypeScript 介面，提供型別安全的呼叫方式
 * 3. 處理找不到原生模組時的錯誤（例如：在模擬器或 Expo Go 環境下）
 *
 * 使用方式：
 *   import NativeAlertModule from '../modules/NativeAlertModule';
 *   const result = await NativeAlertModule.showAlert('標題', '訊息');
 *   // result === 'confirm' | 'cancel'
 */

import { NativeModules, Platform } from 'react-native';

// ─── 型別定義 ──────────────────────────────────────────────────────────────────

/** showAlert 回傳值的聯集型別 */
export type AlertResult = 'confirm' | 'cancel';

/**
 * 原生模組的介面定義。
 * 這裡的方法簽名必須與 Android (NativeAlertModule.kt) 和
 * iOS (NativeAlertModule.m) 中暴露的方法完全對應。
 */
interface INativeAlertModule {
  /**
   * 呼叫原生彈窗 API 顯示 AlertDialog (Android) / UIAlertController (iOS)。
   *
   * @param title   彈窗標題
   * @param message 彈窗內文
   * @returns       使用者點擊按鈕的結果：'confirm' 或 'cancel'
   */
  showAlert(title: string, message: string): Promise<AlertResult>;
}

// ─── 取得原生模組參考 ───────────────────────────────────────────────────────────

/**
 * NativeModules 是 React Native 提供的物件，
 * 它會列出所有已在原生端 (Android/iOS) 註冊的模組。
 *
 * 模組名稱對應：
 * - Android: getName() 回傳 "NativeAlert"
 * - iOS:     RCT_EXPORT_MODULE(NativeAlert)
 */
const { NativeAlert } = NativeModules;

// ─── 開發期警告 ─────────────────────────────────────────────────────────────────

if (NativeAlert === undefined || NativeAlert === null) {
  // 在開發環境下給出明確提示，方便 debug
  console.warn(
    `[NativeAlertModule] 找不到原生模組 "NativeAlert"。\n` +
    `請確認：\n` +
    `  Android: NativeAlertPackage 已加入 MainApplication.kt\n` +
    `  iOS:     NativeAlertModule.m 已加入 Xcode 專案，` +
    `並執行 pod install\n` +
    `  目前平台: ${Platform.OS}`,
  );
}

// ─── 型別斷言 ──────────────────────────────────────────────────────────────────

/**
 * 將 NativeModules 取出的原生模組轉型為我們定義的介面。
 *
 * 使用 `as unknown as INativeAlertModule` 的原因：
 * - NativeModules 的每個屬性型別是 Object（太寬鬆）
 * - 直接 as INativeAlertModule 會被 TypeScript 拒絕（型別不兼容）
 * - 先 as unknown 再 as INativeAlertModule 是 TypeScript 的標準斷言慣例
 *   （比 as any 更安全，因為 any 會關掉所有型別檢查）
 */
const NativeAlertModule = NativeAlert as unknown as INativeAlertModule;

export default NativeAlertModule;
