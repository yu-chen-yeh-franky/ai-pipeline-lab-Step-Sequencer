import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { markRaw } from 'vue';

import ADSREnvelope from '../components/synth/ADSREnvelope.vue';
import AccentLane from '../components/sequencer/AccentLane.vue';
import BpmControl from '../components/transport/BpmControl.vue';
import ClipLauncher from '../components/session/ClipLauncher.vue';
import FilterCutoffKnob from '../components/synth/FilterCutoffKnob.vue';
import GateLengthControl from '../components/sequencer/GateLengthControl.vue';
import KeyScaleSelector from '../components/synth/KeyScaleSelector.vue';
import LevelMeter from '../components/mixer/LevelMeter.vue';
import LoopRegionControl from '../components/transport/LoopRegionControl.vue';
import MasterClockDisplay from '../components/transport/MasterClockDisplay.vue';
import MasterVolumeFader from '../components/mixer/MasterVolumeFader.vue';
import MetronomeToggle from '../components/transport/MetronomeToggle.vue';
import MixerChannelStrip from '../components/mixer/MixerChannelStrip.vue';
import MusicCell from '../components/sequencer/MusicCell.vue';
import PanKnob from '../components/mixer/PanKnob.vue';
import PatternLengthControl from '../components/sequencer/PatternLengthControl.vue';
import PatternSelector from '../components/sequencer/PatternSelector.vue';
import PlayDirectionSelector from '../components/sequencer/PlayDirectionSelector.vue';
import QuantizeSelector from '../components/transport/QuantizeSelector.vue';
import StepProbabilityLane from '../components/sequencer/StepProbabilityLane.vue';
import StepTrack from '../components/sequencer/StepTrack.vue';
import SwingControl from '../components/transport/SwingControl.vue';
import TapTempoButton from '../components/transport/TapTempoButton.vue';
import TimeSignatureSelector from '../components/transport/TimeSignatureSelector.vue';
import TrackControls from '../components/sequencer/TrackControls.vue';
import TransportControls from '../components/transport/TransportControls.vue';
import VelocitySlider from '../components/sequencer/VelocitySlider.vue';
import WaveformDisplay from '../components/mixer/WaveformDisplay.vue';
import XYPad from '../components/synth/XYPad.vue';

// 示範用的取樣資料(兩個週期的正弦波,值域 -1 到 1)
const sampleWave = Array.from({ length: 64 }, (_, i) =>
  Math.sin((i / 64) * Math.PI * 4),
);

// 每個項目 = 卡片標題 + 元件 + 示範 props。
// 新增元件時只要在這裡加一行即可,展示頁會自動並排。
// markRaw 避免 Vue 把元件定義變成響應式而發出警告。
const items: { title: string; component: unknown; props?: Record<string, unknown> }[] = [
  { title: 'MusicCell', component: markRaw(MusicCell), props: { isOn: true } },
  {
    title: 'StepTrack',
    component: markRaw(StepTrack),
    props: {
      trackName: 'Kick',
      currentStep: 4,
      steps: Array.from({ length: 16 }, (_, i) => i % 4 === 0),
    },
  },
  { title: 'BpmControl', component: markRaw(BpmControl), props: { bpm: 128 } },
  {
    title: 'VelocitySlider',
    component: markRaw(VelocitySlider),
    props: { velocity: 100, label: '力度' },
  },
  { title: 'TransportControls', component: markRaw(TransportControls) },
  { title: 'PatternSelector', component: markRaw(PatternSelector) },
  { title: 'TrackControls', component: markRaw(TrackControls), props: { name: 'Kick' } },
  { title: 'SwingControl', component: markRaw(SwingControl), props: { swing: 25 } },
  {
    title: 'MasterVolumeFader',
    component: markRaw(MasterVolumeFader),
    props: { volume: -6 },
  },
  { title: 'TimeSignatureSelector', component: markRaw(TimeSignatureSelector) },
  { title: 'QuantizeSelector', component: markRaw(QuantizeSelector) },
  { title: 'MetronomeToggle', component: markRaw(MetronomeToggle) },
  { title: 'TapTempoButton', component: markRaw(TapTempoButton) },
  { title: 'LoopRegionControl', component: markRaw(LoopRegionControl) },
  { title: 'PatternLengthControl', component: markRaw(PatternLengthControl) },
  { title: 'PanKnob', component: markRaw(PanKnob), props: { pan: 0 } },
  {
    title: 'LevelMeter',
    component: markRaw(LevelMeter),
    props: { rms: -12, peak: -6 },
  },
  {
    title: 'StepProbabilityLane',
    component: markRaw(StepProbabilityLane),
    props: {
      probabilities: [100, 60, 80, 40, 100, 50, 70, 30, 100, 60, 80, 40, 100, 50, 70, 30],
    },
  },
  {
    title: 'AccentLane',
    component: markRaw(AccentLane),
    props: { accents: [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 0] },
  },
  { title: 'GateLengthControl', component: markRaw(GateLengthControl), props: { gate: 50 } },
  { title: 'ADSREnvelope', component: markRaw(ADSREnvelope) },
  { title: 'FilterCutoffKnob', component: markRaw(FilterCutoffKnob) },
  {
    title: 'WaveformDisplay',
    component: markRaw(WaveformDisplay),
    props: { samples: sampleWave, playhead: 0.4 },
  },
  { title: 'XYPad', component: markRaw(XYPad) },
  { title: 'KeyScaleSelector', component: markRaw(KeyScaleSelector) },
  { title: 'PlayDirectionSelector', component: markRaw(PlayDirectionSelector) },
  {
    title: 'MixerChannelStrip',
    component: markRaw(MixerChannelStrip),
    props: { name: 'Ch 1', rms: -12, peak: -6 },
  },
  {
    title: 'ClipLauncher',
    component: markRaw(ClipLauncher),
    props: {
      clips: [
        [
          { label: 'Drums A', state: 'playing' },
          { label: 'Bass A', state: 'stopped' },
          { label: 'Lead A', state: 'queued' },
        ],
        [
          { label: 'Drums B', state: 'stopped' },
          { label: 'Bass B', state: 'stopped' },
          { state: 'empty' },
        ],
      ],
    },
  },
  { title: 'MasterClockDisplay', component: markRaw(MasterClockDisplay) },
];

const meta = {
  title: 'Overview/所有元件',
  parameters: {
    // 展示頁不需要單一 component 的自動控制項
    layout: 'fullscreen',
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

// 一次並排檢視所有元件的樣式
export const Gallery: Story = {
  render: () => ({
    setup() {
      return { items };
    },
    template: `
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:16px; padding:16px; align-items:start;">
        <section
          v-for="item in items"
          :key="item.title"
          style="border:1px solid rgba(128,128,128,0.35); border-radius:8px; padding:16px; overflow:auto;"
        >
          <h3 style="margin:0 0 12px; font-size:13px; font-weight:600; opacity:0.7;">{{ item.title }}</h3>
          <component :is="item.component" v-bind="item.props || {}" />
        </section>
      </div>
    `,
  }),
};