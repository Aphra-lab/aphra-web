import type { Meta, StoryObj } from '@storybook/react-vite';

import { RingedWord } from './RingedWord';

const meta = {
  title: 'Primitives/RingedWord',
  component: RingedWord,
  args: { children: 'Histoire' },
} satisfies Meta<typeof RingedWord>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const TechniqueTitles: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <RingedWord>Histoire</RingedWord>
      <RingedWord>Spécificités</RingedWord>
      <RingedWord>Procédé</RingedWord>
    </div>
  ),
};
