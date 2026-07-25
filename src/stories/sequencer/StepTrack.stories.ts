import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';
import { ref } from 'vue';

import StepTrack from '../../components/sequencer/StepTrack.vue';

const meta = {
  title: 'sequencer/StepTrack',
  component: StepTrack,
  argTypes: {
    steps: { control: 'object' },
    currentStep: { control: { type: 'number', min: 0 } },
    trackName: { control: 'text' },
  },
  args: {
    steps: [true, false, false, true, false, false, true, false],
    trackName: 'Kick',
  },
} satisfies Meta<typeof StepTrack>;

export default meta;
type Story = StoryObj<typeof meta>;

// StepTrack 是受控元件(props down, events up),
// 由 story 自己保存 steps 並在 toggle-step 時更新,才看得到點擊後的變化。
function renderControlled(args: {
  steps: boolean[];
  currentStep?: number;
  trackName?: string;
}) {
  return {
    components: { StepTrack },
    setup() {
      const steps = ref([...args.steps]);

      function onToggleStep(stepIndex: number) {
        steps.value[stepIndex] = !steps.value[stepIndex];
      }

      return { args, steps, onToggleStep };
    },
    template:
      '<StepTrack v-bind="args" :steps="steps" @toggle-step="onToggleStep" />',
  };
}

// 基本狀態:沒有標示播放位置的步進列
export const Basic: Story = {
  render: renderControlled,
  args: {
    steps: [true, false, false, true, false, false, true, false],
    trackName: 'Kick',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cells = canvas.getAllByRole('button');

    // 步數與 steps 陣列長度一致
    await expect(cells).toHaveLength(8);

    // 初始開關狀態對應 steps 陣列
    await expect(cells[0]).toHaveAttribute('aria-pressed', 'true');
    await expect(cells[1]).toHaveAttribute('aria-pressed', 'false');

    // 沒有指定 currentStep 時不標示任何播放位置
    await expect(
      canvasElement.querySelector('[aria-current="step"]'),
    ).toBeNull();

    // 點擊某一步會上拋該步索引,父層更新後狀態跟著切換
    await userEvent.click(cells[1]!);
    await expect(cells[1]).toHaveAttribute('aria-pressed', 'true');

    // 其他步不受影響
    await expect(cells[0]).toHaveAttribute('aria-pressed', 'true');
    await expect(cells[2]).toHaveAttribute('aria-pressed', 'false');
  },
};

// 標示目前播放位置的步進列
export const WithCurrentStep: Story = {
  render: renderControlled,
  args: {
    steps: [true, false, true, false, true, false, true, false],
    currentStep: 2,
    trackName: 'Snare',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cells = canvas.getAllByRole('button');

    // 只有一個位置被標示為目前播放位置
    const currentMarkers = canvasElement.querySelectorAll(
      '[aria-current="step"]',
    );
    await expect(currentMarkers).toHaveLength(1);

    // 被標示的位置包含第 3 步(索引 2)的按鈕
    await expect(currentMarkers[0]).toContainElement(cells[2]!);
  },
};

// 沒有音軌名稱時仍提供預設的無障礙標籤
export const WithoutTrackName: Story = {
  render: renderControlled,
  args: {
    steps: [false, false, false, false],
    trackName: undefined,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 群組使用預設的 aria-label
    const group = canvas.getByRole('group', { name: '步進音軌' });
    await expect(group).toBeInTheDocument();
  },
};

// 鍵盤操作也能逐步聚焦並切換各步狀態(無障礙行為)
export const KeyboardToggle: Story = {
  render: renderControlled,
  args: {
    steps: [false, false, false],
    trackName: 'Hat',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cells = canvas.getAllByRole('button');

    // Tab 聚焦到第一步
    await userEvent.tab();
    await expect(cells[0]).toHaveFocus();

    // 按 Enter 切換第一步為開啟
    await userEvent.keyboard('{Enter}');
    await expect(cells[0]).toHaveAttribute('aria-pressed', 'true');

    // 再 Tab 到第二步,按空白鍵切換為開啟
    await userEvent.tab();
    await expect(cells[1]).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(cells[1]).toHaveAttribute('aria-pressed', 'true');

    // 第一步狀態不受影響
    await expect(cells[0]).toHaveAttribute('aria-pressed', 'true');
  },
};
