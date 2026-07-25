import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import ClipLauncher from '../../components/session/ClipLauncher.vue';

const meta = {
  title: 'session/ClipLauncher',
  component: ClipLauncher,
  args: {
    clips: [
      [
        { label: 'Drums A', state: 'playing' },
        { label: 'Bass A', state: 'stopped' },
        { label: 'Lead A', state: 'queued' },
      ],
      [
        { label: 'Drums B', state: 'stopped' },
        { label: 'Bass B', state: 'stopped' },
        { state: 'empty' },
      ],
    ],
  },
} satisfies Meta<typeof ClipLauncher>;

export default meta;
type Story = StoryObj<typeof meta>;

// 各種狀態並存
export const Basic: Story = {
  render: (args) => ({
    components: { ClipLauncher },
    setup() {
      return { args };
    },
    template: '<ClipLauncher v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 播放中、停止、佇列狀態各自呈現
    await expect(
      canvas.getByRole('button', { name: 'Drums A 播放中' }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('button', { name: 'Bass A 停止' }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('button', { name: 'Lead A 佇列' }),
    ).toBeInTheDocument();

    // 空格不可點擊
    await expect(canvas.getByRole('button', { name: '片段 2-3 空' })).toBeDisabled();
  },
};

// 觸發與停止片段
export const TriggerAndStop: Story = {
  render: (args) => ({
    components: { ClipLauncher },
    setup() {
      return { args };
    },
    template: '<ClipLauncher v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 點擊停止中的片段 → 播放
    await userEvent.click(canvas.getByRole('button', { name: 'Bass A 停止' }));
    await expect(
      canvas.getByRole('button', { name: 'Bass A 播放中' }),
    ).toBeInTheDocument();

    // 再次點擊播放中的片段 → 停止
    await userEvent.click(canvas.getByRole('button', { name: 'Drums A 播放中' }));
    await expect(
      canvas.getByRole('button', { name: 'Drums A 停止' }),
    ).toBeInTheDocument();

    // 佇列中的片段點擊後立即播放
    await userEvent.click(canvas.getByRole('button', { name: 'Lead A 佇列' }));
    await expect(
      canvas.getByRole('button', { name: 'Lead A 播放中' }),
    ).toBeInTheDocument();
  },
};
