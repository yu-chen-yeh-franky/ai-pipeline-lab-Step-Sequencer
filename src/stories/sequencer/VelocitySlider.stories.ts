import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import VelocitySlider from '../../components/sequencer/VelocitySlider.vue';

const meta = {
  title: 'sequencer/VelocitySlider',
  component: VelocitySlider,
  argTypes: {
    velocity: { control: { type: 'number', min: 0, max: 127 } },
    min: { control: { type: 'number', min: 0 } },
    max: { control: { type: 'number', min: 0 } },
    label: { control: 'text' },
  },
  args: {
    velocity: 100,
    min: 0,
    max: 127,
    label: '力度',
  },
} satisfies Meta<typeof VelocitySlider>;

export default meta;
type Story = StoryObj<typeof meta>;

// 基本狀態:顯示初始力度並即時反映滑桿數值
export const Basic: Story = {
  render: (args) => ({
    components: { VelocitySlider },
    setup() {
      return { args };
    },
    template: '<VelocitySlider v-bind="args" />',
  }),
  args: {
    velocity: 100,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole('slider', {
      name: '力度',
    }) as HTMLInputElement;

    // 初始為傳入的力度,數值顯示同步
    await expect(slider.value).toBe('100');
    await expect(canvas.getByText('100')).toBeInTheDocument();

    // 以鍵盤調整後,數值顯示即時更新
    slider.focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(slider.value).toBe('101');
    await expect(canvas.getByText('101')).toBeInTheDocument();
  },
};

// 弱力度:數值偏低的狀態
export const Soft: Story = {
  render: (args) => ({
    components: { VelocitySlider },
    setup() {
      return { args };
    },
    template: '<VelocitySlider v-bind="args" />',
  }),
  args: {
    velocity: 30,
    label: 'Kick 力度',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole('slider', {
      name: 'Kick 力度',
    }) as HTMLInputElement;

    // 依 label prop 提供無障礙名稱,初始值正確
    await expect(slider.value).toBe('30');
    await expect(slider).toHaveAttribute('aria-orientation', 'vertical');
  },
};

// 最大力度:數值在上限的狀態
export const Loud: Story = {
  render: (args) => ({
    components: { VelocitySlider },
    setup() {
      return { args };
    },
    template: '<VelocitySlider v-bind="args" />',
  }),
  args: {
    velocity: 127,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole('slider', {
      name: '力度',
    }) as HTMLInputElement;

    // 位於上限時再往上調也不會超過 max
    await expect(slider.value).toBe('127');
    slider.focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(slider.value).toBe('127');
  },
};

// 鍵盤操作:Tab 聚焦、方向鍵與 Home/End 調整(無障礙行為)
export const KeyboardAdjust: Story = {
  render: (args) => ({
    components: { VelocitySlider },
    setup() {
      return { args };
    },
    template: '<VelocitySlider v-bind="args" />',
  }),
  args: {
    velocity: 64,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole('slider', {
      name: '力度',
    }) as HTMLInputElement;

    // Tab 聚焦到滑桿
    await userEvent.tab();
    await expect(slider).toHaveFocus();

    // ArrowUp 增加、ArrowDown 減少
    await userEvent.keyboard('{ArrowUp}');
    await expect(slider.value).toBe('65');
    await userEvent.keyboard('{ArrowDown}');
    await expect(slider.value).toBe('64');

    // End 跳到上限,Home 跳到下限,數值顯示同步
    await userEvent.keyboard('{End}');
    await expect(slider.value).toBe('127');
    await expect(canvas.getByText('127')).toBeInTheDocument();
    await userEvent.keyboard('{Home}');
    await expect(slider.value).toBe('0');
    await expect(canvas.getByText('0')).toBeInTheDocument();
  },
};
