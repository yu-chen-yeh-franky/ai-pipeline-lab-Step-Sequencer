import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import PanKnob from '../../components/mixer/PanKnob.vue';

const meta = {
  title: 'mixer/PanKnob',
  component: PanKnob,
  argTypes: {
    pan: { control: 'number' },
    range: { control: 'number' },
    step: { control: 'number' },
  },
  args: {
    pan: 0,
    range: 50,
    step: 1,
  },
} satisfies Meta<typeof PanKnob>;

export default meta;
type Story = StoryObj<typeof meta>;

// 預設置中
export const Center: Story = {
  render: (args) => ({
    components: { PanKnob },
    setup() {
      return { args };
    },
    template: '<PanKnob v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const knob = canvas.getByRole('slider');

    // 初始置中,顯示 C
    await expect(knob).toHaveAttribute('aria-valuenow', '0');
    await expect(knob).toHaveAttribute('aria-valuetext', 'C');
  },
};

// 偏左
export const PannedLeft: Story = {
  render: (args) => ({
    components: { PanKnob },
    setup() {
      return { args };
    },
    template: '<PanKnob v-bind="args" />',
  }),
  args: {
    pan: -30,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const knob = canvas.getByRole('slider');

    // 負值以 L 標示
    await expect(knob).toHaveAttribute('aria-valuenow', '-30');
    await expect(knob).toHaveAttribute('aria-valuetext', 'L30');
  },
};

// 鍵盤調整與雙擊歸中
export const KeyboardAndRecenter: Story = {
  render: (args) => ({
    components: { PanKnob },
    setup() {
      return { args };
    },
    template: '<PanKnob v-bind="args" />',
  }),
  args: {
    pan: 0,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const knob = canvas.getByRole('slider');

    // Tab 聚焦旋鈕
    await userEvent.tab();
    await expect(knob).toHaveFocus();

    // 右方向鍵往右聲相
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(knob).toHaveAttribute('aria-valuenow', '2');
    await expect(knob).toHaveAttribute('aria-valuetext', 'R2');

    // End 直達最右
    await userEvent.keyboard('{End}');
    await expect(knob).toHaveAttribute('aria-valuenow', '50');

    // 雙擊歸中
    await userEvent.dblClick(knob);
    await expect(knob).toHaveAttribute('aria-valuenow', '0');
    await expect(knob).toHaveAttribute('aria-valuetext', 'C');
  },
};
