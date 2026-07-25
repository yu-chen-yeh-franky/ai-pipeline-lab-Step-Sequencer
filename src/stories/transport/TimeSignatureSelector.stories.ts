import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import TimeSignatureSelector from '../../components/transport/TimeSignatureSelector.vue';

const meta = {
  title: 'transport/TimeSignatureSelector',
  component: TimeSignatureSelector,
  argTypes: {
    numerator: { control: 'number' },
    denominator: { control: 'select', options: [1, 2, 4, 8, 16] },
  },
  args: {
    numerator: 4,
    denominator: 4,
  },
} satisfies Meta<typeof TimeSignatureSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

// 預設 4/4 拍
export const Basic: Story = {
  render: (args) => ({
    components: { TimeSignatureSelector },
    setup() {
      return { args };
    },
    template: '<TimeSignatureSelector v-bind="args" />',
  }),
  args: {
    numerator: 4,
    denominator: 4,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 初始顯示 4/4,對應快捷鈕為選中狀態
    await expect(canvas.getByLabelText('分子')).toHaveTextContent('4');
    await expect(canvas.getByLabelText('分母')).toHaveTextContent('4');
    await expect(canvas.getByRole('button', { name: '4/4 拍' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  },
};

// 複合拍號 6/8
export const CompoundMeter: Story = {
  render: (args) => ({
    components: { TimeSignatureSelector },
    setup() {
      return { args };
    },
    template: '<TimeSignatureSelector v-bind="args" />',
  }),
  args: {
    numerator: 6,
    denominator: 8,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 初始顯示 6/8
    await expect(canvas.getByLabelText('分子')).toHaveTextContent('6');
    await expect(canvas.getByLabelText('分母')).toHaveTextContent('8');
    await expect(canvas.getByRole('button', { name: '6/8 拍' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  },
};

// 以 +/- 步進調整分子與分母
export const StepAdjust: Story = {
  render: (args) => ({
    components: { TimeSignatureSelector },
    setup() {
      return { args };
    },
    template: '<TimeSignatureSelector v-bind="args" />',
  }),
  args: {
    numerator: 4,
    denominator: 4,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 分子加一變成 5
    await userEvent.click(canvas.getByRole('button', { name: '增加分子' }));
    await expect(canvas.getByLabelText('分子')).toHaveTextContent('5');

    // 分母加倍變成 8(下一個 2 的次方)
    await userEvent.click(canvas.getByRole('button', { name: '增加分母' }));
    await expect(canvas.getByLabelText('分母')).toHaveTextContent('8');

    // 現在為 5/8,無對應快捷鈕被選中
    await expect(canvas.getByRole('button', { name: '4/4 拍' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  },
};

// 點擊快捷鈕直接套用拍號
export const PresetSelect: Story = {
  render: (args) => ({
    components: { TimeSignatureSelector },
    setup() {
      return { args };
    },
    template: '<TimeSignatureSelector v-bind="args" />',
  }),
  args: {
    numerator: 4,
    denominator: 4,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 點擊 7/8 快捷鈕
    await userEvent.click(canvas.getByRole('button', { name: '7/8 拍' }));
    await expect(canvas.getByLabelText('分子')).toHaveTextContent('7');
    await expect(canvas.getByLabelText('分母')).toHaveTextContent('8');
    await expect(canvas.getByRole('button', { name: '7/8 拍' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // 鍵盤操作:Tab 聚焦後以 Enter 套用 3/4
    const preset = canvas.getByRole('button', { name: '3/4 拍' });
    preset.focus();
    await expect(preset).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByLabelText('分子')).toHaveTextContent('3');
    await expect(canvas.getByLabelText('分母')).toHaveTextContent('4');
  },
};
