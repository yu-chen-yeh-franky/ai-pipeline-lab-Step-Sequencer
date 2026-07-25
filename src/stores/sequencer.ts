import { ref } from 'vue';
import { defineStore } from 'pinia';

import type { SequencerTrack, SequencerTrackId } from '@/types/sequencer';

// 一個 pattern 的步數(16 分音符 × 16 步 = 一小節)
export const STEP_COUNT = 16;

export const MIN_BPM = 40;
export const MAX_BPM = 240;
export const DEFAULT_BPM = 120;

// 停止時的播放頭位置
export const NO_STEP = -1;

// 預設 3 軌 × 16 步,全部關閉
function createDefaultTracks(): SequencerTrack[] {
  const definitions: { id: SequencerTrackId; name: string }[] = [
    { id: 'kick', name: 'Kick' },
    { id: 'snare', name: 'Snare' },
    { id: 'hihat', name: 'Hi-Hat' },
  ];

  return definitions.map(({ id, name }) => ({
    id,
    name,
    steps: Array.from({ length: STEP_COUNT }, () => false),
  }));
}

// Pattern 狀態的唯一資料來源(single source of truth),元件不自持業務狀態
export const useSequencerStore = defineStore('sequencer', () => {
  const tracks = ref<SequencerTrack[]>(createDefaultTracks());
  const bpm = ref(DEFAULT_BPM);
  const isPlaying = ref(false);
  const currentStep = ref(NO_STEP);

  // 切換單一格子的開關
  function toggleStep(trackId: SequencerTrackId, stepIndex: number) {
    const track = tracks.value.find((item) => item.id === trackId);
    if (!track) return;

    const isOn = track.steps[stepIndex];
    // 索引超出範圍時不做任何事
    if (isOn === undefined) return;

    track.steps[stepIndex] = !isOn;
  }

  // 設定 BPM,夾限在 40–240
  function setBpm(value: number) {
    if (!Number.isFinite(value)) return;
    bpm.value = Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(value)));
  }

  // 開始播放:播放頭由音訊引擎從 step 0 開始推進
  function play() {
    isPlaying.value = true;
    currentStep.value = NO_STEP;
  }

  // 停止播放:播放頭消失,下次播放從 step 0 開始
  function stop() {
    isPlaying.value = false;
    currentStep.value = NO_STEP;
  }

  // 由音訊引擎於每步呼叫,更新播放頭位置
  function setCurrentStep(index: number) {
    currentStep.value = index;
  }

  return {
    tracks,
    bpm,
    isPlaying,
    currentStep,
    toggleStep,
    setBpm,
    play,
    stop,
    setCurrentStep,
  };
});
