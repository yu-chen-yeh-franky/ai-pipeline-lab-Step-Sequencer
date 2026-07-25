import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import MixerChannelStrip from '../../components/mixer/MixerChannelStrip.vue';

const meta = {
  title: 'mixer/MixerChannelStrip',
  component: MixerChannelStrip,
  argTypes: {
    name: { control: 'text' },
    volume: { control: { type: 'range', min: 0, max: 100 } },
    pan: { control: { type: 'range', min: -50, max: 50 } },
    muted: { control: 'boolean' },
    solo: { control: 'boolean' },
    rms: { control: { type: 'range', min: -60, max: 0 } },
    peak: { control: { type: 'range', min: -60, max: 0 } },
  },
  args: {
    name: 'Kick',
    volume: 80,
    pan: 0,
    muted: false,
    solo: false,
    rms: -18,
    peak: -12,
  },
} satisfies Meta<typeof MixerChannelStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

// 一般通道
export const Basic: Story = {
  render: (args) => ({
    components: { MixerChannelStrip },
    setup() {
      return { args };
    },
    template: '<MixerChannelStrip v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 音量、聲相、電平表、靜音/獨奏皆整合於同一通道
    await expect(canvas.getByRole('slider', { name: 'Kick 音量' })).toHaveValue('80');
    await expect(canvas.getByRole('slider', { name: '聲相' })).toBeInTheDocument();
    await expect(canvas.getByRole('meter', { name: '電平' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Kick 靜音' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  },
};

// 已靜音的通道
export const Muted: Story = {
  render: (args) => ({
    components: { MixerChannelStrip },
    setup() {
      return { args };
    },
    template: '<MixerChannelStrip v-bind="args" />',
  }),
  args: {
    name: 'Snare',
    muted: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('button', { name: 'Snare 靜音' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  },
};

// 切換靜音/獨奏與調整音量
export const ToggleAndAdjust: Story = {
  render: (args) => ({
    components: { MixerChannelStrip },
    setup() {
      return { args };
    },
    template: '<MixerChannelStrip v-bind="args" />',
  }),
  args: {
    name: 'Hat',
    volume: 50,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 點擊靜音切換狀態
    const mute = canvas.getByRole('button', { name: 'Hat 靜音' });
    await userEvent.click(mute);
    await expect(mute).toHaveAttribute('aria-pressed', 'true');

    // 點擊獨奏切換狀態
    const solo = canvas.getByRole('button', { name: 'Hat 獨奏' });
    await userEvent.click(solo);
    await expect(solo).toHaveAttribute('aria-pressed', 'true');

    // 鍵盤調整音量
    const volume = canvas.getByRole('slider', { name: 'Hat 音量' });
    volume.focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(volume).toHaveValue('51');
  },
};
