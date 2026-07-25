# franky - step sequencer

這是我在研究如何搭配 claude code，才能真正的放大開發效率

而此專案目標是 做一個 Digital Audio Workstation ( step sequencer )，效果如下:
![](demo_img_gif/demo.gif)

我記錄了專案是如何結合AI 進行開發的，包含提示詞與我用到SKILL

整體核心是要最大化的利用 AI 可以低成本生成程式碼的能力

## 開發步驟如下:

1. 利用AI 自動生成約 30個 可能是 step sequencer 需要的 Vue 元件 與 對應的 Storybook 方便查看元件效果

利用以下提示詞生成要做的元件清單

```
新增30個常見的 Digital Audio Workstation 的 step sequencer 會用到的元件放在docs\component-backlog.md 的代做清單中, 已經有的不要重複生成
```

人工檢查 docs\component-backlog.md 後, 可以自行做一些調整，接著在執行以下指令，就可以去睡覺等明早來收成一堆UI

```
/loop 讀取 docs/component-backlog.md,挑「待做」區第一個未勾選的元件,使用 create-component skill 建立元件與 stories,執行 npm run lint 與 npm run type-check 確認通過後,把該項目移到「已完成」區並附一行簡述。若待做清單已空就結束迴圈。每輪只做一個元件。
```

等到元件都生成好後，可以在 Storybook 中查看效果
![](demo_img_gif/epicpen_jfVP3H3zE7.png)


2. 提供以下提示詞，請AI來生成規格spec

```
我要做一個 Digital Audio Workstation 的 step sequencer
而目前已經有做好一些元件放在 @src/components/
我需要有基礎的電子音樂的編輯版面 使用者可以開關 @src/components/sequencer/MusicCell.vue
來決定到該時間點 是否撥放聲音
請將此需求寫成一份 spec 放在 docs 資料夾中
```

3. 會看到AI生成了規格 docs\step-sequencer-spec.md
4. 人工介入，對規格進行調整，我傾向先不要把規格寫得太複雜，盡量簡化
5. 利用AI 請它提供適合實作 docs\step-sequencer-spec.md 的提示詞範本，可能生成如下提示詞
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
確認沒問題後，就將此提示詞餵給AI，開始自動實作

6. 實作完成後，會看到第一個原始版本，(src\views\SequencerView.vue)，我測試效果後發現還不錯
功能正常，但我對畫面有些意見 覺得有點太精簡了
![](demo_img_gif/epicpen_bAz2XQFju9.png)

7. 所以我想利用 view-variants SKILL 生成多個變體版本，再進行挑選 (細節可以查看: .claude\skills\view-variants\SKILL.md)
   例如執行以下SKILL 指令

```
/view-variants @src/views/SequencerView.vue  請新增十個變體
```
最終AI做了許多嘗試，生成的各種不同的展示效果，給我挑選
![](demo_img_gif/epicpen_AI6uFILv0s.png)
![](demo_img_gif/epicpen_FeYxvyTqTK.png)
![](demo_img_gif/epicpen_5VJIhDNzmW.png)


8. 完成，我這次的工作流實驗算是順利達成

## 總結:
這整體的想法核心是，以前總是由架構師先去要求工程師做出一些基礎UI

而架構師再對 基礎的 UI 進行檢查與設計規格

接著請工程師開始依據規格實作
而最後再依據第一版本進行各種修改

現在這流程就是讓AI大量的參與模糊且隨機的探索行為

我的角色變成寫規格與設計AI的工作流程

