import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { describe, expect, it } from 'vitest';

import * as ComponentWithLinkStories from './ComponentWithLink.stories';
import * as FrameWithOutletStories from './FrameWithOutlet.stories';
import * as NavMenuStories from './NavMenu.stories';
import * as NotFoundRouteStories from './NotFoundRoute.stories';

// The stories shown in EXAMPLES.md.
describe('Examples', () => {
  describe('NavMenu', () => {
    const { Default, Child, EndChild } = composeStories(NavMenuStories);

    it('should keep rendering the menu when a link is followed', async () => {
      render(<Default />);
      expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');

      const user = userEvent.setup();
      await user.click(screen.getByRole('link', { name: 'Child 1' }));

      expect(screen.getByText('Current path is: /parent/child1')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Child 1' })).toHaveAttribute('aria-current', 'page');
      expect(screen.getByRole('link', { name: 'Parent, active on its children too' })).toHaveClass('active');
      expect(screen.getByRole('link', { name: 'Home' })).not.toHaveClass('active');
    });

    it('should start on the path of the story', () => {
      render(<Child />);
      expect(screen.getByText('Current path is: /parent/child2')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Child 2' })).toHaveAttribute('aria-current', 'page');
      expect(screen.getByRole('link', { name: 'Parent, active on its children too' })).toHaveClass('active');
    });

    it('should not highlight a parent link with end on the path of its child', () => {
      render(<EndChild />);
      expect(screen.getByRole('link', { name: 'Child' })).toHaveAttribute('aria-current', 'page');
      expect(screen.getByRole('link', { name: 'Parent with end, active on its own path only' })).not.toHaveClass(
        'active'
      );
    });
  });

  describe('FrameWithOutlet', () => {
    const { Default, StartsOnChild } = composeStories(FrameWithOutletStories);

    it('should render the child route of the link in the outlet, and come back', async () => {
      render(<Default />);
      expect(screen.getByText('This is the index content')).toBeInTheDocument();

      const user = userEvent.setup();
      await user.click(screen.getByRole('link', { name: 'Second Child' }));

      expect(screen.getByText('The current path is: /second')).toBeInTheDocument();
      expect(screen.getByText('This is a different page of child content')).toBeInTheDocument();

      await user.click(screen.getByRole('link', { name: 'go back' }));

      expect(screen.getByText('The current path is: /')).toBeInTheDocument();
      expect(screen.getByText('This is the index content')).toBeInTheDocument();
    });

    it('should start on the child route of the story', () => {
      render(<StartsOnChild />);
      expect(screen.getByText('The current path is: /first')).toBeInTheDocument();
      expect(screen.getByText('This is some child content')).toBeInTheDocument();
    });
  });

  describe('ComponentWithLink', () => {
    const { ComponentWithLink } = composeStories(ComponentWithLinkStories);

    it('should render the page the link leads to, and come back', async () => {
      render(<ComponentWithLink />);

      const user = userEvent.setup();
      await user.click(screen.getByRole('link', { name: 'link' }));

      expect(screen.getByText('This is not the component being storied')).toBeInTheDocument();

      await user.click(screen.getByRole('link', { name: 'go back' }));

      expect(screen.getByRole('link', { name: 'link' })).toBeInTheDocument();
    });
  });

  describe('NotFoundRoute', () => {
    const { NotFoundRoute } = composeStories(NotFoundRouteStories);

    it('should render the fallback on a path outside the story, and go back to the story', async () => {
      render(<NotFoundRoute />);
      expect(screen.getByRole('heading', { name: 'User 42' })).toBeInTheDocument();

      const user = userEvent.setup();
      await user.click(screen.getByRole('link', { name: 'Settings' }));

      expect(screen.getByText('This page is not part of the story')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Go back' }));

      expect(screen.getByRole('heading', { name: 'User 42' })).toBeInTheDocument();
    });
  });
});
