import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import LoopRegionControl from '../../components/transport/LoopRegionControl.vue';

const meta = {
  title: 'transport/LoopRegionControl',
  component: LoopRegionControl,
  argTypes: {
    start: { control: 'number' },
    end: { control: 'number' },
    enabled: { control: 'boolean' },
    min: { control: 'number' },
    max: { control: 'number' },
  },
  args: {
    start: 1,
    end: 4,
    enabled: false,
    min: 1,
    max: 64,
  },
} satisfies Meta<typeof LoopRegionControl>;

export default meta;
type Story = StoryObj<typeof meta>;

// 預設 1–4 小節、循環關閉
export const Basic: Story = {
  render: (args) => ({
    components: { LoopRegionControl },
    setup() {
      return { args };
    },
    template: '<LoopRegionControl v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const loop = canvas.getByRole('button', { name: '循環播放開關' });

    // 初始循環關閉,區段為 1–4(共 4 小節)
    await expect(loop).toHaveAttribute('aria-pressed', 'false');
    await expect(canvas.getByLabelText('起點小節')).toHaveTextContent('1');
    await expect(canvas.getByLabelText('終點小節')).toHaveTextContent('4');
    await expect(canvas.getByRole('status')).toHaveTextContent('4 小節');

    // 點擊開啟循環
    await userEvent.click(loop);
    await expect(loop).toHaveAttribute('aria-pressed', 'true');
  },
};

// 已開啟循環的較長區段
export const Enabled: Story = {
  render: (args) => ({
    components: { LoopRegionControl },
    setup() {
      return { args };
    },
    template: '<LoopRegionControl v-bind="args" />',
  }),
  args: {
    start: 5,
    end: 12,
    enabled: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 循環開啟,區段 5–12(共 8 小節)
    await expect(
      canvas.getByRole('button', { name: '循環播放開關' }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('status')).toHaveTextContent('8 小節');
  },
};

// 調整起訖點,長度即時更新且維持起 < 終
export const AdjustBounds: Story = {
  render: (args) => ({
    components: { LoopRegionControl },
    setup() {
      return { args };
    },
    template: '<LoopRegionControl v-bind="args" />',
  }),
  args: {
    start: 2,
    end: 4,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 終點加一,長度由 3 變 4
    await userEvent.click(canvas.getByRole('button', { name: '終點增加' }));
    await expect(canvas.getByLabelText('終點小節')).toHaveTextContent('5');
    await expect(canvas.getByRole('status')).toHaveTextContent('4 小節');

    // 起點連續增加到緊鄰終點前一格後,按鈕停用避免越界
    const startInc = canvas.getByRole('button', { name: '起點增加' });
    await userEvent.click(startInc);
    await userEvent.click(startInc);
    await expect(canvas.getByLabelText('起點小節')).toHaveTextContent('4');
    await expect(startInc).toBeDisabled();
  },
};
