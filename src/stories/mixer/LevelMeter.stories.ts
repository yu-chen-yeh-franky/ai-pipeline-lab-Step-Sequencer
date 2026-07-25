import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, within } from 'storybook/test';

import LevelMeter from '../../components/mixer/LevelMeter.vue';

const meta = {
  title: 'mixer/LevelMeter',
  component: LevelMeter,
  argTypes: {
    rms: { control: { type: 'range', min: -60, max: 6 } },
    peak: { control: { type: 'range', min: -60, max: 6 } },
    min: { control: 'number' },
    max: { control: 'number' },
    clipThreshold: { control: 'number' },
  },
  args: {
    rms: -18,
    peak: -12,
    min: -60,
    max: 0,
    clipThreshold: 0,
  },
} satisfies Meta<typeof LevelMeter>;

export default meta;
type Story = StoryObj<typeof meta>;

// 一般電平,未削波
export const Nominal: Story = {
  render: (args) => ({
    components: { LevelMeter },
    setup() {
      return { args };
    },
    template: '<LevelMeter v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meter = canvas.getByRole('meter');

    // RMS -18 dB,顯示於 meter 的無障礙數值
    await expect(meter).toHaveAttribute('aria-valuenow', '-18');
    await expect(meter).toHaveAttribute('aria-valuetext', 'RMS -18.0 dB');

    // 未削波時警示區為 OK
    await expect(canvas.getByText('OK')).toBeInTheDocument();
  },
};

// 低電平接近靜音
export const Quiet: Story = {
  render: (args) => ({
    components: { LevelMeter },
    setup() {
      return { args };
    },
    template: '<LevelMeter v-bind="args" />',
  }),
  args: {
    rms: -60,
    peak: -54,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 峰值仍高於下限,顯示數值
    await expect(canvas.getByText('-54.0 dB')).toBeInTheDocument();
  },
};

// 峰值達門檻觸發削波警示
export const Clipping: Story = {
  render: (args) => ({
    components: { LevelMeter },
    setup() {
      return { args };
    },
    template: '<LevelMeter v-bind="args" />',
  }),
  args: {
    rms: -3,
    peak: 0,
    clipThreshold: 0,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 峰值達門檻,警示顯示 Clip
    await expect(canvas.getByText('Clip')).toBeInTheDocument();
    await expect(canvas.queryByText('OK')).not.toBeInTheDocument();
  },
};
