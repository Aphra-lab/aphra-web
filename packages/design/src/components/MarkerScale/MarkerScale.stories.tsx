import type { Meta, StoryObj } from '@storybook/react-vite';

import { MarkerScale } from './MarkerScale';

const meta = {
  title: 'Primitives/MarkerScale',
  component: MarkerScale,
  args: {
    markers: [
      { label: 'Acidité', value: 4 },
      { label: 'Sucrosité', value: 2 },
      { label: 'Amertume', value: 2 },
      { label: 'Rondeur', value: 3 },
      { label: 'Fraîcheur', value: 5 },
    ],
  },
} satisfies Meta<typeof MarkerScale>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
