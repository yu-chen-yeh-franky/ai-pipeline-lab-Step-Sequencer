# Step Sequencer 編輯版面 — 規格文件(Spec)

> 狀態:草稿
> 建立日期:2026-07-25
> 相關文件:[component-backlog.md](./component-backlog.md)

## 1. 目標

打造一個最小可用的電子音樂 step sequencer:

- 使用者透過開/關 `MusicCell` 決定「該時間點是否播放聲音」。
- 按下播放後,播放頭依 BPM 逐步前進,經過「開啟」的格子時發出對應音軌的聲音。

MVP 只做一條核心路徑:**點格子 → 按播放 → 有聲音、播放頭會動**。其餘既有元件的整合(transport、mixer 等)留到下期。

## 2. 範圍

### 本期(MVP)包含

- 一個新的路由頁面 `/sequencer`(SequencerView),使用 `DefaultLayout`。
- 3 軌(Kick / Snare / Hi-Hat)× 16 步的格狀編輯區。
- 播放 / 停止(MVP 用頁面內的普通按鈕,不整合 `TransportControls`)。
- BPM 調整(原生 `<input type="number">`,播放中即時生效)。
- 播放頭視覺標示(沿用 `StepTrack` 的 `currentStep` ring 樣式)。
- 每軌一種 Web Audio API 合成音色(kick / snare / hi-hat)。
- Pattern 狀態集中於 Pinia store。

### 本期不包含(Out of Scope)

- **暫停**:只有播放/停止兩態。
- **每軌靜音/音量**:MVP 只有固定的 master 音量。
- **`TransportControls` / `BpmControl` 受控化整合**:MVP 用普通按鈕與原生 input 取代,下期再換裝。
- Bass 音軌(合成最複雜,牽涉音高)、清空全部按鈕、sessionStorage 持久化。
- 錄音、匯出音檔、MIDI、多 pattern、swing/機率/重音等進階參數、取樣音檔載入。

## 3. 技術背景與現況

| 項目     | 現況                                                                                  |
| -------- | ------------------------------------------------------------------------------------- |
| 框架     | Vue 3.5(`<script setup>` + TypeScript)、Tailwind CSS 4                                |
| 狀態管理 | Pinia(目前僅有範例 `counter` store)                                                   |
| 音訊     | **尚無任何音訊相關依賴**,MVP 直接使用瀏覽器原生 Web Audio API,不新增套件              |
| 元件     | sequencer / transport / mixer 等展示元件已完成(見 backlog),多為「自持狀態」的展示元件 |
| 測試     | Vitest(unit)、Playwright(e2e)、Storybook 10                                           |

## 4. 資料模型

```ts
// src/types/sequencer.ts
export interface SequencerTrack {
  id: 'kick' | 'snare' | 'hihat'; // 同時作為音色識別
  name: string; // 顯示名稱,如 'Kick'
  steps: boolean[]; // 長度 16,true 表示該步觸發
}

export interface SequencerState {
  tracks: SequencerTrack[];
  bpm: number; // 40–240,預設 120
  isPlaying: boolean;
  currentStep: number; // 播放頭位置,停止時為 -1
}
```

預設內容:3 軌 × 16 步,全部關閉,BPM 120。

## 5. 狀態管理 — `useSequencerStore`(Pinia)

新增 `src/stores/sequencer.ts`:

| 分類   | 名稱                                        | 說明                                |
| ------ | ------------------------------------------- | ----------------------------------- |
| state  | `tracks`、`bpm`、`isPlaying`、`currentStep` | 如上資料模型                        |
| action | `toggleStep(trackId, stepIndex)`            | 切換單一格子的開關                  |
| action | `setBpm(value)`                             | 夾限 40–240                         |
| action | `play()` / `stop()`                         | `stop()` 將 `currentStep` 重設為 -1 |
| action | `setCurrentStep(index)`                     | 由音訊引擎於每步呼叫                |

原則:**store 是唯一資料來源(single source of truth)**,元件不再自持業務狀態。

## 6. 音訊引擎 — `useAudioEngine`(composable)

新增 `src/composables/useAudioEngine.ts`,職責:

1. **AudioContext 生命週期**:因瀏覽器 autoplay 政策,`AudioContext` 必須在第一次使用者手勢(按下播放)時建立/resume。
2. **排程(scheduling)**:採用業界標準的 lookahead 排程法(Chris Wilson "A Tale of Two Clocks"):
   - `setInterval` 每 25ms 醒來一次,把未來 100ms 內該發生的 step 用 `AudioContext.currentTime` 精確排入。
   - 不可用 `setInterval` 直接觸發發聲(誤差過大會 groove 跑掉)。
3. **步長計算**:16 步 = 16 分音符,`secondsPerStep = 60 / bpm / 4`。BPM 變更即時反映在下一次排程。
4. **發聲**:每個音色一個合成函式,全部用原生節點,直接接到 master `GainNode`:
   - Kick:sine oscillator 頻率 150→50Hz 快速下滑 + gain envelope。
   - Snare:noise buffer + bandpass + 短 envelope。
   - Hi-Hat:noise buffer + highpass + 極短 envelope。
5. **UI 同步**:排程每個 step 時,同步(以 `requestAnimationFrame` 對齊)呼叫 `store.setCurrentStep()` 更新播放頭。

## 7. 元件改造(僅 2 個)

### 7.1 MusicCell(受控化)

```ts
// 改造後介面
defineProps<{ isOn: boolean }>();
defineEmits<{ toggle: [] }>();
```

- 移除內部 `isOnState`,一律以 `props.isOn` 呈現,點擊只 emit `toggle`。
- 樣式與 `aria-pressed` 行為維持不變。
- 同步更新 stories 與既有測試。

### 7.2 StepTrack(事件上拋)

- 新增 emit `toggle-step: [stepIndex: number]`,將 `MusicCell` 的 `toggle` 帶索引往上拋。
- `steps`、`currentStep`、`trackName` props 維持不變(已是受控形式)。

> 改造原則:props down, events up;元件本身不 import store,保持可在 Storybook 獨立展示。

## 8. 版面設計(SequencerView)

```
┌──────────────────────────────────────────────────────────┐
│  DefaultLayout(既有側欄 / 頁首)                          │
│ ┌──────────────────────────────────────────────────────┐ │
│ │ [▶ 播放 / ■ 停止]   BPM [120]                         │ │
│ ├──────────────────────────────────────────────────────┤ │
│ │ Kick    ■ □ □ □ ■ □ □ □ ■ □ □ □ ■ □ □ □              │ │
│ │ Snare   □ □ □ □ ■ □ □ □ □ □ □ □ ■ □ □ □              │ │
│ │ Hi-Hat  ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■              │ │
│ │          ↑ 播放頭(amber ring)沿步前進                 │ │
│ └──────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

- 上方一列:播放/停止按鈕 + BPM 數字輸入(皆為頁面內簡單元素)。
- 中央格狀編輯區:每軌一列 `StepTrack`(16 個 `MusicCell`);每 4 步以較大間距分組,方便辨識拍點。
- 視覺:沿用現有元件配色(開啟 = emerald、播放頭 = amber ring)。
- RWD:小螢幕時步進區可水平捲動(`overflow-x-auto`)。

## 9. 互動規格

| #   | 操作                 | 預期行為                                              |
| --- | -------------------- | ----------------------------------------------------- |
| 1   | 點擊任一 MusicCell   | 立即切換開/關並更新視覺;播放中也可即時編輯            |
| 2   | 按播放 ▶             | 從 step 0 開始,播放頭逐步前進並循環                   |
| 3   | 播放經過「開」的格子 | 對應音軌發聲,誤差 < 5ms(以排程時間為準)               |
| 4   | 按停止 ■             | 播放頭消失(`currentStep = -1`),下次播放從 step 0 開始 |
| 5   | 調整 BPM             | 播放中即時變速,不中斷播放                             |
| 6   | 離開頁面             | 停止播放並釋放 AudioContext 相關資源                  |

## 10. 驗收標準(Acceptance Criteria)

- [ ] 進入 `/sequencer` 可看到 3 軌 × 16 步的編輯版面與播放/停止/BPM 控制。
- [ ] 點擊格子可開/關,狀態存於 Pinia store。
- [ ] 按播放後,開啟的格子在正確時間點發聲,播放頭同步前進並循環。
- [ ] 停止與 BPM 行為符合第 9 節互動規格。
- [ ] `MusicCell` 受控化後,Storybook 與既有單元測試全數通過。
- [ ] store 的 `toggleStep`/`setBpm`/`play`/`stop` 具備單元測試。
- [ ] `npm run lint`、`npm run type-check` 無錯誤。
