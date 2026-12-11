import type { Meta, StoryObj } from '@storybook/react-vite';

import { Menu, MenuItem } from './Menu';

const meta = {
  title: 'Layout/Menu',
  component: Menu,
  render: () => (
    <Menu className="w-44">
      <MenuItem href="#" aria-current="page">
        Accueil
      </MenuItem>
      <MenuItem href="#">Technique</MenuItem>
      <MenuItem href="#">Recettes</MenuItem>
      <MenuItem disabled>Partenaires</MenuItem>
      <MenuItem href="#">Contact</MenuItem>
    </Menu>
  ),
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { children: null } };
