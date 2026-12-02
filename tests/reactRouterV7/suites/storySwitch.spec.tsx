import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { composeStories } from '@storybook/react-vite';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Channel } from 'storybook/internal/channels';
import { addons } from 'storybook/preview-api';
import { EVENTS } from 'storybook-addon-remix-react-router/internals';

import * as BasicsStories from '../stories/Basics.stories';
import * as NestingStories from '../stories/DescendantRoutes.stories';

/**
 * Storybook renders every story in a React root of its own: selecting another story unmounts the
 * root of the previous one, then creates a new root on the same element. A docs page mounts several
 * stories at once, each in its own root. These tests reproduce that, rather than re-rendering a
 * single root, which Storybook never does.
 */
function selectAnotherStory(canvas: HTMLElement, story: React.ReactElement) {
  // Testing Library keeps one root per element until `cleanup`, which unmounts it and detaches
  // the element, so the next `render` creates a new root on that same element.
  cleanup();
  document.body.appendChild(canvas);
  return render(story, { container: canvas });
}

describe('Story switch', () => {
  it('should render the story selected after a story that throws', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { ThrowsOnRender, ZeroConfig } = composeStories(BasicsStories);
    const canvas = document.body.appendChild(document.createElement('div'));

    render(<ThrowsOnRender />, { container: canvas });
    expect(canvas).toHaveTextContent('Thrown on render');

    selectAnotherStory(canvas, <ZeroConfig />);
    expect(screen.getByRole('heading', { name: 'Hi' })).toBeInTheDocument();
  });

  it('should keep logging the route matches of a story once another story is mounted next to it', async () => {
    const channel = new Channel({ transport: { setHandler: vi.fn(), send: vi.fn() } });
    const emitSpy = vi.spyOn(channel, 'emit');
    addons.setChannel(channel);

    const { DescendantRoutesOneIndex } = composeStories(NestingStories);
    const { ZeroConfig } = composeStories(BasicsStories);

    const { container: firstCanvas } = render(<DescendantRoutesOneIndex />);
    render(<ZeroConfig />);

    await userEvent.setup().click(within(firstCanvas).getByRole('link', { name: 'Explore collection 13' }));

    await waitFor(() => {
      expect(emitSpy).toHaveBeenCalledWith(EVENTS.ROUTE_MATCHES, {
        type: EVENTS.ROUTE_MATCHES,
        key: expect.stringContaining(EVENTS.ROUTE_MATCHES),
        data: {
          matches: [
            { path: '/library/*', params: { '*': '13' } },
            { path: ':collectionId/*', params: { '*': '', 'collectionId': '13' } },
            { path: undefined, params: { '*': '', 'collectionId': '13' } },
          ],
        },
      });
    });
  });
});
