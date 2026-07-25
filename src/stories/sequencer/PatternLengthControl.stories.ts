import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import PatternLengthControl from '../../components/sequencer/PatternLengthControl.vue';

const meta = {
  title: 'sequencer/PatternLengthControl',
  component: PatternLengthControl,
  argTypes: {
    length: { control: 'select', options: [8, 16, 32, 64] },
  },
  args: {
    length: 16,
  },
} satisfies Meta<typeof PatternLengthControl>;

export default meta;
type Story = StoryObj<typeof meta>;

// 預設 16 步
export const Basic: Story = {
  render: (args) => ({
    components: { PatternLengthControl },
    setup() {
      return { args };
    },
    template: '<PatternLengthControl v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 初始 16 步被選中並顯示於說明
    await expect(canvas.getByRole('radio', { name: '16' })).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('目前長度:16 步');
  },
};

// 預設 64 步
export const LongPattern: Story = {
  render: (args) => ({
    components: { PatternLengthControl },
    setup() {
      return { args };
    },
    template: '<PatternLengthControl v-bind="args" />',
  }),
  args: {
    length: 64,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('radio', { name: '64' })).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('目前長度:64 步');
  },
};

// 點選與鍵盤操作切換步數
export const SwitchLength: Story = {
  render: (args) => ({
    components: { PatternLengthControl },
    setup() {
      return { args };
    },
    template: '<PatternLengthControl v-bind="args" />',
  }),
  args: {
    length: 16,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 點選 32,說明即時更新
    await userEvent.click(canvas.getByRole('radio', { name: '32' }));
    await expect(canvas.getByRole('radio', { name: '32' })).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('目前長度:32 步');

    // 鍵盤:聚焦 8 後以空白鍵選取(radio 的無障礙行為)
    const eight = canvas.getByRole('radio', { name: '8' });
    eight.focus();
    await expect(eight).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(eight).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('目前長度:8 步');
  },
};
