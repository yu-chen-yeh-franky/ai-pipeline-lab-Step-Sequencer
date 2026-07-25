import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import QuantizeSelector from '../../components/transport/QuantizeSelector.vue';

const meta = {
  title: 'transport/QuantizeSelector',
  component: QuantizeSelector,
  argTypes: {
    value: {
      control: 'select',
      options: ['1/4', '1/8', '1/16', '1/32', '1/4T', '1/8T', '1/16T'],
    },
  },
  args: {
    value: '1/16',
  },
} satisfies Meta<typeof QuantizeSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

// 預設選中 1/16 直線格點
export const Basic: Story = {
  render: (args) => ({
    components: { QuantizeSelector },
    setup() {
      return { args };
    },
    template: '<QuantizeSelector v-bind="args" />',
  }),
  args: {
    value: '1/16',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 初始 1/16 被選中,說明顯示對應文字
    await expect(canvas.getByRole('radio', { name: '1/16' })).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('1/16 音符');
  },
};

// 預設選中三連音格點
export const Triplet: Story = {
  render: (args) => ({
    components: { QuantizeSelector },
    setup() {
      return { args };
    },
    template: '<QuantizeSelector v-bind="args" />',
  }),
  args: {
    value: '1/8T',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 初始 1/8T 被選中,說明標示為三連音
    await expect(canvas.getByRole('radio', { name: '1/8T' })).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('1/8 三連音');
  },
};

// 點選與鍵盤操作皆可切換格點
export const SelectGrid: Story = {
  render: (args) => ({
    components: { QuantizeSelector },
    setup() {
      return { args };
    },
    template: '<QuantizeSelector v-bind="args" />',
  }),
  args: {
    value: '1/16',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 點選 1/32,切換選中狀態
    await userEvent.click(canvas.getByRole('radio', { name: '1/32' }));
    await expect(canvas.getByRole('radio', { name: '1/32' })).toBeChecked();
    await expect(canvas.getByRole('radio', { name: '1/16' })).not.toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('1/32 音符');

    // 鍵盤:聚焦 1/8T 後以空白鍵選取(radio 的無障礙行為)
    const triplet = canvas.getByRole('radio', { name: '1/16T' });
    triplet.focus();
    await expect(triplet).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(triplet).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('1/16 三連音');
  },
};
