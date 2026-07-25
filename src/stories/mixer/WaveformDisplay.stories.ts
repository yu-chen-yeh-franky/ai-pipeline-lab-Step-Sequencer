import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, within } from 'storybook/test';

import WaveformDisplay from '../../components/mixer/WaveformDisplay.vue';

// 產生一段正弦波取樣供示範
const sine = Array.from({ length: 128 }, (_, i) =>
  Math.sin((i / 128) * Math.PI * 4),
);

const meta = {
  title: 'mixer/WaveformDisplay',
  component: WaveformDisplay,
  argTypes: {
    playhead: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    selectionStart: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    selectionEnd: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
  },
  args: {
    samples: sine,
  },
} satisfies Meta<typeof WaveformDisplay>;

export default meta;
type Story = StoryObj<typeof meta>;

// 純波形,無游標與選取
export const WaveformOnly: Story = {
  render: (args) => ({
    components: { WaveformDisplay },
    setup() {
      return { args };
    },
    template: '<WaveformDisplay v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 未提供游標與選取時說明為「波形」
    await expect(canvas.getByRole('img')).toHaveAccessibleName('波形');
  },
};

// 含播放游標
export const WithPlayhead: Story = {
  render: (args) => ({
    components: { WaveformDisplay },
    setup() {
      return { args };
    },
    template: '<WaveformDisplay v-bind="args" />',
  }),
  args: {
    playhead: 0.25,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('img')).toHaveAccessibleName('播放位置 25%');
    await expect(canvas.getByRole('status')).toHaveTextContent('播放位置 25%');
  },
};

// 含播放游標與選取區間
export const WithSelection: Story = {
  render: (args) => ({
    components: { WaveformDisplay },
    setup() {
      return { args };
    },
    template: '<WaveformDisplay v-bind="args" />',
  }),
  args: {
    playhead: 0.5,
    selectionStart: 0.2,
    selectionEnd: 0.6,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 說明同時包含播放位置與選取範圍
    await expect(canvas.getByRole('img')).toHaveAccessibleName(
      '播放位置 50%,選取 20%–60%',
    );
  },
};
