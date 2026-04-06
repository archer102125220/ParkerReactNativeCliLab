/**
 * NativeAlertModule.m
 *
 * iOS 原生模組的實作。
 * 使用 Objective-C 是因為 RCT_EXPORT_MODULE / RCT_EXPORT_METHOD macro
 * 是 React Native 提供的 Obj-C macro，能自動完成模組與方法的 bridge 註冊。
 *
 * ⚠️ 如果你偏好 Swift，需要：
 *   1. 在 Swift 檔案裡寫邏輯
 *   2. 額外建立一個 .m 橋接檔進行 macro 宣告（Swift 無法直接使用 RCT macro）
 *   本範例採用最直覺的全 Obj-C 方式。
 */

#import "NativeAlertModule.h"
#import <React/RCTLog.h>

// UIKit 提供 UIAlertController
#import <UIKit/UIKit.h>

@implementation NativeAlertModule

/**
 * RCT_EXPORT_MODULE()
 *
 * 這個 macro 做兩件事：
 * 1. 向 React Native Bridge 註冊此類別為一個 Native Module
 * 2. 將模組名稱設為 "NativeAlert"（括號內可指定自訂名稱，留空則用類別名去掉 Module 後綴）
 *
 * TS 端透過 NativeModules["NativeAlert"] 存取此模組。
 */
RCT_EXPORT_MODULE(NativeAlert)

/**
 * RCT_EXPORT_METHOD
 *
 * 這個 macro 把 Obj-C 方法暴露給 JS Bridge，讓 TS 端可以呼叫。
 *
 * @param title    彈窗標題（來自 TS）
 * @param message  彈窗訊息（來自 TS）
 * @param resolve  Promise resolve callback：回傳結果給 TS
 * @param reject   Promise reject callback：回傳錯誤給 TS
 */
RCT_EXPORT_METHOD(showAlert:(NSString *)title
                  message:(NSString *)message
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
  // UIKit 操作必須在主執行緒 (Main Thread) 執行
  dispatch_async(dispatch_get_main_queue(), ^{
    // 取得最上層的 ViewController 來 present 彈窗
    UIViewController *rootViewController =
      UIApplication.sharedApplication.delegate.window.rootViewController;

    if (rootViewController == nil) {
      reject(@"NO_VIEW_CONTROLLER", @"找不到 rootViewController 來顯示彈窗", nil);
      return;
    }

    // 建立 UIAlertController（iOS 原生彈窗）
    UIAlertController *alert =
      [UIAlertController alertControllerWithTitle:title
                                          message:message
                                   preferredStyle:UIAlertControllerStyleAlert];

    // 確認按鈕 → resolve("confirm")
    UIAlertAction *confirmAction =
      [UIAlertAction actionWithTitle:@"確認"
                               style:UIAlertActionStyleDefault
                             handler:^(UIAlertAction *action) {
        resolve(@"confirm");
      }];

    // 取消按鈕 → resolve("cancel")
    UIAlertAction *cancelAction =
      [UIAlertAction actionWithTitle:@"取消"
                               style:UIAlertActionStyleCancel
                             handler:^(UIAlertAction *action) {
        resolve(@"cancel");
      }];

    [alert addAction:cancelAction];
    [alert addAction:confirmAction];

    // 顯示彈窗
    [rootViewController presentViewController:alert animated:YES completion:nil];
  });
}

/**
 * + requiresMainQueueSetup
 *
 * 告訴 React Native 這個模組是否需要在主執行緒初始化：
 * - YES：在 Main Thread 初始化（適合有 UI 操作的模組）
 * - NO：在背景執行緒初始化（純邏輯模組推薦）
 *
 * 未實作此方法時 RN 會顯示警告，故建議明確宣告。
 */
+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

@end
