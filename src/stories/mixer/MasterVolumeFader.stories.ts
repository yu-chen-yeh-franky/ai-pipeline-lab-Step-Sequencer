import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import MasterVolumeFader from '../../components/mixer/MasterVolumeFader.vue';

const meta = {
  title: 'mixer/MasterVolumeFader',
  component: MasterVolumeFader,
  argTypes: {
    volume: { control: 'number' },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    label: { control: 'text' },
  },
  args: {
    volume: 0,
    min: -60,
    max: 6,
    step: 1,
    label: '主音量',
  },
} satisfies Meta<typeof MasterVolumeFader>;

export default meta;
type Story = StoryObj<typeof meta>;

// 預設在 0 dB(單位增益)
export const Basic: Story = {
  render: (args) => ({
    components: { MasterVolumeFader },
    setup() {
      return { args };
    },
    template: '<MasterVolumeFader v-bind="args" />',
  }),
  args: {
    volume: 0,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const fader = canvas.getByRole('slider');

    // 初始為 0 dB
    await expect(fader).toHaveValue('0');
  },
};

// 推到最大增益 +6 dB
export const MaxGain: Story = {
  render: (args) => ({
    components: { MasterVolumeFader },
    setup() {
      return { args };
    },
    template: '<MasterVolumeFader v-bind="args" />',
  }),
  args: {
    volume: 6,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const fader = canvas.getByRole('slider');

    // 初始為最大值,顯示帶「+」號
    await expect(fader).toHaveValue('6');
    await expect(fader).toHaveAttribute('aria-valuetext', '+6 dB');
  },
};

// 拉到底部靜音,顯示 -∞
export const Muted: Story = {
  render: (args) => ({
    components: { MasterVolumeFader },
    setup() {
      return { args };
    },
    template: '<MasterVolumeFader v-bind="args" />',
  }),
  args: {
    volume: -60,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const fader = canvas.getByRole('slider');

    // 到達下限時以 -∞ 呈現
    await expect(fader).toHaveAttribute('aria-valuetext', '-∞ dB');
  },
};

// 鍵盤操作:方向鍵可調整音量(range input 的無障礙行為)
export const KeyboardAdjust: Story = {
  render: (args) => ({
    components: { MasterVolumeFader },
    setup() {
      return { args };
    },
    template: '<MasterVolumeFader v-bind="args" />',
  }),
  args: {
    volume: 0,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const fader = canvas.getByRole('slider');

    // Tab 聚焦到推桿
    await userEvent.tab();
    await expect(fader).toHaveFocus();

    // 按右方向鍵音量增加
    await userEvent.keyboard('{ArrowRight}');
    await expect(fader).toHaveValue('1');

    // 按左方向鍵兩次音量減少
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect(fader).toHaveValue('-1');
  },
};
