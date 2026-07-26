# Claude Code Pipeline Lab

## 我如何用 Claude Code 設計一條開發流水線(以 DAW step sequencer 為例)

這是一個實驗性專案。我想驗證的不是「AI 能不能寫程式」,
而是能不能把 Claude Code 組成一條**生成 → 收斂 → 再生成**的開發流水線,
讓我從「寫程式」變成「寫規格 + 設計 AI 的工作流程」。

**最終我做出了一個可以實際操作的音樂編輯器**——
一個 16 步的鼓機,也稱為 step sequencer。
橫軸是時間、縱軸是音色,把格子點亮就等於在那一拍放一個音。
功能很單純,但它從元件、規格到最後的畫面設計,幾乎沒有一行是我手寫的。

完成效果如下:
![](demo_img_gif/demo.gif)

## 線上 Demo

- **[Step Sequencer 實際操作](https://yu-chen-yeh-franky.github.io/ai-pipeline-lab-Step-Sequencer/)** — 成品本體,點格子就會發聲
- **[Storybook 元件庫](https://yu-chen-yeh-franky.github.io/ai-pipeline-lab-Step-Sequencer/storybook/)** — 階段一量產出來的所有元件

專案技術棧: Vue 3 + Storybook

## 我準備的 SKILL

以下都是我自己寫的 Claude Code skill,不是內建功能,原始碼都在 repo 裡:

- **[create-component](https://github.com/yu-chen-yeh-franky/ai-pipeline-lab-Step-Sequencer/blob/master/.claude/skills/create-component/SKILL.md)**
  建元件時,元件 + stories + Showcase 三者一併產生
- **[view-variants](https://github.com/yu-chen-yeh-franky/ai-pipeline-lab-Step-Sequencer/blob/master/.claude/skills/view-variants/SKILL.md)**
  對一個 view 一次生成 N 個視覺變體供挑選

## 核心模式
AI 生成的code 成本很低，所以策略是大量生成再人工挑選

主要流程為:
1. AI自動元件量產
2. 人類撰寫規格
3. AI實作規格
4. AI自動生成多種視覺變體

## 階段一:大量生成元件(發散)
目標是: 生成約 30個 可能是 step sequencer 需要的 Vue 元件 與 對應的 Storybook 方便查看元件效果

先講為什麼第一步是這個。

我對音樂軟體的領域知識其實不足,沒辦法在動手前就想清楚
一個 step sequencer 該長什麼樣、需要哪些控制項。

所以我把「生成元件」當成領域探索的手段:
讓 AI 列出它認為需要的元件,我就能從清單裡反推這類工具的組成。
順便也驗證了 AI 有沒有能力做出這些東西。

這一步的產出有兩個:一批可用的元件,以及我對這個領域的理解。


我是先使用以下提示詞生成待做的元件清單:

```
新增30個常見的 Digital Audio Workstation 的 step sequencer 會用到的元件放在docs/component-backlog.md 的待做清單中, 已經有的不要重複生成
```
產出的 docs/component-backlog.md 長這樣——分成「待做」與「已完成」兩區,
AI 每做完一個元件就把它從上面搬到下面,並附一行簡述:

```markdown
# 元件待做清單(Component Backlog)

自動產生元件的迴圈會從這裡挑第一個未勾選的項目,完成後打勾並附一行簡述。

## 待做

- [ ] BpmControl
- [ ] VelocitySlider
- [ ] TransportControls
- [ ] SwingControl
- [ ] ADSREnvelope
- [ ] FilterCutoffKnob
- [ ] MixerChannelStrip
...(共約 30 項)

## 已完成

- [x] StepTrack — 以多個 MusicCell 組成的單軌步進列,支援音軌名稱與 aria-current 標示目前播放位置
```

這份清單同時是我的領域筆記:光看 AI 列出 SwingControl、Quantize、ADSR、Pan 這些名字,
就大致知道一台 step sequencer 是由哪些控制項組成的。
完整清單在 [docs/component-backlog.md](docs/component-backlog.md)。


而我檢查 docs/component-backlog.md 沒問題後，接著再執行以下提示詞，就可以去睡覺等明早來收成一堆UI (大約跑了兩個小時)

```
/loop 讀取 docs/component-backlog.md,挑「待做」區第一個未勾選的元件,使用 create-component skill 建立元件與 stories,執行 npm run lint 與 npm run type-check 確認通過後,把該項目移到「已完成」區並附一行簡述。若待做清單已空就結束迴圈。每輪只做一個元件。
```

等到元件都生成好後，我就利用 Storybook 查看元件的效果，而這些元件也包含著測試
![](demo_img_gif/epicpen_jfVP3H3zE7.png)

這批元件已經部署上線,可以直接瀏覽:
**[Storybook — 所有元件 Gallery](https://yu-chen-yeh-franky.github.io/ai-pipeline-lab-Step-Sequencer/storybook/?path=/story/overview-%E6%89%80%E6%9C%89%E5%85%83%E4%BB%B6--gallery)**

## 階段二:寫規格(收斂)

提供以下提示詞，請AI來生成規格spec
```
我要做一個 Digital Audio Workstation 的 step sequencer
而目前已經有做好一些元件放在 @src/components/
我需要有基礎的電子音樂的編輯版面 使用者可以開關 @src/components/sequencer/MusicCell.vue
來決定到該時間點 是否播放聲音
請將此需求寫成一份 spec 放在 docs 資料夾中
```

會看到AI生成了規格 [docs/step-sequencer-spec.md](docs/step-sequencer-spec.md)。

而我自行對規格進行了些調整，我傾向先不要把規格寫得太複雜，盡量簡化
接著利用AI，請它提供適合實作 docs/step-sequencer-spec.md 的提示詞範本，它為我生成了如下的提示詞
```
請閱讀 docs/step-sequencer-spec.md 並完整實作這份 spec。

要求:
1. 嚴格照 spec 的範圍實作,「本期不包含」列出的項目一律不要做,也不要自行加料。
2. 實作順序:types → Pinia store(含單元測試)→ MusicCell/StepTrack 受控化改造(含更新 stories 與既有測試)→ useAudioEngine → SequencerView 與路由。
3. 若實作過程中發現需要「新增」spec 未涵蓋的新元件,使用 create-component skill(@.claude/skills/create-component/SKILL.md)建立,確保元件、stories、Showcase 註冊三者一併產生;既有元件的「修改」則不適用此流程,直接依 spec 第 7 節改造。
4. 動手改 MusicCell/StepTrack 之前,先讀現有的元件、stories 和測試,沿用專案既有的寫法與命名慣例。
5. 完成後執行 npm run lint、npm run type-check 和單元測試,全部通過才算完成,並逐條對照第 10 節驗收標準回報結果。
6. 音訊部分無法自動測試,最後告訴我如何手動驗證(啟動方式與操作步驟)。
```
確認沒問題後，我將此提示詞餵給AI，開始自動實作 (大約跑了15分鐘)


## 階段三:視覺變體(再發散)

實作完成後，會看到第一個原始版本，(src/views/SequencerView.vue)，我測試效果後發現還不錯
功能正常，但我對畫面有些意見 覺得有點太精簡了
![](demo_img_gif/epicpen_bAz2XQFju9.png)


我想利用 view-variants SKILL 生成多個變體版本，再進行挑選 (細節可以查看: .claude/skills/view-variants/SKILL.md)

所以我執行以下SKILL 指令

```
/view-variants @src/views/SequencerView.vue  請新增十個變體
```
最終AI做了許多嘗試，生成了各種不同的展示效果，給我挑選 (大約跑了15分鐘)
![](demo_img_gif/epicpen_AI6uFILv0s.png)
![](demo_img_gif/epicpen_FeYxvyTqTK.png)
![](demo_img_gif/epicpen_5VJIhDNzmW.png)

## 總結

回頭看整個流程,我實際動手的地方只有五個:

1. [ 元件量產檢查 backlog 清單 ] => 刪掉不需要的元件
2. [ 寫規格 ] => 刪減 AI 生成的 spec,砍掉過度設計的部分
3. [ 實作 ] => 確認 AI 產出的實作提示詞範圍正確
4. [ 第一版驗收 ] => 手動測試音訊,判斷畫面太精簡
5. [ 視覺變體 ] => 從十個變體中挑選較優秀的設計

過程中沒有寫程式，而是在做整體判斷與規劃

**因為探索的成本降到接近零之後,
可以先大量生成再挑,而不是一次做對**

我認為最難的還是寫規格那一步，
規格難寫是因為我一開始不知道自己要什麼，
階段一之所以存在,本質上是在補這個缺口——
先用低成本的生成把領域摸熟,規格才寫得出來。

換句話說:大量生成不只是為了產能,也是為了讓我有東西可以判斷。
