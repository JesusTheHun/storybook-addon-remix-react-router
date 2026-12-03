import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { NavLink, useLocation } from 'react-router';
import { reactRouterParameters, withRouter } from 'storybook-addon-remix-react-router';
import './NavMenu.css';

const NavMenu = () => (
  <nav className={'nav-menu'}>
    <NavLink to={'/'}>Home</NavLink>
    <NavLink to={'/parent'}>Parent, active on its children too</NavLink>
    <NavLink to={'/parent/child1'} className={'sub-menu'}>
      Child 1
    </NavLink>
    <NavLink to={'/parent/child2'} className={'sub-menu'}>
      Child 2
    </NavLink>
    <NavLink to={'/end-parent'} end>
      Parent with end, active on its own path only
    </NavLink>
    <NavLink to={'/end-parent/child'} className={'sub-menu'}>
      Child
    </NavLink>
  </nav>
);

const meta: Meta<typeof NavMenu> = {
  title: 'Examples/NavMenu',
  component: NavMenu,
  render: () => {
    const { pathname } = useLocation();

    return (
      <>
        <NavMenu />
        <p>Current path is: {pathname}</p>
      </>
    );
  },
  parameters: {
    reactRouter: reactRouterParameters({
      routing: {
        useStoryElement: true,
        path: '*', // Regardless of the current path, render the story
      },
    }),
  },
  decorators: [withRouter],
};
export default meta;

type Story = StoryObj<typeof NavMenu>;

export const Default: Story = {};

export const Child: Story = {
  parameters: {
    reactRouter: reactRouterParameters({
      location: {
        path: '/parent/child2',
      },
    }),
  },
};

export const EndChild: Story = {
  parameters: {
    reactRouter: reactRouterParameters({
      location: {
        path: '/end-parent/child',
      },
    }),
  },
};
