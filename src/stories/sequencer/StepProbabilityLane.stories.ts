import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import StepProbabilityLane from '../../components/sequencer/StepProbabilityLane.vue';

const meta = {
  title: 'sequencer/StepProbabilityLane',
  component: StepProbabilityLane,
  argTypes: {
    step: { control: 'number' },
  },
  args: {
    probabilities: [100, 80, 60, 40, 100, 75, 50, 25],
    step: 5,
  },
} satisfies Meta<typeof StepProbabilityLane>;

export default meta;
type Story = StoryObj<typeof meta>;

// 各步不同機率
export const Basic: Story = {
  render: (args) => ({
    components: { StepProbabilityLane },
    setup() {
      return { args };
    },
    template: '<StepProbabilityLane v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 第一步 100%、第四步 40%
    await expect(canvas.getByRole('slider', { name: '第 1 步機率' })).toHaveAttribute(
      'aria-valuenow',
      '100',
    );
    await expect(canvas.getByRole('slider', { name: '第 4 步機率' })).toHaveAttribute(
      'aria-valuenow',
      '40',
    );
  },
};

// 全部確定觸發(100%)
export const AllCertain: Story = {
  render: (args) => ({
    components: { StepProbabilityLane },
    setup() {
      return { args };
    },
    template: '<StepProbabilityLane v-bind="args" />',
  }),
  args: {
    probabilities: [100, 100, 100, 100],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const sliders = canvas.getAllByRole('slider');

    await expect(sliders).toHaveLength(4);
    for (const slider of sliders) {
      await expect(slider).toHaveAttribute('aria-valuenow', '100');
    }
  },
};

// 鍵盤調整單格機率
export const KeyboardEdit: Story = {
  render: (args) => ({
    components: { StepProbabilityLane },
    setup() {
      return { args };
    },
    template: '<StepProbabilityLane v-bind="args" />',
  }),
  args: {
    probabilities: [50, 50, 50, 50],
    step: 5,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole('slider', { name: '第 1 步機率' });

    // 聚焦第一格,方向鍵上加一個 step(5)
    first.focus();
    await expect(first).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(first).toHaveAttribute('aria-valuenow', '55');

    // End 直達 100
    await userEvent.keyboard('{End}');
    await expect(first).toHaveAttribute('aria-valuenow', '100');

    // Home 直達 0
    await userEvent.keyboard('{Home}');
    await expect(first).toHaveAttribute('aria-valuenow', '0');
  },
};
