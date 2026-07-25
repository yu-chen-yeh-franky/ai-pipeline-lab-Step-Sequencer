import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import SwingControl from '../../components/transport/SwingControl.vue';

const meta = {
  title: 'transport/SwingControl',
  component: SwingControl,
  argTypes: {
    swing: { control: { type: 'number', min: 0 } },
    min: { control: { type: 'number', min: 0 } },
    max: { control: { type: 'number', min: 0 } },
    step: { control: { type: 'number', min: 1 } },
  },
  args: {
    swing: 20,
    min: 0,
    max: 75,
    step: 1,
  },
} satisfies Meta<typeof SwingControl>;

export default meta;
type Story = StoryObj<typeof meta>;

// 基本狀態:顯示初始搖擺量
export const Basic: Story = {
  render: (args) => ({
    components: { SwingControl },
    setup() {
      return { args };
    },
    template: '<SwingControl v-bind="args" />',
  }),
  args: {
    swing: 20,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const knob = canvas.getByRole('slider', { name: '搖擺量' });

    // 初始顯示傳入的搖擺量
    await expect(knob).toHaveAttribute('aria-valuenow', '20');
    await expect(knob).toHaveAttribute('aria-valuetext', '20%');
  },
};

// 鍵盤操作:方向鍵、PageUp/PageDown、Home/End 調整數值(無障礙行為)
export const KeyboardControl: Story = {
  render: (args) => ({
    components: { SwingControl },
    setup() {
      return { args };
    },
    template: '<SwingControl v-bind="args" />',
  }),
  args: {
    swing: 20,
    step: 5,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const knob = canvas.getByRole('slider', { name: '搖擺量' });

    // Tab 聚焦到旋鈕
    await userEvent.tab();
    await expect(knob).toHaveFocus();

    // 上方向鍵加一個 step
    await userEvent.keyboard('{ArrowUp}');
    await expect(knob).toHaveAttribute('aria-valuenow', '25');

    // 下方向鍵減一個 step
    await userEvent.keyboard('{ArrowDown}');
    await expect(knob).toHaveAttribute('aria-valuenow', '20');

    // PageUp 大幅增加 10
    await userEvent.keyboard('{PageUp}');
    await expect(knob).toHaveAttribute('aria-valuenow', '30');

    // End 直達上限
    await userEvent.keyboard('{End}');
    await expect(knob).toHaveAttribute('aria-valuenow', '75');

    // Home 直達下限
    await userEvent.keyboard('{Home}');
    await expect(knob).toHaveAttribute('aria-valuenow', '0');
  },
};

// 邊界夾限:調整超出上下限時數值被夾在範圍內
export const ClampedAtLimits: Story = {
  render: (args) => ({
    components: { SwingControl },
    setup() {
      return { args };
    },
    template: '<SwingControl v-bind="args" />',
  }),
  args: {
    swing: 72,
    min: 0,
    max: 75,
    step: 5,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const knob = canvas.getByRole('slider', { name: '搖擺量' });

    await userEvent.tab();
    await expect(knob).toHaveFocus();

    // 加一個 step 會被夾限在上限 75,而不是 77
    await userEvent.keyboard('{ArrowUp}');
    await expect(knob).toHaveAttribute('aria-valuenow', '75');
  },
};
