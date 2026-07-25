import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import BpmControl from '../../components/transport/BpmControl.vue';

const meta = {
  title: 'transport/BpmControl',
  component: BpmControl,
  argTypes: {
    bpm: { control: { type: 'number', min: 0 } },
    min: { control: { type: 'number', min: 0 } },
    max: { control: { type: 'number', min: 0 } },
    step: { control: { type: 'number', min: 1 } },
  },
  args: {
    bpm: 120,
    min: 40,
    max: 240,
    step: 1,
  },
} satisfies Meta<typeof BpmControl>;

export default meta;
type Story = StoryObj<typeof meta>;

// 基本狀態:以按鈕與輸入框調整 BPM
export const Basic: Story = {
  render: (args) => ({
    components: { BpmControl },
    setup() {
      return { args };
    },
    template: '<BpmControl v-bind="args" />',
  }),
  args: {
    bpm: 120,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('spinbutton', { name: 'BPM' });

    // 初始顯示傳入的 BPM
    await expect(input).toHaveValue(120);

    // 按「增加 BPM」加一個 step
    await userEvent.click(canvas.getByRole('button', { name: '增加 BPM' }));
    await expect(input).toHaveValue(121);

    // 按「減少 BPM」減一個 step
    await userEvent.click(canvas.getByRole('button', { name: '減少 BPM' }));
    await expect(input).toHaveValue(120);

    // 直接輸入數值後離開輸入框,套用新的 BPM
    await userEvent.clear(input);
    await userEvent.type(input, '90');
    await userEvent.tab();
    await expect(input).toHaveValue(90);
  },
};

// 上下限限制:超出範圍的輸入會被夾限,到達邊界時按鈕停用
export const ClampedAtLimits: Story = {
  render: (args) => ({
    components: { BpmControl },
    setup() {
      return { args };
    },
    template: '<BpmControl v-bind="args" />',
  }),
  args: {
    bpm: 238,
    min: 40,
    max: 240,
    step: 5,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('spinbutton', { name: 'BPM' });
    const plus = canvas.getByRole('button', { name: '增加 BPM' });
    const minus = canvas.getByRole('button', { name: '減少 BPM' });

    // 加一個 step 會被夾限在上限 240,而不是 243
    await userEvent.click(plus);
    await expect(input).toHaveValue(240);

    // 到達上限後「增加 BPM」停用,「減少 BPM」仍可用
    await expect(plus).toBeDisabled();
    await expect(minus).toBeEnabled();

    // 輸入低於下限的數值會被夾限在下限 40
    await userEvent.clear(input);
    await userEvent.type(input, '10');
    await userEvent.tab();
    await expect(input).toHaveValue(40);

    // 到達下限後「減少 BPM」停用
    await expect(minus).toBeDisabled();
  },
};

// 鍵盤操作:Tab 依序聚焦各控制項,以 Enter 觸發按鈕(無障礙行為)
export const KeyboardControl: Story = {
  render: (args) => ({
    components: { BpmControl },
    setup() {
      return { args };
    },
    template: '<BpmControl v-bind="args" />',
  }),
  args: {
    bpm: 120,
    step: 10,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('spinbutton', { name: 'BPM' });
    const plus = canvas.getByRole('button', { name: '增加 BPM' });
    const minus = canvas.getByRole('button', { name: '減少 BPM' });

    // Tab 聚焦到「減少 BPM」,按 Enter 減一個 step
    await userEvent.tab();
    await expect(minus).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(input).toHaveValue(110);

    // 再 Tab 聚焦到輸入框
    await userEvent.tab();
    await expect(input).toHaveFocus();

    // 再 Tab 聚焦到「增加 BPM」,按 Enter 加一個 step
    await userEvent.tab();
    await expect(plus).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(input).toHaveValue(120);
  },
};
