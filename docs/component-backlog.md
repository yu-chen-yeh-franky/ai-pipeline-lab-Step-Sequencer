# 元件待做清單(Component Backlog)

自動產生元件的迴圈會從這裡挑第一個未勾選的項目,完成後打勾並附一行簡述。
你也可以隨時自己加想法進來(一行一個,格式照舊)。

## 待做


## 已完成

(完成的項目移到這裡,格式:`- [x] 名稱 — 簡述`)

- [x] StepTrack — 以多個 MusicCell 組成的單軌步進列,支援音軌名稱與 aria-current 標示目前播放位置
- [x] BpmControl — BPM 數值控制器,支援加減按鈕、直接輸入與垂直拖曳調整,數值夾限在上下限內
- [x] VelocitySlider — 垂直力度滑桿,即時顯示數值,支援方向鍵/PageUp/PageDown/Home/End 鍵盤調整
- [x] TransportControls — 播放控制列,含播放/暫停切換、停止與錄音按鈕,並以狀態點與文字即時顯示目前播放/錄音狀態
- [x] PatternSelector — 多組步進樣式切換器,支援點選切換、複製目前樣式到空白槽與清除樣式內容,並以圓點標示各槽是否已填入
- [x] TrackControls — 單軌控制列,含靜音(M)與獨奏(S)切換按鈕及 0–100 音量滑桿,即時顯示音量數值,靜音時滑桿降低透明度提示
- [x] SwingControl — 搖擺量旋鈕,以 role="slider" 提供無障礙語意,指針依數值旋轉,支援方向鍵/PageUp/PageDown/Home/End 與垂直拖曳調整並夾限在上下限
- [x] MasterVolumeFader — 主音量水平推桿,以 range input 提供無障礙語意與方向鍵調整,含分貝刻度標記、即時 dB 數值顯示,並在下限時以 -∞ 呈現靜音
- [x] TimeSignatureSelector — 拍號選擇器,以 +/- 步進調整分子(1–16)與分母(2 的次方),並提供 4/4、3/4、2/4、6/8、5/4、7/8 常見拍號快捷鈕,以 aria-pressed 標示目前選中
- [x] QuantizeSelector — 量化格點選擇器,以 role="radiogroup" 與原生 radio 提供無障礙語意與方向鍵切換,分「直線格點」(1/4–1/32)與「三連音」兩組,並即時顯示目前選取格點說明
- [x] MetronomeToggle — 節拍器開關按鈕,以 aria-pressed 與狀態點標示開/關,並附 0–100 音量滑桿,關閉時降低透明度提示且即時顯示音量數值
- [x] TapTempoButton — 打拍測速按鈕,記錄最近數次拍點以相鄰間隔平均換算 BPM(夾限 20–300),超過逾時自動重新測量並可一鍵清除
- [x] LoopRegionControl — 循環區段控制,以 +/- 步進調整起訖小節並維持起 < 終,附 aria-pressed 循環開關與即時循環長度顯示
- [x] PatternLengthControl — 樣式步數控制,以 role="radiogroup" 與原生 radio 切換 8/16/32/64 步,支援方向鍵並即時反映目前長度
- [x] PanKnob — 聲相旋鈕,以 role="slider" 提供 L–C–R 定位與指針旋轉,支援方向鍵/PageUp/PageDown/Home/End、垂直拖曳調整並可雙擊歸中
- [x] LevelMeter — 電平表,以 role="meter" 表達 RMS 電平並以色階(綠/黃/紅)呈現,含峰值保持標線、峰值 dB 數值與超過門檻的 Clip 警示
- [x] StepProbabilityLane — 步進觸發機率編輯列,每格以 role="slider" 逐格設定 0–100% 觸發機率,支援方向鍵/PageUp/PageDown/Home/End 與垂直拖曳,填充高度即時反映機率
- [x] AccentLane — 重音編輯列,每格點擊循環切換重音強度(0–maxLevel,達最大回 0),以色階(灰/黃/橘/紅)與數值顯示強度,強度值納入 aria-label 供讀屏器辨識
- [x] GateLengthControl — 音符閘門長度控制,以 range input 提供無障礙語意與方向鍵調整 0–100% 延續比例,並以填充條視覺化音符在步長內的延續長度
- [x] ADSREnvelope — ADSR 包絡編輯器,以 SVG 繪出包絡曲線並提供四個 role="slider" 節點(起音/衰減/延持/釋放),支援拖曳與方向鍵/Home/End 調整
- [x] FilterCutoffKnob — 濾波器截止頻率旋鈕,以 role="slider" 對數對應 20Hz–20kHz(自動以 Hz/kHz 顯示),支援方向鍵/PageUp/PageDown/Home/End 與拖曳,並附 0–100 共振副控滑桿
- [x] WaveformDisplay — 波形顯示,以 SVG 繪製取樣波形並支援播放游標與選取區間標示,以 role="img" 與文字說明同步描述播放位置與選取範圍
- [x] XYPad — 二維 XY 觸控板,同時輸出 X/Y(0–100)兩個參數,支援方向鍵/PageUp/PageDown/Home 與拖曳調整,控制點與座標文字即時反映位置
- [x] KeyScaleSelector — 調性與音階選擇器,以 select 選根音、radiogroup 選音階類型(大調/小調/五聲大調/五聲小調/多利安),即時計算並顯示調性名稱與音高集合
- [x] PlayDirectionSelector — 播放方向選擇器,以 role="radiogroup" 與原生 radio 切換順向/反向/來回/隨機四種模式,附圖示與方向鍵支援,並即時顯示目前方向
- [x] MixerChannelStrip — 混音通道條,於單一直向通道整合垂直音量推桿、PanKnob 聲相、LevelMeter 電平表與靜音(M)/獨奏(S)切換,靜音時推桿降低透明度提示
- [x] ClipLauncher — 片段啟動格,以格狀排列片段並以色階/圖示顯示空/停止/佇列/播放中狀態,點擊觸發或停止,空格停用,狀態納入 aria-label
- [x] MasterClockDisplay — 主時鐘位置顯示,以 小節:拍:tick 格式即時顯示播放頭位置,小節補三位、tick 依 ticksPerBeat 解析度補零,並以 role="timer" 表達
