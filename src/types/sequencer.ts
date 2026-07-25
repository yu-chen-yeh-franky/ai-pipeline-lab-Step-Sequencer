// Step sequencer 的資料模型定義

// 音軌識別碼,同時作為音色識別
export type SequencerTrackId = 'kick' | 'snare' | 'hihat';

export interface SequencerTrack {
  id: SequencerTrackId;
  // 顯示名稱,如 'Kick'
  name: string;
  // 長度 16,true 表示該步觸發
  steps: boolean[];
}

export interface SequencerState {
  tracks: SequencerTrack[];
  // 40–240,預設 120
  bpm: number;
  isPlaying: boolean;
  // 播放頭位置,停止時為 -1
  currentStep: number;
}
