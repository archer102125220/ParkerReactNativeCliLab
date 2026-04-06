package com.parkerreactnativeclilab

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

/**
 * NativeAlertPackage
 *
 * 每個 Native Module 都必須包在一個 [ReactPackage] 裡，
 * 才能被 React Native 的 Package 系統識別與載入。
 *
 * 這個 Package 會在 MainApplication.kt 的 packageList 裡手動 add()。
 */
class NativeAlertPackage : ReactPackage {

  /**
   * 回傳此 Package 包含的所有 Native Module 清單。
   */
  override fun createNativeModules(
    reactContext: ReactApplicationContext,
  ): List<NativeModule> = listOf(NativeAlertModule(reactContext))

  /**
   * 回傳此 Package 包含的所有原生 UI 元件 (ViewManager) 清單。
   * 本範例不包含自訂 View，故回傳空清單。
   */
  override fun createViewManagers(
    reactContext: ReactApplicationContext,
  ): List<ViewManager<*, *>> = emptyList()
}
