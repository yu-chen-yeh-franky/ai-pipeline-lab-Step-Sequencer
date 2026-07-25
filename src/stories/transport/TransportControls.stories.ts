import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import TransportControls from '../../components/transport/TransportControls.vue';

const meta = {
  title: 'transport/TransportControls',
  component: TransportControls,
  argTypes: {
    state: {
      control: 'select',
      options: ['stopped', 'playing', 'paused'],
    },
    recording: { control: 'boolean' },
  },
  args: {
    state: 'stopped',
    recording: false,
  },
} satisfies Meta<typeof TransportControls>;

export default meta;
type Story = StoryObj<typeof meta>;

// 基本狀態:以播放、停止、錄音按鈕控制,狀態文字即時更新
export const Basic: Story = {
  render: (args) => ({
    components: { TransportControls },
    setup() {
      return { args };
    },
    template: '<TransportControls v-bind="args" />',
  }),
  args: {
    state: 'stopped',
    recording: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const play = canvas.getByRole('button', { name: '播放' });

    // 初始為停止狀態
    await expect(canvas.getByText('已停止')).toBeInTheDocument();
    await expect(play).toHaveAttribute('aria-pressed', 'false');

    // 點擊播放後進入播放中狀態,按鈕變成暫停
    await userEvent.click(play);
    await expect(canvas.getByText('播放中')).toBeInTheDocument();
    const pause = canvas.getByRole('button', { name: '暫停' });
    await expect(pause).toHaveAttribute('aria-pressed', 'true');

    // 再點一次暫停
    await userEvent.click(pause);
    await expect(canvas.getByText('已暫停')).toBeInTheDocument();

    // 按停止回到停止狀態
    await userEvent.click(canvas.getByRole('button', { name: '停止' }));
    await expect(canvas.getByText('已停止')).toBeInTheDocument();
  },
};

// 錄音狀態:啟用錄音並播放時顯示「錄音中」,按停止會一併結束錄音
export const Recording: Story = {
  render: (args) => ({
    components: { TransportControls },
    setup() {
      return { args };
    },
    template: '<TransportControls v-bind="args" />',
  }),
  args: {
    state: 'stopped',
    recording: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const record = canvas.getByRole('button', { name: '錄音' });

    // 啟用錄音
    await userEvent.click(record);
    await expect(record).toHaveAttribute('aria-pressed', 'true');

    // 播放後顯示「錄音中」
    await userEvent.click(canvas.getByRole('button', { name: '播放' }));
    await expect(canvas.getByText('錄音中')).toBeInTheDocument();

    // 按停止會結束播放與錄音
    await userEvent.click(canvas.getByRole('button', { name: '停止' }));
    await expect(canvas.getByText('已停止')).toBeInTheDocument();
    await expect(
      canvas.getByRole('button', { name: '錄音' }),
    ).toHaveAttribute('aria-pressed', 'false');
  },
};

// 鍵盤操作:Tab 依序聚焦各控制項,以 Enter 觸發按鈕(無障礙行為)
export const KeyboardControl: Story = {
  render: (args) => ({
    components: { TransportControls },
    setup() {
      return { args };
    },
    template: '<TransportControls v-bind="args" />',
  }),
  args: {
    state: 'stopped',
    recording: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Tab 聚焦到「播放」,按 Enter 開始播放
    await userEvent.tab();
    const play = canvas.getByRole('button', { name: '播放' });
    await expect(play).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByText('播放中')).toBeInTheDocument();

    // 停止此時已可用,Tab 依序聚焦到「停止」再到「錄音」
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: '停止' })).toHaveFocus();

    await userEvent.tab();
    const record = canvas.getByRole('button', { name: '錄音' });
    await expect(record).toHaveFocus();

    // 按空白鍵啟用錄音,狀態顯示「錄音中」
    await userEvent.keyboard(' ');
    await expect(record).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByText('錄音中')).toBeInTheDocument();
  },
};
