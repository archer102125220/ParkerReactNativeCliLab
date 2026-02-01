# Contributing Guide

Welcome to the **ParkerReactNativeCliLab** project! This document outlines the coding standards and guidelines for human developers.

## 🤝 Project Philosophy

We use a "Hybrid Intelligence" approach where Human Developers and AI Agents (Claude, Gemini, Copilot, etc.) collaborate. To ensure consistency, **both Humans and AIs must follow the same strict coding standards**.

## 🚀 Quick Start for Developers

1.  **Read this guide**.
2.  **Configure your AI tools** (see [AI Configuration](#-ai-configuration--rules)).
3.  **Use `pnpm`** for all package management.
4.  **Follow the specialized rules** below.

---

## 📜 Core Coding Standards

### 1. TypeScript & Types
- **Strict Typing**: NEVER use `any`. Use `unknown`, generics, or define a specific interface.
- **Assertions**: Use `as unknown as Type`, never `as any`.
- **Imports**: Use inline type imports: `import { useState, type ReactNode } from 'react'`.

### 2. Runtime Data Validation (Critical)
We do not trust TypeScript types alone at runtime.
- **Strings**: Check `if (str !== '')`, never `if (str)`.
- **Numbers**: Check `typeof num === 'number'`, never `if (num)`.
- **Objects**: Check `typeof obj === 'object' && obj !== null`.
- **Arrays**: Check `Array.isArray(arr) && arr.length > 0`.

### 3. React Native Specifics
- **Styling**: Always use `StyleSheet.create({})`. No inline styles (except for dynamic values).
- **Images**: Use `<Image />` or `react-native-fast-image`.
- **Modules**: Remember to run `cd ios && pod install` after adding native dependencies.

### 4. React 19 / Hooks
- Prioritize **Stable APIs** (`useState`, `useEffect`, `useMemo`, etc.).
- Avoid experimental features unless explicitly authorized.

---

## 🤖 AI Configuration & Rules

Different AI tools require specific configuration files to ensure they generate code that complies with our standards.

| User / Agent | Model / Tool | Configuration File | Description |
| :--- | :--- | :--- | :--- |
| **🧑‍💻 Human** | You | `CONTRIBUTING.md` | This file! The master guide. |
| **🤖 Claude** | Anthropic Claude | `CLAUDE.md` | Instructions for Claude. |
| **🤖 Gemini** | Google Gemini | `GEMINI.md` | Instructions for Gemini. |
| **🤖 Cursor** | Cursor AI | `.cursor/rules/` | Cursor-specific `.mdc` rules. |
| **🤖 Copilot** | GitHub Copilot | `.github/copilot-instructions.md` | Instructions for Copilot. |
| **🤖 Agent** | Generic Agents | `.agent/rules/` | Decomposed rules for autonomous agents. |

---

## ⚠️ Restricted Actions

### No Automated Refactoring Scripts
- **Do NOT** use `sed`, `awk`, or shell scripts to batch refactor code.
- **Reason**: They are blind to context and often break imports.
- **Allowed**: Use AI-based refactoring tools or manual changes.

### Security
- **Never** commit secrets.
- **Never** disable lint rules (`eslint-disable`) without explicit reason and comment.
