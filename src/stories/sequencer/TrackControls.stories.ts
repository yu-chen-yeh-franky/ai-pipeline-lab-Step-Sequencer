import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import TrackControls from '../../components/sequencer/TrackControls.vue';

const meta = {
  title: 'sequencer/TrackControls',
  component: TrackControls,
  argTypes: {
    name: { control: 'text' },
    muted: { control: 'boolean' },
    solo: { control: 'boolean' },
    volume: { control: { type: 'number', min: 0, max: 100 } },
  },
  args: {
    name: 'Kick',
    muted: false,
    solo: false,
    volume: 80,
  },
} satisfies Meta<typeof TrackControls>;

export default meta;
type Story = StoryObj<typeof meta>;

// 基本狀態:切換靜音與獨奏,並拖曳調整音量
export const Basic: Story = {
  render: (args) => ({
    components: { TrackControls },
    setup() {
      return { args };
    },
    template: '<TrackControls v-bind="args" />',
  }),
  args: {
    name: 'Kick',
    muted: false,
    solo: false,
    volume: 80,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const mute = canvas.getByRole('button', { name: '靜音' });
    const solo = canvas.getByRole('button', { name: '獨奏' });

    // 初始未靜音、未獨奏
    await expect(mute).toHaveAttribute('aria-pressed', 'false');
    await expect(solo).toHaveAttribute('aria-pressed', 'false');

    // 點擊靜音後切換為啟用
    await userEvent.click(mute);
    await expect(mute).toHaveAttribute('aria-pressed', 'true');

    // 點擊獨奏後切換為啟用
    await userEvent.click(solo);
    await expect(solo).toHaveAttribute('aria-pressed', 'true');

    // 顯示初始音量
    const volume = canvas.getByRole('slider', { name: '音軌 Kick 音量' });
    await expect(volume).toHaveValue('80');
  },
};

// 初始靜音狀態:顯示靜音啟用
export const Muted: Story = {
  render: (args) => ({
    components: { TrackControls },
    setup() {
      return { args };
    },
    template: '<TrackControls v-bind="args" />',
  }),
  args: {
    name: 'Snare',
    muted: true,
    solo: false,
    volume: 60,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const mute = canvas.getByRole('button', { name: '靜音' });

    // 初始為靜音啟用
    await expect(mute).toHaveAttribute('aria-pressed', 'true');

    // 再點一次解除靜音
    await userEvent.click(mute);
    await expect(mute).toHaveAttribute('aria-pressed', 'false');
  },
};

// 鍵盤操作:Tab 依序聚焦控制項,以 Enter/空白鍵切換(無障礙行為)
export const KeyboardControl: Story = {
  render: (args) => ({
    components: { TrackControls },
    setup() {
      return { args };
    },
    template: '<TrackControls v-bind="args" />',
  }),
  args: {
    name: 'HiHat',
    muted: false,
    solo: false,
    volume: 50,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Tab 聚焦到「靜音」,按 Enter 啟用
    await userEvent.tab();
    const mute = canvas.getByRole('button', { name: '靜音' });
    await expect(mute).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(mute).toHaveAttribute('aria-pressed', 'true');

    // 再 Tab 聚焦到「獨奏」,按空白鍵啟用
    await userEvent.tab();
    const solo = canvas.getByRole('button', { name: '獨奏' });
    await expect(solo).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(solo).toHaveAttribute('aria-pressed', 'true');
  },
};
