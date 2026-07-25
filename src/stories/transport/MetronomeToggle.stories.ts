import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import MetronomeToggle from '../../components/transport/MetronomeToggle.vue';

const meta = {
  title: 'transport/MetronomeToggle',
  component: MetronomeToggle,
  argTypes: {
    enabled: { control: 'boolean' },
    volume: { control: { type: 'range', min: 0, max: 100 } },
  },
  args: {
    enabled: false,
    volume: 80,
  },
} satisfies Meta<typeof MetronomeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

// 預設關閉
export const Off: Story = {
  render: (args) => ({
    components: { MetronomeToggle },
    setup() {
      return { args };
    },
    template: '<MetronomeToggle v-bind="args" />',
  }),
  args: {
    enabled: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', { name: '節拍器開關' });

    // 初始為關閉狀態
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(toggle).toHaveTextContent('關閉');

    // 點擊後開啟
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(toggle).toHaveTextContent('開啟');
  },
};

// 預設開啟
export const On: Story = {
  render: (args) => ({
    components: { MetronomeToggle },
    setup() {
      return { args };
    },
    template: '<MetronomeToggle v-bind="args" />',
  }),
  args: {
    enabled: true,
    volume: 60,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', { name: '節拍器開關' });

    // 初始為開啟狀態,音量顯示 60
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('slider', { name: '節拍器音量' })).toHaveValue('60');
  },
};

// 調整音量
export const AdjustVolume: Story = {
  render: (args) => ({
    components: { MetronomeToggle },
    setup() {
      return { args };
    },
    template: '<MetronomeToggle v-bind="args" />',
  }),
  args: {
    enabled: true,
    volume: 50,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const volume = canvas.getByRole('slider', { name: '節拍器音量' });

    // Tab 聚焦音量滑桿(第一個可聚焦元素為開關按鈕,再 Tab 到滑桿)
    await userEvent.tab();
    await userEvent.tab();
    await expect(volume).toHaveFocus();

    // 方向鍵右提高音量
    await userEvent.keyboard('{ArrowRight}');
    await expect(volume).toHaveValue('51');

    // 鍵盤操作:切回開關並以 Enter 關閉節拍器
    const toggle = canvas.getByRole('button', { name: '節拍器開關' });
    toggle.focus();
    await userEvent.keyboard('{Enter}');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  },
};
