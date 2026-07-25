import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, within } from 'storybook/test';

import MasterClockDisplay from '../../components/transport/MasterClockDisplay.vue';

const meta = {
  title: 'transport/MasterClockDisplay',
  component: MasterClockDisplay,
  argTypes: {
    bar: { control: 'number' },
    beat: { control: 'number' },
    tick: { control: 'number' },
    ticksPerBeat: { control: 'number' },
  },
  args: {
    bar: 1,
    beat: 1,
    tick: 0,
    ticksPerBeat: 480,
  },
} satisfies Meta<typeof MasterClockDisplay>;

export default meta;
type Story = StoryObj<typeof meta>;

// 起始位置
export const Start: Story = {
  render: (args) => ({
    components: { MasterClockDisplay },
    setup() {
      return { args };
    },
    template: '<MasterClockDisplay v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 小節補三位、tick 補三位
    await expect(canvas.getByRole('timer')).toHaveTextContent('001:1:000');
  },
};

// 播放中的位置
export const MidBar: Story = {
  render: (args) => ({
    components: { MasterClockDisplay },
    setup() {
      return { args };
    },
    template: '<MasterClockDisplay v-bind="args" />',
  }),
  args: {
    bar: 17,
    beat: 3,
    tick: 240,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('timer')).toHaveTextContent('017:3:240');
  },
};

// 不同 tick 解析度會改變補零位數
export const CustomResolution: Story = {
  render: (args) => ({
    components: { MasterClockDisplay },
    setup() {
      return { args };
    },
    template: '<MasterClockDisplay v-bind="args" />',
  }),
  args: {
    bar: 5,
    beat: 2,
    tick: 7,
    ticksPerBeat: 24,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // ticksPerBeat 24 → tick 以兩位補零
    await expect(canvas.getByRole('timer')).toHaveTextContent('005:2:07');
  },
};
