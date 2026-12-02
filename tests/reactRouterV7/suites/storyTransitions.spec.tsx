import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { useRouteError } from 'react-router';
import { reactRouterParameters, withRouter } from 'storybook-addon-remix-react-router';

/**
 * These tests invoke the decorator by hand and re-render it, in the same root, with the parameters
 * of another story. Storybook itself renders every story in a new root: see storySwitch.spec.
 */
type StoryRenderer = () => React.ReactElement;

const applyDecorator = withRouter as unknown as (
  storyFn: StoryRenderer,
  context: { id: string; parameters: Record<string, unknown>; args: Record<string, unknown> }
) => React.ReactElement;

let storyCount = 0;

function renderStory(storyFn: StoryRenderer, reactRouter: unknown, id = `story-${(storyCount += 1)}`) {
  return applyDecorator(storyFn, { id, parameters: { reactRouter }, args: {} });
}

function RouteError() {
  const error = useRouteError() as Error;
  return <h1>Error boundary : {error.message}</h1>;
}

function failingLoader(message: string) {
  return async () => {
    throw new Error(message);
  };
}

function Thrower({ message }: { message: string }): React.ReactElement {
  throw new Error(message);
}

describe('Story transitions', () => {
  it('should render the error thrown by the newly selected story', async () => {
    const firstStory = renderStory(
      () => <Thrower message={'First error'} />,
      reactRouterParameters({ routing: { ErrorBoundary: RouteError } })
    );

    const secondStory = renderStory(
      () => <Thrower message={'Second error'} />,
      reactRouterParameters({ routing: { ErrorBoundary: RouteError } })
    );

    const { rerender } = render(firstStory);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Error boundary : First error' })).toBeVisible());

    rerender(secondStory);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Error boundary : Second error' })).toBeVisible());
  });

  it('should render the error of the newly selected story', async () => {
    const firstStory = renderStory(
      () => <h1>First story</h1>,
      reactRouterParameters({
        routing: { loader: failingLoader('First error'), errorElement: <RouteError /> },
      })
    );

    const secondStory = renderStory(
      () => <h1>Second story</h1>,
      reactRouterParameters({
        routing: { loader: failingLoader('Second error'), errorElement: <RouteError /> },
      })
    );

    const { rerender } = render(firstStory);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Error boundary : First error' })).toBeVisible());

    rerender(secondStory);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Error boundary : Second error' })).toBeVisible());
  });

  it('should reset the error boundary when the newly selected story does not fail', async () => {
    const failingStory = renderStory(
      () => <h1>Failing story</h1>,
      reactRouterParameters({
        routing: { loader: failingLoader('Nope'), errorElement: <RouteError /> },
      })
    );

    const workingStory = renderStory(
      () => <h1>Working story</h1>,
      reactRouterParameters({
        routing: { path: '/working' },
        location: { path: '/working' },
      })
    );

    const { rerender } = render(failingStory);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Error boundary : Nope' })).toBeVisible());

    rerender(workingStory);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Working story' })).toBeVisible());
  });

  it('should render the newly selected story at its own location', async () => {
    const firstStory = renderStory(
      () => <h1>First story</h1>,
      reactRouterParameters({
        routing: { path: '/first' },
        location: { path: '/first' },
      })
    );

    const secondStory = renderStory(
      () => <h1>Second story</h1>,
      reactRouterParameters({
        routing: { path: '/second' },
        location: { path: '/second' },
      })
    );

    const { rerender } = render(firstStory);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'First story' })).toBeVisible());

    rerender(secondStory);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Second story' })).toBeVisible());
  });
});
