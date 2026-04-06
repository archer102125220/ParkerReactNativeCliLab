/**
 * screens/NativeModuleScreen.tsx
 *
 * 示範如何從 TypeScript 端呼叫自定義 Native Module。
 *
 * 資料流：
 *   TS (這個畫面)
 *     → modules/NativeAlertModule.ts  (Bridge 橋接層)
 *       → Android: NativeAlertModule.kt  (Kotlin，AlertDialog)
 *       → iOS:     NativeAlertModule.m   (Obj-C，UIAlertController)
 *     ← Promise 回傳 'confirm' | 'cancel' 給 TS
 */

import {
  useCallback,
  useReducer,
} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import NativeAlertModule, {
  type AlertResult,
} from '../modules/NativeAlertModule';

// ─── Types ────────────────────────────────────────────────────────────────────

interface LogEntry {
  id: number;
  timestamp: string;
  message: string;
}

interface State {
  isLoading: boolean;
  log: LogEntry[];
}

type Action =
  | { type: 'START_CALL' }
  | { type: 'LOG_RESULT'; payload: string }
  | { type: 'LOG_ERROR'; payload: string }
  | { type: 'CLEAR_LOG' };

// ─── Reducer ──────────────────────────────────────────────────────────────────

let logIdCounter = 0;

function createEntry(message: string): LogEntry {
  const now = new Date();
  const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

  logIdCounter += 1;
  return { id: logIdCounter, timestamp, message };
}

const initialState: State = {
  isLoading: false,
  log: [],
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'START_CALL':
      return { ...state, isLoading: true };
    case 'LOG_RESULT':
      return {
        isLoading: false,
        log: [createEntry(action.payload), ...state.log],
      };
    case 'LOG_ERROR':
      return {
        isLoading: false,
        log: [createEntry(`❌ 錯誤：${action.payload}`), ...state.log],
      };
    case 'CLEAR_LOG':
      return { ...state, log: [] };
    default:
      return state;
  }
}

// ─── Result label ─────────────────────────────────────────────────────────────

function resultLabel(result: AlertResult): string {
  if (result === 'confirm') {
    return '✅ 使用者點擊了「確認」';
  }
  return '❌ 使用者點擊了「取消」';
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function NativeModuleScreen() {
  const insets = useSafeAreaInsets();
  const [state, dispatch] = useReducer(reducer, initialState);

  /**
   * 呼叫 Native Module 的入口點。
   *
   * 步驟說明：
   * 1. dispatch START_CALL → 顯示 loading 狀態
   * 2. await NativeAlertModule.showAlert(...)
   *    → Bridge 把呼叫傳給原生端
   *    → Android: AlertDialog / iOS: UIAlertController 顯示
   *    → 使用者點擊按鈕後 Promise resolve
   * 3. dispatch LOG_RESULT → 把結果記錄到畫面
   */
  const handleShowAlert = useCallback(async () => {
    dispatch({ type: 'START_CALL' });

    try {
      const result = await NativeAlertModule.showAlert(
        '來自原生的彈窗',
        '這個彈窗由原生平台繪製：\n• Android → AlertDialog (Kotlin)\n• iOS → UIAlertController (Obj-C)\n\n透過 Native Module Bridge 由 TypeScript 呼叫。',
      );

      dispatch({
        type: 'LOG_RESULT',
        payload: `呼叫 showAlert()：${resultLabel(result)}`,
      });
    } catch (error: unknown) {
      const message =
        typeof error === 'object' && error !== null && 'message' in error
          ? String((error as { message: unknown }).message)
          : '未知錯誤';

      dispatch({ type: 'LOG_ERROR', payload: message });
    }
  }, []);

  const handleClearLog = useCallback(() => {
    dispatch({ type: 'CLEAR_LOG' });
  }, []);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Native Module Bridge 範例</Text>
        <Text style={styles.headerSub}>
          TS → Bridge → Android (Kotlin) / iOS (Obj-C)
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Architecture Card ── */}
        <View style={styles.archCard}>
          <Text style={styles.archTitle}>📐 呼叫鏈架構</Text>
          <View style={styles.archRow}>
            <Text style={styles.archStep}>TypeScript 端</Text>
            <Text style={styles.archArrow}>↓</Text>
            <Text style={styles.archStep}>
              {'modules/NativeAlertModule.ts\n(NativeModules bridge 橋接層)'}
            </Text>
            <Text style={styles.archArrow}>↓</Text>
            <View style={styles.archBranch}>
              <Text style={[styles.archStep, styles.archAndroid]}>
                🤖 Android{'\n'}NativeAlertModule.kt
              </Text>
              <Text style={[styles.archStep, styles.archIos]}>
                🍎 iOS{'\n'}NativeAlertModule.m
              </Text>
            </View>
            <Text style={styles.archArrow}>↓</Text>
            <Text style={styles.archStep}>
              {'Promise<\'confirm\' | \'cancel\'> 回傳 TS'}
            </Text>
          </View>
        </View>

        {/* ── Call Button ── */}
        <TouchableOpacity
          style={[styles.callBtn, state.isLoading && styles.callBtnDisabled]}
          onPress={handleShowAlert}
          disabled={state.isLoading}
          activeOpacity={0.75}
        >
          <Text style={styles.callBtnText}>
            {state.isLoading ? '等待原生回應中…' : '🚀 呼叫原生彈窗 API'}
          </Text>
          <Text style={styles.callBtnSub}>
            NativeAlertModule.showAlert(title, message)
          </Text>
        </TouchableOpacity>

        {/* ── Log Section ── */}
        <View style={styles.logHeader}>
          <Text style={styles.logTitle}>呼叫結果紀錄</Text>
          {state.log.length > 0 && (
            <TouchableOpacity onPress={handleClearLog}>
              <Text style={styles.logClear}>清除</Text>
            </TouchableOpacity>
          )}
        </View>

        {state.log.length === 0 ? (
          <View style={styles.logEmpty}>
            <Text style={styles.logEmptyText}>
              尚未呼叫任何 Native Module，點擊上方按鈕開始
            </Text>
          </View>
        ) : (
          state.log.map(entry => (
            <View key={entry.id} style={styles.logEntry}>
              <Text style={styles.logTime}>{entry.timestamp}</Text>
              <Text style={styles.logMessage}>{entry.message}</Text>
            </View>
          ))
        )}

        <View style={{ height: insets.bottom + 24 }} />
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0F0F11',
  },

  // Header
  header: {
    backgroundColor: '#18181B',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#27272A',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F4F4F5',
  },
  headerSub: {
    fontSize: 12,
    color: '#71717A',
    marginTop: 3,
  },

  // Scroll
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },

  // Architecture card
  archCard: {
    backgroundColor: '#18181B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  archTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#A1A1AA',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  archRow: {
    alignItems: 'center',
    gap: 6,
  },
  archStep: {
    fontSize: 13,
    color: '#D4D4D8',
    textAlign: 'center',
    backgroundColor: '#27272A',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    overflow: 'hidden',
  },
  archArrow: {
    fontSize: 16,
    color: '#52525B',
  },
  archBranch: {
    flexDirection: 'row',
    gap: 8,
  },
  archAndroid: {
    borderWidth: 1,
    borderColor: '#22C55E',
    color: '#86EFAC',
  },
  archIos: {
    borderWidth: 1,
    borderColor: '#3B82F6',
    color: '#93C5FD',
  },

  // Call button
  callBtn: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  callBtnDisabled: {
    opacity: 0.5,
  },
  callBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  callBtnSub: {
    fontSize: 11,
    color: '#C4B5FD',
    fontFamily: 'monospace',
  },

  // Log
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  logTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#71717A',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  logClear: {
    fontSize: 13,
    color: '#7C3AED',
    fontWeight: '600',
  },
  logEmpty: {
    backgroundColor: '#18181B',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#27272A',
    borderStyle: 'dashed',
  },
  logEmptyText: {
    fontSize: 13,
    color: '#52525B',
    textAlign: 'center',
    lineHeight: 20,
  },
  logEntry: {
    backgroundColor: '#18181B',
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#7C3AED',
  },
  logTime: {
    fontSize: 11,
    color: '#52525B',
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  logMessage: {
    fontSize: 14,
    color: '#D4D4D8',
    lineHeight: 20,
  },
});
