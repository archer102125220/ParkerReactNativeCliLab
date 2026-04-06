package com.parkerreactnativeclilab

import android.app.AlertDialog
import android.os.Handler
import android.os.Looper
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * NativeAlertModule
 *
 * 這是一個 Android 原生模組 (Native Module) 的示範。
 * 它繼承 [ReactContextBaseJavaModule]，並暴露 [ReactMethod] 供 JS/TS 端呼叫。
 *
 * 模組名稱 "NativeAlert" 會對應到 TS 端的 NativeModules.NativeAlert。
 */
class NativeAlertModule(
  private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

  /**
   * 模組名稱：必須與 JS 端 NativeModules["NativeAlert"] 的 key 對應。
   */
  override fun getName(): String = "NativeAlert"

  /**
   * 顯示一個原生 AlertDialog，並透過 [Promise] 將使用者的選擇回傳給 TS 端。
   *
   * @param title   彈窗標題
   * @param message 彈窗訊息內文
   * @param promise 用來回傳結果給 JS/TS：
   *   - promise.resolve("confirm") → 使用者點擊確認
   *   - promise.resolve("cancel")  → 使用者點擊取消
   *   - promise.reject(...)        → 發生錯誤（例如 Activity 不存在）
   */
  @ReactMethod
  fun showAlert(title: String, message: String, promise: Promise) {
    val activity = reactContext.currentActivity ?: getCurrentActivity()

    // AlertDialog 需要在主執行緒 (Main Thread) 上建立與顯示
    Handler(Looper.getMainLooper()).post {

      if (activity === null || activity.isFinishing) {
        promise.reject("NO_ACTIVITY", "目前沒有可用的 Activity 來顯示彈窗")
        return@post
      }

      AlertDialog.Builder(activity)
        .setTitle(title)
        .setMessage(message)
        .setPositiveButton("確認") { dialog, _ ->
          dialog.dismiss()
          promise.resolve("confirm")
        }
        .setNegativeButton("取消") { dialog, _ ->
          dialog.dismiss()
          promise.resolve("cancel")
        }
        // 使用者按下硬體返回鍵時視為取消
        .setOnCancelListener {
          promise.resolve("cancel")
        }
        .show()
    }
  }
}
