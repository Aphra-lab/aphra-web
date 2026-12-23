import type { Meta, StoryObj } from '@storybook/react-vite';

import { useEffect, useState, type ReactNode } from 'react';

import { ArrivalContext, type Arrival } from './arrival';
import { Typewriter } from './Typewriter';

/** Stands for the envelope: hidden first, then the page arrives. */
function Arriving({ children }: { children: ReactNode }) {
  const [arrival, setArrival] = useState<Arrival>('hidden');
  useEffect(() => {
    const timer = setTimeout(() => {
      setArrival('arriving');
    }, 300);
    return () => {
      clearTimeout(timer);
    };
  }, []);
  return <ArrivalContext value={arrival}>{children}</ArrivalContext>;
}

const meta = {
  title: 'Primitives/Typewriter',
  component: Typewriter,
  decorators: [
    (Story) => (
      <Arriving>
        <div className="max-w-measure font-mono text-body">
          <Story />
        </div>
      </Arriving>
    ),
  ],
  args: {
    children: <p>Vous êtes sur le site internet d’Aphra.</p>,
  },
} satisfies Meta<typeof Typewriter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
