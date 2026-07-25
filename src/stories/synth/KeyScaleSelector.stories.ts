import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { expect, userEvent, within } from 'storybook/test';

import KeyScaleSelector from '../../components/synth/KeyScaleSelector.vue';

const meta = {
  title: 'synth/KeyScaleSelector',
  component: KeyScaleSelector,
  argTypes: {
    root: {
      control: 'select',
      options: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
    },
    scale: {
      control: 'select',
      options: ['major', 'minor', 'majorPentatonic', 'minorPentatonic', 'dorian'],
    },
  },
  args: {
    root: 'C',
    scale: 'major',
  },
} satisfies Meta<typeof KeyScaleSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

// C 大調
export const CMajor: Story = {
  render: (args) => ({
    components: { KeyScaleSelector },
    setup() {
      return { args };
    },
    template: '<KeyScaleSelector v-bind="args" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // C 大調的音高集合
    await expect(canvas.getByRole('status')).toHaveTextContent('C 大調');
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'C · D · E · F · G · A · B',
    );
  },
};

// A 小調
export const AMinor: Story = {
  render: (args) => ({
    components: { KeyScaleSelector },
    setup() {
      return { args };
    },
    template: '<KeyScaleSelector v-bind="args" />',
  }),
  args: {
    root: 'A',
    scale: 'minor',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('status')).toHaveTextContent('A 小調');
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'A · B · C · D · E · F · G',
    );
  },
};

// 切換根音與音階類型
export const ChangeKey: Story = {
  render: (args) => ({
    components: { KeyScaleSelector },
    setup() {
      return { args };
    },
    template: '<KeyScaleSelector v-bind="args" />',
  }),
  args: {
    root: 'C',
    scale: 'major',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 將根音改為 G
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: '根音' }), 'G');
    await expect(canvas.getByRole('status')).toHaveTextContent('G 大調');

    // 切換為五聲大調
    await userEvent.click(canvas.getByRole('radio', { name: '五聲大調' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('G 五聲大調');
    await expect(canvas.getByRole('status')).toHaveTextContent('G · A · B · D · E');
  },
};
