import { makeDecorator } from 'storybook/preview-api';
import React from 'react';
import { PARAM_KEY } from '../../constants';
import { ReactRouterDecorator, ReactRouterDecoratorProps } from './components/ReactRouterDecorator';

export const withRouter: () => any = makeDecorator({
  name: 'withRouter',
  parameterName: PARAM_KEY,
  wrapper: (getStory, context, { parameters }) => {
    // The parameters are handed over untouched : normalizing them here would produce a brand new
    // object on every render, hence a brand new router on every render.
    return (
      <ReactRouterDecorator
        renderStory={getStory as unknown as ReactRouterDecoratorProps['renderStory']}
        storyContext={context as ReactRouterDecoratorProps['storyContext']}
        rawAddonParameters={parameters as ReactRouterDecoratorProps['rawAddonParameters']}
      />
    );
  },
});
