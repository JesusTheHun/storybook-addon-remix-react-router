import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Channel } from 'storybook/internal/channels';
import { addons } from 'storybook/preview-api';
import { withRouter } from 'storybook-addon-remix-react-router';
import { EVENTS } from 'storybook-addon-remix-react-router/internals';

import preview from '../.storybook/preview';
import { LoaderAndAction, NavigateToOutlet, PathParams } from '../stories/Csf4.stories';

describe('CSF 4', () => {
  it('should render the story at the location built from its parameters', () => {
    render(<PathParams.Component />);

    expect(screen.getByRole('heading', { name: 'User 42' })).toBeInTheDocument();
    expect(screen.getByText('/users/42')).toBeInTheDocument();
  });

  it('should navigate to the outlet of the story', async () => {
    render(<NavigateToOutlet.Component />);

    await userEvent.setup().click(screen.getByRole('link', { name: 'Profile' }));

    expect(await screen.findByRole('heading', { name: 'Profile page' })).toBeInTheDocument();
  });

  it('should run the loader and the action of the story, and log them', async () => {
    const channel = new Channel({ transport: { setHandler: vi.fn(), send: vi.fn() } });
    const emitSpy = vi.spyOn(channel, 'emit');
    addons.setChannel(channel);

    render(<LoaderAndAction.Component />);
    expect(await screen.findByRole('heading', { name: 'Hello Ada' })).toBeInTheDocument();

    await userEvent.setup().click(screen.getByRole('button', { name: 'Rename' }));
    expect(await screen.findByRole('heading', { name: 'Hello Grace' })).toBeInTheDocument();

    const emitted = emitSpy.mock.calls.map(([event]) => event);
    expect(emitted).toEqual(
      expect.arrayContaining([
        EVENTS.LOADER_INVOKED,
        EVENTS.LOADER_SETTLED,
        EVENTS.ACTION_INVOKED,
        EVENTS.ACTION_SETTLED,
      ])
    );
  });

  it('should type the parameter of the addon', () => {
    const meta = preview.meta({ title: 'TypeCheck', decorators: [withRouter] });

    meta.story({
      parameters: {
        // @ts-expect-error `routing` takes route definitions, not a number.
        reactRouter: { routing: 42 },
      },
    });

    meta.story({
      parameters: {
        // @ts-expect-error `location` and `navigationHistory` cannot be combined.
        reactRouter: { location: { path: '/' }, navigationHistory: [{ path: '/' }] },
      },
    });
  });
});
