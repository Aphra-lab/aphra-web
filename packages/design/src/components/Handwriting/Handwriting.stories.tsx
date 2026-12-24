import type { Meta, StoryObj } from '@storybook/react-vite';

import { Handwriting, PenCircle } from './Handwriting';
import { HANDWRITTEN } from './words';

const meta = {
  title: 'Primitives/Handwriting',
  component: Handwriting,
  args: { word: '0,75L' },
} satisfies Meta<typeof Handwriting>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const EveryWord: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      {(Object.keys(HANDWRITTEN) as (keyof typeof HANDWRITTEN)[]).map(
        (word) => (
          <Handwriting key={word} word={word} />
        ),
      )}
      <PenCircle stroke="short" />
      <PenCircle stroke="long" />
    </div>
  ),
};
