import type { Meta, StoryObj } from '@storybook/vue3-vite';

import MusicCell from '../components/MusicCell.vue';

const meta = {
  title: 'Main/MusicCell',
  component: MusicCell,
  argTypes: {
    label: { control: 'text' },
    isOn: { control: 'boolean' },
  },
  args: {
    label: 'C',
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
    label: 'on',
    isOn: true,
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
    label: 'off',
    isOn: false,
  },
};
