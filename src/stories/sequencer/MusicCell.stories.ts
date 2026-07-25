import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import MusicCell from '../../components/sequencer/MusicCell.vue';

const meta = {
  title: 'sequencer/MusicCell',
  component: MusicCell,
  argTypes: {
    isOn: { control: 'boolean' },
  },
  args: {
    isOn: false,
  },
} satisfies Meta<typeof MusicCell>;

//👇 This default export determines where your story goes in the story list
export default meta;
type Story = StoryObj<typeof meta>;

/*
 *👇 Render functions are a framework specific feature to allow you control on how the component renders.
 * See https://storybook.js.org/docs/api/csf
 * to learn how to use render functions.
 */
export const BasicOn: Story = {
  render: (args) => ({
    components: { MusicCell },
    setup() {
      return { args };
    },
    template: '<MusicCell v-bind="args" />',
  }),
  args: {
    //👇 The args you need here will depend on your component
    isOn: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cell = canvas.getByRole('button');

    // 初始為開啟狀態
    await expect(cell).toHaveAttribute('aria-pressed', 'true');

    // 點擊後切換為關閉狀態
    await userEvent.click(cell);
    await expect(cell).toHaveAttribute('aria-pressed', 'false');

    // 再點一次切回開啟狀態
    await userEvent.click(cell);
    await expect(cell).toHaveAttribute('aria-pressed', 'true');
  },
};

export const BasicOff: Story = {
  render: (args) => ({
    components: { MusicCell },
    setup() {
      return { args };
    },
    template: '<MusicCell v-bind="args" />',
  }),
  args: {
    //👇 The args you need here will depend on your component
    isOn: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cell = canvas.getByRole('button');

    // 初始為關閉狀態
    await expect(cell).toHaveAttribute('aria-pressed', 'false');

    // 點擊後切換為開啟狀態
    await userEvent.click(cell);
    await expect(cell).toHaveAttribute('aria-pressed', 'true');

    // 再點一次切回關閉狀態
    await userEvent.click(cell);
    await expect(cell).toHaveAttribute('aria-pressed', 'false');
  },
};

// 鍵盤操作也能切換狀態(button 的無障礙行為)
export const KeyboardToggle: Story = {
  render: (args) => ({
    components: { MusicCell },
    setup() {
      return { args };
    },
    template: '<MusicCell v-bind="args" />',
  }),
  args: {
    isOn: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cell = canvas.getByRole('button');

    // Tab 聚焦到按鈕
    await userEvent.tab();
    await expect(cell).toHaveFocus();

    // 按 Enter 切換為開啟
    await userEvent.keyboard('{Enter}');
    await expect(cell).toHaveAttribute('aria-pressed', 'true');

    // 按空白鍵切回關閉
    await userEvent.keyboard(' ');
    await expect(cell).toHaveAttribute('aria-pressed', 'false');
  },
};
