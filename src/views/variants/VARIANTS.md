# Sequencer 設計變體

基準:[src/views/SequencerView.vue](../SequencerView.vue)。

三個變體的**行為完全相同**:同一個 `useSequencerStore`、同一個 `useAudioEngine`、`audioEngine.start()` 一樣綁在播放按鈕的 click handler 上,同樣渲染 `StepTrack` 並傳入相同的 props / 監聽 `toggle-step`。差別只在 template 結構與 Tailwind class。

`MusicCell` / `StepTrack` 一律沒有改動;變體要換格子外觀時,是從父層用 Tailwind 的任意變體選擇器(`[&_button[aria-pressed=true]]:…`、`[&_li[aria-current]]:…`)覆蓋,靠後代選擇器的權重取勝,不動共用元件。

---

## 變體 1 — 擬物硬體

- **主張**:這是一台機器,不是一個網頁。
- **看點**:漸層金屬機殼與銘板、按下去會沉下去的實體按鍵、琥珀色 LCD 速度讀數、內凹的編輯井,格子是會發光的橡膠打擊墊。編輯區上方有一條逐格對齊的 1–16 節拍尺,每拍第一格是琥珀色。
- **取捨**:視覺最重,陰影與漸層多;資訊密度最低,三軌就幾乎佔滿一屏,音軌一多就要捲。深色機殼在亮色 sidebar 旁邊會有明顯色塊落差。
- **路由**:`/variants/sequencer/1`

## 變體 2 — 極簡排版驅動

- **主張**:速度就是標題,其餘一律讓路。
- **看點**:BPM 以 `clamp(3.5rem, 11vw, 8rem)` 的巨大細體數字當主視覺,而且那個數字本身就是輸入框,點下去直接改。走帶控制是帶 CSS 三角形/方塊字符的文字按鈕。格子縮成音符點,每 4 步一道小節線,全頁唯一的顏色是播放頭的暖色光暈。
- **取捨**:格子的視覺尺寸只有 10px(用透明邊框 + `bg-clip-content` 把 36px 命中區保留下來,所以觸控仍然好按,但「看起來」很小,遠距離辨識度差)。留白極多,一屏塞不下太多音軌。三個變體裡它離基準版最遠,最需要你確認能不能接受。
- **路由**:`/variants/sequencer/2`

## 變體 3 — 專業 DAW 密集型

- **主張**:一眼看完整個 pattern,手不離鍵盤。
- **看點**:版面骨架換掉了——頂端一條黏著捲動區的工具列(走帶鈕 + Tempo + Position 讀數 + 狀態標籤),底下是佔滿其餘空間的編輯區。格子縮到 28px、斑馬紋音軌列、每軌各自的代表色(Kick 藍 / Snare 紫 / Hi-Hat 青)。工具列上的 Position 是由 `store.currentStep` 換算出來的「小節.拍.十六分音符」讀數,純顯示、不影響行為。
- **取捨**:資訊密度換來的是觸控友善度下降(28px 低於 44px 的觸控建議值)。多了一個 `computed` 做位置換算——它只讀 store,不寫入,但確實是基準版沒有的顯示欄位。淺灰工具列與現有 layout 的白色 header 相鄰時,分界會比較弱。
- **路由**:`/variants/sequencer/3`

---

## 怎麼比

```bash
npm run dev
```

sidebar 已經掛好三個連結,或直接開 `/variants/sequencer/1`、`/2`、`/3`。每個變體都做得到基準版的全部四件事:播放、停止、改 BPM、點任一格切換。
