# 貢獻指南

歡迎來到 **ParkerReactNativeCliLab** 專案！本文件概述了人類開發者的編碼標準與準則。

## 🤝 專案理念

我們採用「混合智能 (Hybrid Intelligence)」模式，由人類開發者與 AI 代理 (Claude, Gemini, Copilot 等) 共同協作。為了確保一致性，**人類與 AI 都必須遵守相同的嚴格編碼標準**。

## 🚀 開發者快速入門

1.  **閱讀本指南**。
2.  **設定你的 AI 工具** (請見 [AI 設定](#-ai-設定與規則))。
3.  **使用 `pnpm`** 進行所有套件管理。
4.  **遵守下方的專門規則**。

---

## 📜 核心編碼標準

### 1. TypeScript 與型別
- **嚴格型別**：絕對不要使用 `any`。請使用 `unknown`、泛型，或定義具體的介面 (interface)。
- **斷言 (Assertions)**：使用 `as unknown as Type`，絕對不要用 `as any`。
- **匯入 (Imports)**：使用行內型別匯入：`import { useState, type ReactNode } from 'react'`。

### 2. 執行時資料驗證 (關鍵)
我們在執行時不單純信任 TypeScript 的型別。
- **字串**：檢查 `if (str !== '')`，絕對不要用 `if (str)`。
- **數字**：檢查 `typeof num === 'number'`，絕對不要用 `if (num)`。
- **物件**：檢查 `typeof obj === 'object' && obj !== null`。
- **陣列**：檢查 `Array.isArray(arr) && arr.length > 0`。

### 3. React Native 特細節
- **樣式 (Styling)**：一律使用 `StyleSheet.create({})`。禁止使用行內樣式 (動態數值除外)。
- **圖片**：使用 `<Image />` 或 `react-native-fast-image`。
- **原生模組**：新增原生依賴後，記得執行 `cd ios && pod install`。

### 4. React 19 / Hooks
- 優先使用 **穩定 API (Stable APIs)** (`useState`, `useEffect`, `useMemo` 等)。
- 除非經明確授權，否則避免使用實驗性功能。

---

## 🤖 AI 設定與規則

不同的 AI 工具需要特定的設定檔，以確保它們產生的程式碼符合我們的標準。

| 使用者 / 代理 | 模型 / 工具 | 設定檔案 | 說明 |
| :--- | :--- | :--- | :--- |
| **🧑‍💻 人類 (Human)** | 你 | `.github/CONTRIBUTING.zh-tw.md` | 就是這份檔案！主要指南。 |
| **🤖 Claude** | Anthropic Claude | `CLAUDE.md` | 給 Claude 的指令。 |
| **🤖 Gemini** | Google Gemini | `GEMINI.md` | 給 Gemini 的指令。 |
| **🤖 Cursor** | Cursor AI | `.cursor/rules/` | Cursor 專用的 `.mdc` 規則。 |
| **🤖 Copilot** | GitHub Copilot | `.github/copilot-instructions.md` | 給 Copilot 的指令。 |
| **🤖 Agent** | 通用 Agents | `.agent/rules/` | 自動化代理的拆分規則。 |

---

## ⚠️ 限制行為

### 禁止使用自動重構腳本
- **請勿** 使用 `sed`, `awk` 或 Shell 腳本來批次重構程式碼。
- **原因**：它們無法識別上下文，且經常破壞匯入 (imports)。
- **允許**：使用 AI 重構工具或手動修改。

### 安全性
- **絕對不要** 提交 (commit) 秘密資訊 (secrets)。
- **絕對不要** 在沒有明確理由與註解的情況下停用 Lint 規則 (`eslint-disable`)。
