import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import PatternSelector from '../../components/sequencer/PatternSelector.vue';

const meta = {
  title: 'sequencer/PatternSelector',
  component: PatternSelector,
  argTypes: {
    patterns: { control: 'object' },
    current: { control: { type: 'number', min: 0 } },
    filled: { control: 'object' },
  },
  args: {
    patterns: ['A', 'B', 'C', 'D'],
    current: 0,
    filled: [true, false, false, false],
  },
} satisfies Meta<typeof PatternSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

// 基本狀態:點選樣式槽切換目前樣式
export const Basic: Story = {
  render: (args) => ({
    components: { PatternSelector },
    setup() {
      return { args };
    },
    template: '<PatternSelector v-bind="args" />',
  }),
  args: {
    patterns: ['A', 'B', 'C', 'D'],
    current: 0,
    filled: [true, false, false, false],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const patternA = canvas.getByRole('button', { name: '樣式 A(已填入)' });
    const patternB = canvas.getByRole('button', { name: '樣式 B(空白)' });

    // 初始選取樣式 A
    await expect(patternA).toHaveAttribute('aria-pressed', 'true');
    await expect(patternB).toHaveAttribute('aria-pressed', 'false');

    // 點選樣式 B 後切換選取
    await userEvent.click(patternB);
    await expect(patternB).toHaveAttribute('aria-pressed', 'true');
    await expect(patternA).toHaveAttribute('aria-pressed', 'false');
  },
};

// 複製與清除:複製目前樣式到下一個空白槽,並清除樣式內容
export const CopyAndClear: Story = {
  render: (args) => ({
    components: { PatternSelector },
    setup() {
      return { args };
    },
    template: '<PatternSelector v-bind="args" />',
  }),
  args: {
    patterns: ['A', 'B', 'C', 'D'],
    current: 0,
    filled: [true, false, false, false],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const copy = canvas.getByRole('button', { name: '複製目前樣式' });
    const clear = canvas.getByRole('button', { name: '清除目前樣式' });

    // 複製樣式 A 到下一個空白槽 B,並自動選取 B
    await userEvent.click(copy);
    const patternB = canvas.getByRole('button', { name: '樣式 B(已填入)' });
    await expect(patternB).toHaveAttribute('aria-pressed', 'true');

    // 清除目前的樣式 B,槽位變回空白
    await userEvent.click(clear);
    await expect(
      canvas.getByRole('button', { name: '樣式 B(空白)' }),
    ).toHaveAttribute('aria-pressed', 'true');

    // 空白樣式無法再清除或複製
    await expect(clear).toBeDisabled();
    await expect(copy).toBeDisabled();
  },
};

// 鍵盤操作:Tab 聚焦樣式槽,以 Enter 選取(無障礙行為)
export const KeyboardControl: Story = {
  render: (args) => ({
    components: { PatternSelector },
    setup() {
      return { args };
    },
    template: '<PatternSelector v-bind="args" />',
  }),
  args: {
    patterns: ['A', 'B', 'C', 'D'],
    current: 0,
    filled: [true, true, false, false],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Tab 聚焦到樣式 A
    await userEvent.tab();
    const patternA = canvas.getByRole('button', { name: '樣式 A(已填入)' });
    await expect(patternA).toHaveFocus();

    // 再 Tab 聚焦到樣式 B,按 Enter 選取
    await userEvent.tab();
    const patternB = canvas.getByRole('button', { name: '樣式 B(已填入)' });
    await expect(patternB).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(patternB).toHaveAttribute('aria-pressed', 'true');
  },
};
