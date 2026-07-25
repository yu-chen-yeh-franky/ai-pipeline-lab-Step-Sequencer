# franky - step sequencer

這是我在研究如何搭配 claude code，才能真正的放大開發效率
而此專案目標是 做一個 Digital Audio Workstation ( step sequencer )

整體思想是利用AI 自動生成30多個可能會用到的Vue 元件
在把元件素材給AI 接著才寫規格，設計第一版 step sequencer
調整好第一版 step sequencer 後，在自動生成多種不同的變體
就像是操作一群工程師去根據這個目前的設計去改良，然後等AI生成好後我再去收成成果
目前我實驗起來效果還不錯，有個初始成果

## 以下是一些開發的紀錄 代整理

新增20個常見的 Digital Audio Workstation 的 step sequencer 會用到的元件放在docs\component-backlog.md 的代做清單中, 已經有的不要重複生成

人工檢查 docs\component-backlog.md 後, 可以自行做一些調整，接著在執行以下指令

```
/loop 讀取 docs/component-backlog.md,挑「待做」區第一個未勾選的元件,使用 create-component skill 建立元件與 stories,執行 npm run lint 與 npm run type-check 確認通過後,把該項目移到「已完成」區並附一行簡述。若待做清單已空就結束迴圈。每輪只做一個元件。
```

7/25 開發紀錄:

使用此提示詞 編寫初始規格 然後我再進行修正

```
我要做一個 Digital Audio Workstation 的 step sequencer
而目前已經有做好一些元件放在 @src/components/
我需要有基礎的電子音樂的編輯版面 使用者可以開關 @src/components/sequencer/MusicCell.vue
來決定到該時間點 是否撥放聲音
請將此需求我寫一份 spec 放在 docs 資料夾
```

```
請閱讀 docs/step-sequencer-spec.md 並完整實作這份 spec。

要求:
1. 嚴格照 spec 的範圍實作,「本期不包含」列出的項目一律不要做,也不要自行加料。
2. 實作順序:types → Pinia store(含單元測試)→ MusicCell/StepTrack 受控化改造(含更新 stories 與既有測試)→ useAudioEngine → SequencerView 與路由。
3. 若實作過程中發現需要「新增」spec 未涵蓋的新元件,使用 create-component skill(@.claude/skills/create-component/SKILL.md)建立,確保元件、stories、Showcase 註冊三者成對產生;既有元件的「修改」則不適用此流程,直接依 spec 第 7 節改造。
4. 動手改 MusicCell/StepTrack 之前,先讀現有的元件、stories 和測試,沿用專案既有的寫法與命名慣例。
5. 完成後執行 npm run lint、npm run type-check 和單元測試,全部通過才算完成,並逐條對照第 10 節驗收標準回報結果。
6. 音訊部分無法自動測試,最後告訴我如何手動驗證(啟動方式與操作步驟)。
```
