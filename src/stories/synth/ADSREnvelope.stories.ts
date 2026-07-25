import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import ADSREnvelope from '../../components/synth/ADSREnvelope.vue';

const meta = {
  title: 'synth/ADSREnvelope',
  component: ADSREnvelope,
  argTypes: {
    attack: { control: { type: 'range', min: 0, max: 100 } },
    decay: { control: { type: 'range', min: 0, max: 100 } },
    sustain: { control: { type: 'range', min: 0, max: 100 } },
    release: { control: { type: 'range', min: 0, max: 100 } },
    step: { control: 'number' },
  },
  args: {
    attack: 20,
    decay: 30,
    sustain: 60,
    release: 40,
    step: 2,
  },
} satisfies Meta<typeof ADSREnvelope>;

export default meta;
type Story = StoryObj<typeof meta>;

// 預設包絡
export const Basic: Story = {
  render: (args) => ({
    components: { ADSREnvelope },
    setup() {
      return { args };
    },
    template: '<ADSREnvelope v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 四個節點各對應一個參數
    await expect(canvas.getByRole('slider', { name: '起音' })).toHaveAttribute(
      'aria-valuenow',
      '20',
    );
    await expect(canvas.getByRole('slider', { name: '延持' })).toHaveAttribute(
      'aria-valuenow',
      '60',
    );
    await expect(canvas.getAllByRole('slider')).toHaveLength(4);
  },
};

// 快速起音、長釋放
export const Pluck: Story = {
  render: (args) => ({
    components: { ADSREnvelope },
    setup() {
      return { args };
    },
    template: '<ADSREnvelope v-bind="args" />',
  }),
  args: {
    attack: 0,
    decay: 20,
    sustain: 0,
    release: 80,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('slider', { name: '起音' })).toHaveAttribute(
      'aria-valuenow',
      '0',
    );
    await expect(canvas.getByRole('slider', { name: '釋放' })).toHaveAttribute(
      'aria-valuenow',
      '80',
    );
  },
};

// 鍵盤調整節點
export const KeyboardEdit: Story = {
  render: (args) => ({
    components: { ADSREnvelope },
    setup() {
      return { args };
    },
    template: '<ADSREnvelope v-bind="args" />',
  }),
  args: {
    attack: 20,
    sustain: 60,
    step: 2,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 起音以左右鍵調整(step 2)
    const attack = canvas.getByRole('slider', { name: '起音' });
    attack.focus();
    await expect(attack).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(attack).toHaveAttribute('aria-valuenow', '22');

    // 延持以上下鍵調整
    const sustain = canvas.getByRole('slider', { name: '延持' });
    sustain.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(sustain).toHaveAttribute('aria-valuenow', '58');

    // End 直達 100、Home 直達 0
    await userEvent.keyboard('{End}');
    await expect(sustain).toHaveAttribute('aria-valuenow', '100');
    await userEvent.keyboard('{Home}');
    await expect(sustain).toHaveAttribute('aria-valuenow', '0');
  },
};
