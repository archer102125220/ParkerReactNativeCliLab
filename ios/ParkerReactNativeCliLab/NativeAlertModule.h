/**
 * NativeAlertModule.h
 *
 * iOS 原生模組的 Header 宣告。
 * 必須 import <React/RCTBridgeModule.h> 並實作 RCTBridgeModule protocol。
 */

#import <React/RCTBridgeModule.h>

/**
 * NativeAlertModule
 *
 * 繼承 NSObject 並遵從 RCTBridgeModule 協議，
 * 即可讓 React Native Bridge 識別並載入此模組。
 */
@interface NativeAlertModule : NSObject <RCTBridgeModule>
@end
