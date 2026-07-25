import { onBeforeUnmount } from 'vue';

import { STEP_COUNT, useSequencerStore } from '@/stores/sequencer';
import type { SequencerTrackId } from '@/types/sequencer';

// 排程器醒來的間隔(毫秒)
const LOOKAHEAD_INTERVAL_MS = 25;
// 每次醒來時往前排入的時間範圍(秒)
const SCHEDULE_AHEAD_TIME = 0.1;
// 按下播放後的起始緩衝(秒),讓第一步也能精準排入
const START_DELAY = 0.05;
// MVP 只有固定的 master 音量
const MASTER_GAIN = 0.8;
// 合成用白噪音的長度(秒)
const NOISE_DURATION = 0.5;

// 排入音訊排程、但還沒到發聲時間的 step
interface PendingStep {
  index: number;
  time: number;
}

// 以 lookahead 排程法(Chris Wilson "A Tale of Two Clocks")驅動 sequencer 發聲:
// setInterval 只負責「提前把未來的 step 排進 AudioContext 時間軸」,不直接觸發發聲。
export function useAudioEngine() {
  const store = useSequencerStore();

  let audioContext: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let noiseBuffer: AudioBuffer | null = null;

  let schedulerTimer: ReturnType<typeof setInterval> | null = null;
  let animationFrame: number | null = null;

  // 下一步要發聲的 AudioContext 時間(秒)
  let nextStepTime = 0;
  // 下一步的 step 索引
  let nextStepIndex = 0;
  // 等待對齊播放頭的 step 佇列
  let pendingSteps: PendingStep[] = [];

  // 0.5 秒的白噪音,供小鼓與 hi-hat 取用
  function createNoiseBuffer(context: AudioContext) {
    const length = Math.floor(context.sampleRate * NOISE_DURATION);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      channel[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  // AudioContext 生命週期:因瀏覽器 autoplay 政策,
  // 必須在第一次使用者手勢(按下播放)時才建立/resume。
  function ensureContext() {
    if (!audioContext || !masterGain) {
      const context = new AudioContext();
      const output = context.createGain();
      output.gain.value = MASTER_GAIN;
      output.connect(context.destination);

      audioContext = context;
      masterGain = output;
      noiseBuffer = createNoiseBuffer(context);
    }

    return { context: audioContext, output: masterGain };
  }

  // Kick:sine oscillator 頻率 150→50Hz 快速下滑 + gain envelope
  function playKick(context: AudioContext, output: GainNode, time: number) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(150, time);
    oscillator.frequency.exponentialRampToValueAtTime(50, time + 0.12);

    gain.gain.setValueAtTime(1, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);

    oscillator.connect(gain).connect(output);
    oscillator.start(time);
    oscillator.stop(time + 0.36);
  }

  // Snare:noise buffer + bandpass + 短 envelope
  function playSnare(
    context: AudioContext,
    output: GainNode,
    buffer: AudioBuffer,
    time: number,
  ) {
    const source = context.createBufferSource();
    source.buffer = buffer;

    const bandpass = context.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1800;
    bandpass.Q.value = 0.8;

    const gain = context.createGain();
    gain.gain.setValueAtTime(0.7, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    source.connect(bandpass).connect(gain).connect(output);
    source.start(time);
    source.stop(time + 0.2);
  }

  // Hi-Hat:noise buffer + highpass + 極短 envelope
  function playHiHat(
    context: AudioContext,
    output: GainNode,
    buffer: AudioBuffer,
    time: number,
  ) {
    const source = context.createBufferSource();
    source.buffer = buffer;

    const highpass = context.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 8000;

    const gain = context.createGain();
    gain.gain.setValueAtTime(0.35, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

    source.connect(highpass).connect(gain).connect(output);
    source.start(time);
    source.stop(time + 0.06);
  }

  function triggerVoice(trackId: SequencerTrackId, time: number) {
    const { context, output } = ensureContext();
    const buffer = noiseBuffer ?? createNoiseBuffer(context);

    switch (trackId) {
      case 'kick':
        playKick(context, output, time);
        break;
      case 'snare':
        playSnare(context, output, buffer, time);
        break;
      case 'hihat':
        playHiHat(context, output, buffer, time);
        break;
    }
  }

  // 16 步 = 16 分音符
  function secondsPerStep() {
    return 60 / store.bpm / 4;
  }

  // 把某一步「開啟」的音軌排入指定的 AudioContext 時間
  function scheduleStep(index: number, time: number) {
    for (const track of store.tracks) {
      if (track.steps[index]) {
        triggerVoice(track.id, time);
      }
    }
  }

  // 每 25ms 醒來一次,把未來 100ms 內該發生的 step 精確排入
  function scheduler() {
    const context = audioContext;
    if (!context) return;

    while (nextStepTime < context.currentTime + SCHEDULE_AHEAD_TIME) {
      scheduleStep(nextStepIndex, nextStepTime);
      pendingSteps.push({ index: nextStepIndex, time: nextStepTime });

      // 每次推進都重新讀取 BPM,調整 BPM 時下一步就會即時變速
      nextStepTime += secondsPerStep();
      nextStepIndex = (nextStepIndex + 1) % STEP_COUNT;
    }
  }

  // UI 同步:用 requestAnimationFrame 把播放頭對齊到實際發聲時間
  function updatePlayhead() {
    const context = audioContext;
    if (!context) return;

    let due = pendingSteps[0];
    while (due && due.time <= context.currentTime) {
      store.setCurrentStep(due.index);
      pendingSteps.shift();
      due = pendingSteps[0];
    }

    animationFrame = requestAnimationFrame(updatePlayhead);
  }

  // 開始播放(必須由使用者手勢觸發)
  async function start() {
    if (store.isPlaying) return;

    const { context } = ensureContext();
    if (context.state === 'suspended') {
      await context.resume();
    }

    nextStepIndex = 0;
    nextStepTime = context.currentTime + START_DELAY;
    pendingSteps = [];

    store.play();

    // 先排一次,不必等第一個 interval 才開始發聲
    scheduler();
    schedulerTimer = setInterval(scheduler, LOOKAHEAD_INTERVAL_MS);
    animationFrame = requestAnimationFrame(updatePlayhead);
  }

  // 停止播放:播放頭消失,下次播放從 step 0 開始
  function stop() {
    if (schedulerTimer !== null) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }

    pendingSteps = [];
    store.stop();
  }

  // 離開頁面時停止播放並釋放 AudioContext 相關資源
  function dispose() {
    stop();

    if (audioContext) {
      void audioContext.close();
      audioContext = null;
      masterGain = null;
      noiseBuffer = null;
    }
  }

  onBeforeUnmount(dispose);

  return { start, stop, dispose };
}
