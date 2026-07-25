import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import TapTempoButton from '../../components/transport/TapTempoButton.vue';

const meta = {
  title: 'transport/TapTempoButton',
  component: TapTempoButton,
  argTypes: {
    min: { control: 'number' },
    max: { control: 'number' },
    resetTimeout: { control: 'number' },
    maxTaps: { control: 'number' },
  },
  args: {
    min: 20,
    max: 300,
    resetTimeout: 2000,
    maxTaps: 8,
  },
} satisfies Meta<typeof TapTempoButton>;

export default meta;
type Story = StoryObj<typeof meta>;

// 尚未打拍時顯示佔位符
export const Basic: Story = {
  render: (args) => ({
    components: { TapTempoButton },
    setup() {
      return { args };
    },
    template: '<TapTempoButton v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 初始無資料顯示 --
    await expect(canvas.getByRole('status')).toHaveTextContent('--');

    // 只打一下仍不足以計算間隔
    await userEvent.click(canvas.getByRole('button', { name: '打拍' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('--');
  },
};

// 連續快速打拍會夾限在 BPM 上限
export const TapProducesBpm: Story = {
  render: (args) => ({
    components: { TapTempoButton },
    setup() {
      return { args };
    },
    template: '<TapTempoButton v-bind="args" />',
  }),
  args: {
    max: 300,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tap = canvas.getByRole('button', { name: '打拍' });

    // 快速連打數次,間隔極短故夾限在上限 300
    await userEvent.click(tap);
    await userEvent.click(tap);
    await userEvent.click(tap);
    await userEvent.click(tap);
    await expect(canvas.getByRole('status')).toHaveTextContent('300');
  },
};

// 清除按鈕會重設回佔位符
export const Reset: Story = {
  render: (args) => ({
    components: { TapTempoButton },
    setup() {
      return { args };
    },
    template: '<TapTempoButton v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tap = canvas.getByRole('button', { name: '打拍' });

    // 先打拍取得數值
    await userEvent.click(tap);
    await userEvent.click(tap);
    await expect(canvas.getByRole('status')).not.toHaveTextContent('--');

    // 清除後回到佔位符
    await userEvent.click(canvas.getByRole('button', { name: '清除' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('--');
  },
};
