# ParkerReactNativeCliLab

這是一個全新的 [**React Native**](https://reactnative.dev) 專案，使用 [`@react-native-community/cli`](https://github.com/react-native-community/cli) 建立。

[**English Version**](README.md)

# 開始使用

> **注意**：在繼續之前，請確保你已完成 [環境設定 (Set Up Your Environment)](https://reactnative.dev/docs/set-up-your-environment) 指南。

## 步驟 1：啟動 Metro

首先，你需要執行 **Metro**，這是 React Native 的 JavaScript 建置工具。

要啟動 Metro 開發伺服器，請在 React Native 專案的根目錄執行以下指令：

```sh
pnpm start
```

## 步驟 2：建置並執行你的應用程式

在 Metro 執行時，從 React Native 專案的根目錄開啟一個新的終端機視窗，並使用以下指令來建置並執行你的 Android 或 iOS 應用程式：

### Android

```sh
pnpm android
```

### iOS

對於 iOS，記得安裝 CocoaPods 相依套件（這只需要在第一次 clone 或更新原生依賴後執行）。

第一次建立新專案時，執行 Ruby bundler 來安裝 CocoaPods 本身：

```sh
bundle install
```

然後，以及每次更新原生依賴時，執行：

```sh
bundle exec pod install
```

更多資訊請參考 [CocoaPods 入門指南](https://guides.cocoapods.org/using/getting-started.html)。

```sh
pnpm ios
```

如果一切設定正確，你應該能在 Android 模擬器、iOS 模擬器或連接的裝置上看到你的新應用程式正在執行。

這是執行應用程式的一種方式 — 你也可以直接從 Android Studio 或 Xcode 建置它。

## 步驟 3：修改你的應用程式

現在你已成功執行應用程式，讓我們來做些修改！

使用你選擇的文字編輯器開啟 `App.tsx` 並做些更改。當你儲存時，你的應用程式將自動更新並反映這些更改 — 這是由 [Fast Refresh](https://reactnative.dev/docs/fast-refresh) 支援的。

當你想要強制重新載入，例如重置應用程式的狀態時，你可以執行完整重新載入：

- **Android**：按兩下 <kbd>R</kbd> 鍵，或從 **Dev Menu** 選擇 **"Reload"**，可透過 <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) 或 <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS) 存取。
- **iOS**：在 iOS 模擬器中按 <kbd>R</kbd>。

## 恭喜！ :tada:

你已成功執行並修改了你的 React Native 應用程式。 :partying_face:

### 接下來呢？

- 如果你想將此新的 React Native 程式碼新增到現有應用程式，請查看 [整合指南](https://reactnative.dev/docs/integration-with-existing-apps)。
- 如果你想了解更多關於 React Native 的資訊，請查看 [文件](https://reactnative.dev/docs/getting-started)。

# 疑難排解

如果你在執行上述步驟時遇到問題，請參閱 [疑難排解](https://reactnative.dev/docs/troubleshooting) 頁面。

# 了解更多

要了解更多關於 React Native 的資訊，請參考以下資源：

- [React Native 網站](https://reactnative.dev) - 了解更多關於 React Native。
- [開始使用](https://reactnative.dev/docs/environment-setup) - React Native 的 **概覽** 以及如何設定你的環境。
- [學習基礎](https://reactnative.dev/docs/getting-started) - React Native **基礎** 的 **導覽**。
- [Blog](https://reactnative.dev/blog) - 閱讀最新的官方 React Native **部落格** 文章。
- [`@facebook/react-native`](https://github.com/facebook/react-native) - React Native 的開源 GitHub **儲存庫**。

## 🤝 開發與 AI 規則

我們對人類開發者和 AI 代理都制定了嚴格的編碼標準。

### 📜 給人類開發者 (Human Developers)
在撰寫任何程式碼之前，請先閱讀 [**CONTRIBUTING.md**](.github/CONTRIBUTING.zh-tw.md) 指南。

### 🤖 AI 模型設定 (AI Model Configuration)
我們為不同的 AI 模型維護特定的設定檔，以確保輸出的一致性。

| 模型 / 工具 | 設定檔案 | 說明 |
| :--- | :--- | :--- |
| **🧑‍💻 人類** | [`.github/...`](.github/CONTRIBUTING.zh-tw.md) | **人類開發者** 指南 (繁體中文)。 |
| **🤖 Claude** | [`CLAUDE.md`](CLAUDE.md) | **Anthropic Claude** 的主要規則來源。 |
| **🤖 Gemini** | [`GEMINI.md`](GEMINI.md) | **Google Gemini** 的主要規則來源。 |
| **🤖 Cursor** | [`.cursor/rules/`](.cursor/rules/) | **Cursor AI 編輯器** 的詳細規則。 |
| **🤖 Copilot** | [`.github/...`](.github/copilot-instructions.md) | **GitHub Copilot** 的使用說明。 |
| **🤖 Agents** | [`.agent/rules/`](.agent/rules/) | 自動化代理的拆分規則。 |

### ⚠️ 已知問題 / 缺少設定

- **i18n (國際化)**:
  - **狀態**：尚未新增 i18n 相關的 AI 規則。
  - 請手動設定 i18n（例如 `react-i18next`）或在要求 AI 翻譯之前提供說明。

- **導航 (Navigation)**：
  - **狀態**：尚未新增導航相關規則（例如 `react-navigation` 或 `wix/react-native-navigation`）。
  - 這是一個純 CLI 專案。如果你安裝了導航函式庫，請更新 AI 規則以反映所選函式庫的最佳實踐。
