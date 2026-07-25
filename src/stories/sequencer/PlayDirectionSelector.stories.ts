import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import PlayDirectionSelector from '../../components/sequencer/PlayDirectionSelector.vue';

const meta = {
  title: 'sequencer/PlayDirectionSelector',
  component: PlayDirectionSelector,
  argTypes: {
    direction: {
      control: 'select',
      options: ['forward', 'reverse', 'pingpong', 'random'],
    },
  },
  args: {
    direction: 'forward',
  },
} satisfies Meta<typeof PlayDirectionSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

// 預設順向
export const Forward: Story = {
  render: (args) => ({
    components: { PlayDirectionSelector },
    setup() {
      return { args };
    },
    template: '<PlayDirectionSelector v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 初始順向被選中
    await expect(canvas.getByRole('radio', { name: '順向' })).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('目前:順向');
  },
};

// 預設來回
export const PingPong: Story = {
  render: (args) => ({
    components: { PlayDirectionSelector },
    setup() {
      return { args };
    },
    template: '<PlayDirectionSelector v-bind="args" />',
  }),
  args: {
    direction: 'pingpong',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('radio', { name: '來回' })).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('目前:來回');
  },
};

// 點選與鍵盤切換方向
export const SwitchDirection: Story = {
  render: (args) => ({
    components: { PlayDirectionSelector },
    setup() {
      return { args };
    },
    template: '<PlayDirectionSelector v-bind="args" />',
  }),
  args: {
    direction: 'forward',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 點選反向
    await userEvent.click(canvas.getByRole('radio', { name: '反向' }));
    await expect(canvas.getByRole('radio', { name: '反向' })).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('目前:反向');

    // 鍵盤:聚焦隨機後以空白鍵選取(radio 的無障礙行為)
    const random = canvas.getByRole('radio', { name: '隨機' });
    random.focus();
    await expect(random).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(random).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('目前:隨機');
  },
};
