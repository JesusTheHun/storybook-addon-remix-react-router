import { definePreviewAddon } from 'storybook/internal/csf';
import addonAnnotations from './preview';
import { withRouter } from './features/decorator/withRouter';
import { reactRouterParameters } from './features/decorator/utils/routesHelpers/reactRouterParameters';
import { reactRouterOutlet } from './features/decorator/utils/routesHelpers/reactRouterOutlet';
import { reactRouterOutlets } from './features/decorator/utils/routesHelpers/reactRouterOutlets';
import { reactRouterNestedOutlets } from './features/decorator/utils/routesHelpers/reactRouterNestedOutlets';
import { reactRouterNestedAncestors } from './features/decorator/utils/routesHelpers/reactRouterNestedAncestors';
import { castRouterRoute } from './features/decorator/utils/castRouterRoute';

import type { ReactRouterAddonStoryParameters } from './features/decorator/components/ReactRouterDecorator';
import type {
  RouteDefinition,
  NonIndexRouteDefinition,
  NonIndexRouteDefinitionObject,
  RouteDefinitionObject,
  RouterRoute,
  RoutingHelper,
} from './features/decorator/types';

export {
  withRouter,
  reactRouterParameters,
  reactRouterOutlet,
  reactRouterOutlets,
  reactRouterNestedOutlets,
  reactRouterNestedAncestors,
  castRouterRoute,
};

export type {
  RouterRoute,
  ReactRouterAddonStoryParameters,
  RouteDefinition,
  NonIndexRouteDefinition,
  NonIndexRouteDefinitionObject,
  RouteDefinitionObject,
  RoutingHelper,
};

/** The types the addon adds to the stories of a project that registers it with `definePreview`. */
export type ReactRouterAddonTypes = {
  parameters: {
    reactRouter?: ReactRouterAddonStoryParameters;
  };
};

/**
 * Registers the addon in a CSF 4 preview (previously called CSF Next), which types the `reactRouter` parameter of every story:
 *
 * ```ts
 * // .storybook/preview.ts
 * import { definePreview } from '@storybook/react-vite';
 * import addonReactRouter from 'storybook-addon-remix-react-router';
 *
 * export default definePreview({ addons: [addonReactRouter()] });
 * ```
 */
export default () => definePreviewAddon<ReactRouterAddonTypes>(addonAnnotations);
