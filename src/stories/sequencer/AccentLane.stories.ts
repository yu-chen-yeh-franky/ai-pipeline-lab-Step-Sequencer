import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import AccentLane from '../../components/sequencer/AccentLane.vue';

const meta = {
  title: 'sequencer/AccentLane',
  component: AccentLane,
  argTypes: {
    maxLevel: { control: 'number' },
  },
  args: {
    accents: [0, 1, 2, 3, 0, 1, 2, 3],
    maxLevel: 3,
  },
} satisfies Meta<typeof AccentLane>;

export default meta;
type Story = StoryObj<typeof meta>;

// 各步不同重音強度
export const Basic: Story = {
  render: (args) => ({
    components: { AccentLane },
    setup() {
      return { args };
    },
    template: '<AccentLane v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 第一步無重音(0)、第四步最強(3)
    await expect(
      canvas.getByRole('button', { name: /第 1 步重音強度/ }),
    ).toHaveAccessibleName('第 1 步重音強度 0');
    await expect(
      canvas.getByRole('button', { name: /第 4 步重音強度/ }),
    ).toHaveAccessibleName('第 4 步重音強度 3');
  },
};

// 全部無重音
export const AllPlain: Story = {
  render: (args) => ({
    components: { AccentLane },
    setup() {
      return { args };
    },
    template: '<AccentLane v-bind="args" />',
  }),
  args: {
    accents: [0, 0, 0, 0],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const buttons = canvas.getAllByRole('button');

    await expect(buttons).toHaveLength(4);
    await expect(buttons[0]).toHaveTextContent('');
  },
};

// 點擊循環切換強度,達最大後回到 0
export const CycleLevels: Story = {
  render: (args) => ({
    components: { AccentLane },
    setup() {
      return { args };
    },
    template: '<AccentLane v-bind="args" />',
  }),
  args: {
    accents: [2, 0, 0, 0],
    maxLevel: 3,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole('button', { name: /第 1 步重音強度/ });

    // 初始為 2,點一下變 3
    await userEvent.click(first);
    await expect(first).toHaveAccessibleName('第 1 步重音強度 3');

    // 再點一下超過最大回到 0
    await userEvent.click(first);
    await expect(first).toHaveAccessibleName('第 1 步重音強度 0');

    // 鍵盤:Enter 也能切換(button 的無障礙行為)
    first.focus();
    await userEvent.keyboard('{Enter}');
    await expect(first).toHaveAccessibleName('第 1 步重音強度 1');
  },
};
