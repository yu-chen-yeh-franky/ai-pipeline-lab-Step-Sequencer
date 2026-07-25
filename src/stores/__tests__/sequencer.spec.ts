import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

import {
  DEFAULT_BPM,
  MAX_BPM,
  MIN_BPM,
  NO_STEP,
  STEP_COUNT,
  useSequencerStore,
} from '../sequencer';

describe('useSequencerStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  describe('初始狀態', () => {
    it('提供 3 軌 × 16 步、全部關閉的預設 pattern', () => {
      const store = useSequencerStore();

      expect(store.tracks.map((track) => track.id)).toEqual(['kick', 'snare', 'hihat']);
      expect(store.tracks.map((track) => track.name)).toEqual(['Kick', 'Snare', 'Hi-Hat']);
      for (const track of store.tracks) {
        expect(track.steps).toHaveLength(STEP_COUNT);
        expect(track.steps.every((isOn) => isOn === false)).toBe(true);
      }
    });

    it('預設 BPM 為 120、未播放、播放頭為 -1', () => {
      const store = useSequencerStore();

      expect(store.bpm).toBe(DEFAULT_BPM);
      expect(store.isPlaying).toBe(false);
      expect(store.currentStep).toBe(NO_STEP);
    });
  });

  describe('toggleStep', () => {
    it('切換指定音軌的單一格子', () => {
      const store = useSequencerStore();

      store.toggleStep('snare', 4);
      expect(store.tracks[1]?.steps[4]).toBe(true);

      store.toggleStep('snare', 4);
      expect(store.tracks[1]?.steps[4]).toBe(false);
    });

    it('不影響其他格子與其他音軌', () => {
      const store = useSequencerStore();

      store.toggleStep('kick', 0);

      expect(store.tracks[0]?.steps[0]).toBe(true);
      expect(store.tracks[0]?.steps.slice(1).every((isOn) => isOn === false)).toBe(true);
      expect(store.tracks[1]?.steps.every((isOn) => isOn === false)).toBe(true);
      expect(store.tracks[2]?.steps.every((isOn) => isOn === false)).toBe(true);
    });

    it('索引超出範圍時不改變任何狀態', () => {
      const store = useSequencerStore();

      store.toggleStep('hihat', STEP_COUNT);
      store.toggleStep('hihat', -1);

      expect(store.tracks[2]?.steps).toHaveLength(STEP_COUNT);
      expect(store.tracks[2]?.steps.every((isOn) => isOn === false)).toBe(true);
    });
  });

  describe('setBpm', () => {
    it('設定範圍內的整數 BPM', () => {
      const store = useSequencerStore();

      store.setBpm(140);
      expect(store.bpm).toBe(140);
    });

    it('把超出範圍的數值夾限在 40–240', () => {
      const store = useSequencerStore();

      store.setBpm(10);
      expect(store.bpm).toBe(MIN_BPM);

      store.setBpm(999);
      expect(store.bpm).toBe(MAX_BPM);
    });

    it('小數會四捨五入', () => {
      const store = useSequencerStore();

      store.setBpm(128.4);
      expect(store.bpm).toBe(128);
    });

    it('非有效數值時維持原值', () => {
      const store = useSequencerStore();

      store.setBpm(150);
      store.setBpm(Number.NaN);

      expect(store.bpm).toBe(150);
    });
  });

  describe('play / stop', () => {
    it('play 會開始播放,並讓播放頭從 step 0 重新開始', () => {
      const store = useSequencerStore();
      store.setCurrentStep(9);

      store.play();

      expect(store.isPlaying).toBe(true);
      expect(store.currentStep).toBe(NO_STEP);
    });

    it('stop 會停止播放並把播放頭重設為 -1', () => {
      const store = useSequencerStore();
      store.play();
      store.setCurrentStep(7);

      store.stop();

      expect(store.isPlaying).toBe(false);
      expect(store.currentStep).toBe(NO_STEP);
    });

    it('停止不會清掉已編輯的 pattern', () => {
      const store = useSequencerStore();
      store.toggleStep('kick', 0);

      store.play();
      store.stop();

      expect(store.tracks[0]?.steps[0]).toBe(true);
    });
  });

  describe('setCurrentStep', () => {
    it('更新播放頭位置', () => {
      const store = useSequencerStore();

      store.setCurrentStep(0);
      expect(store.currentStep).toBe(0);

      store.setCurrentStep(15);
      expect(store.currentStep).toBe(15);
    });
  });
});
