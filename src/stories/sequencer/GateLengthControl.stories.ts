import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import GateLengthControl from '../../components/sequencer/GateLengthControl.vue';

const meta = {
  title: 'sequencer/GateLengthControl',
  component: GateLengthControl,
  argTypes: {
    gate: { control: { type: 'range', min: 0, max: 100 } },
    label: { control: 'text' },
  },
  args: {
    gate: 75,
    label: '閘門長度',
  },
} satisfies Meta<typeof GateLengthControl>;

export default meta;
type Story = StoryObj<typeof meta>;

// 預設 75% 延續
export const Basic: Story = {
  render: (args) => ({
    components: { GateLengthControl },
    setup() {
      return { args };
    },
    template: '<GateLengthControl v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole('slider', { name: '閘門長度' });

    // 初始 75%
    await expect(slider).toHaveValue('75');
    await expect(slider).toHaveAttribute('aria-valuetext', '75%');
  },
};

// 極短觸發(斷奏)
export const Staccato: Story = {
  render: (args) => ({
    components: { GateLengthControl },
    setup() {
      return { args };
    },
    template: '<GateLengthControl v-bind="args" />',
  }),
  args: {
    gate: 10,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('slider', { name: '閘門長度' })).toHaveValue('10');
  },
};

// 鍵盤調整閘門長度
export const KeyboardAdjust: Story = {
  render: (args) => ({
    components: { GateLengthControl },
    setup() {
      return { args };
    },
    template: '<GateLengthControl v-bind="args" />',
  }),
  args: {
    gate: 50,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole('slider', { name: '閘門長度' });

    // Tab 聚焦滑桿
    await userEvent.tab();
    await expect(slider).toHaveFocus();

    // 右方向鍵增加延續比例
    await userEvent.keyboard('{ArrowRight}');
    await expect(slider).toHaveValue('51');

    // 左方向鍵兩次減少
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect(slider).toHaveValue('49');
  },
};
