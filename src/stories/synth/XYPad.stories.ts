import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import XYPad from '../../components/synth/XYPad.vue';

const meta = {
  title: 'synth/XYPad',
  component: XYPad,
  argTypes: {
    x: { control: { type: 'range', min: 0, max: 100 } },
    y: { control: { type: 'range', min: 0, max: 100 } },
    step: { control: 'number' },
    labelX: { control: 'text' },
    labelY: { control: 'text' },
  },
  args: {
    x: 50,
    y: 50,
    step: 5,
    labelX: 'X',
    labelY: 'Y',
  },
} satisfies Meta<typeof XYPad>;

export default meta;
type Story = StoryObj<typeof meta>;

// 預設置中
export const Center: Story = {
  render: (args) => ({
    components: { XYPad },
    setup() {
      return { args };
    },
    template: '<XYPad v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 初始座標 X 50,Y 50
    await expect(canvas.getByRole('status')).toHaveTextContent('X 50,Y 50');
    await expect(canvas.getByRole('group')).toHaveAccessibleName(
      'XY 觸控板,X 50,Y 50',
    );
  },
};

// 偏移的初始座標
export const Offset: Story = {
  render: (args) => ({
    components: { XYPad },
    setup() {
      return { args };
    },
    template: '<XYPad v-bind="args" />',
  }),
  args: {
    x: 20,
    y: 80,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('status')).toHaveTextContent('X 20,Y 80');
  },
};

// 鍵盤調整 X/Y
export const KeyboardMove: Story = {
  render: (args) => ({
    components: { XYPad },
    setup() {
      return { args };
    },
    template: '<XYPad v-bind="args" />',
  }),
  args: {
    x: 50,
    y: 50,
    step: 5,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const pad = canvas.getByRole('group');

    // 聚焦觸控板
    pad.focus();
    await expect(pad).toHaveFocus();

    // 右鍵增加 X、上鍵增加 Y
    await userEvent.keyboard('{ArrowRight}{ArrowUp}');
    await expect(canvas.getByRole('status')).toHaveTextContent('X 55,Y 55');

    // 左鍵兩次減少 X
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect(canvas.getByRole('status')).toHaveTextContent('X 45,Y 55');

    // Home 回到中央
    await userEvent.keyboard('{Home}');
    await expect(canvas.getByRole('status')).toHaveTextContent('X 50,Y 50');
  },
};
