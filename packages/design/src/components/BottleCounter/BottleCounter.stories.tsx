import { useEffect, useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { BottleCounter } from './BottleCounter';

const meta = {
  title: 'Primitives/BottleCounter',
  component: BottleCounter,
} satisfies Meta<typeof BottleCounter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Sold: Story = { args: { value: 450 } };
export const Loading: Story = { args: { value: undefined } };
export const Large: Story = { args: { value: 1234567 } };

function Selling() {
  const [value, setValue] = useState(450);
  useEffect(() => {
    const timer = setInterval(() => {
      setValue((count) => count + 1);
    }, 2000);
    return () => {
      clearInterval(timer);
    };
  }, []);
  return <BottleCounter value={value} />;
}
export const OneMore: Story = { render: () => <Selling /> };
