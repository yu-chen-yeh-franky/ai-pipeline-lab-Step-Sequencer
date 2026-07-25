import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import FilterCutoffKnob from '../../components/synth/FilterCutoffKnob.vue';

const meta = {
  title: 'synth/FilterCutoffKnob',
  component: FilterCutoffKnob,
  argTypes: {
    cutoff: { control: 'number' },
    resonance: { control: { type: 'range', min: 0, max: 100 } },
    minFreq: { control: 'number' },
    maxFreq: { control: 'number' },
    step: { control: 'number' },
  },
  args: {
    cutoff: 1000,
    resonance: 20,
    minFreq: 20,
    maxFreq: 20000,
    step: 2,
  },
} satisfies Meta<typeof FilterCutoffKnob>;

export default meta;
type Story = StoryObj<typeof meta>;

// 預設 1kHz
export const Basic: Story = {
  render: (args) => ({
    components: { FilterCutoffKnob },
    setup() {
      return { args };
    },
    template: '<FilterCutoffKnob v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const knob = canvas.getByRole('slider', { name: '截止頻率' });

    // 初始 1000 Hz 以 kHz 呈現
    await expect(knob).toHaveAttribute('aria-valuenow', '1000');
    await expect(knob).toHaveAttribute('aria-valuetext', '1.0 kHz');
  },
};

// 低截止(暗沉音色)
export const LowCutoff: Story = {
  render: (args) => ({
    components: { FilterCutoffKnob },
    setup() {
      return { args };
    },
    template: '<FilterCutoffKnob v-bind="args" />',
  }),
  args: {
    cutoff: 200,
    resonance: 70,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const knob = canvas.getByRole('slider', { name: '截止頻率' });

    // 200 Hz 以 Hz 呈現
    await expect(knob).toHaveAttribute('aria-valuetext', '200 Hz');
    // 共振副控值為 70
    await expect(canvas.getByRole('slider', { name: '共振' })).toHaveValue('70');
  },
};

// 鍵盤調整頻率與共振
export const KeyboardAdjust: Story = {
  render: (args) => ({
    components: { FilterCutoffKnob },
    setup() {
      return { args };
    },
    template: '<FilterCutoffKnob v-bind="args" />',
  }),
  args: {
    cutoff: 1000,
    resonance: 50,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const knob = canvas.getByRole('slider', { name: '截止頻率' });

    // 聚焦旋鈕,End 直達最高頻率
    knob.focus();
    await expect(knob).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(knob).toHaveAttribute('aria-valuenow', '20000');

    // Home 直達最低頻率
    await userEvent.keyboard('{Home}');
    await expect(knob).toHaveAttribute('aria-valuenow', '20');

    // 共振以方向鍵調整
    const res = canvas.getByRole('slider', { name: '共振' });
    res.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(res).toHaveValue('51');
  },
};
