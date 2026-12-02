import React, { useMemo } from 'react';
import { DeepRouteMatchesContext } from '../contexts/DeepRouteMatchesContext';
import { StoryContext } from '../contexts/StoryContext';
import { useRouteContextMatches } from '../hooks/useRouteContextMatches';
import { LocationParameters, NavigationHistoryEntry, RouterParameters } from '../types';
import { castParametersV2 } from '../utils/castParametersV2';
import { StoryRouter } from './StoryRouter';

export type ReactRouterDecoratorProps = {
  renderStory: (context: unknown) => React.ReactElement;
  storyContext: { args: Record<string, unknown> };
  rawAddonParameters: Record<string, unknown> | undefined;
};

export type ReactRouterAddonStoryParameters =
  | (RouterParameters & {
      location?: LocationParameters;
      navigationHistory?: never;
    })
  | (RouterParameters & {
      location?: never;
      navigationHistory: [NavigationHistoryEntry, ...NavigationHistoryEntry[]];
    });

export const ReactRouterDecorator: React.FC<ReactRouterDecoratorProps> = ({
  renderStory,
  storyContext,
  rawAddonParameters,
}) => {
  const deepRouteMatches = useRouteContextMatches();

  // Normalizing on every render would produce a brand new object each time, hence a brand new
  // router each time, so the result is memoized on the parameters given by Storybook.
  const addonParameters = useMemo(() => castParametersV2(rawAddonParameters), [rawAddonParameters]);

  return (
    <StoryContext.Provider value={{ renderStory, storyContext, addonParameters }}>
      <DeepRouteMatchesContext.Provider value={deepRouteMatches}>
        <StoryRouter />
      </DeepRouteMatchesContext.Provider>
    </StoryContext.Provider>
  );
};
