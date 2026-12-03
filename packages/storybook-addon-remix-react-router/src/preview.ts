import type { ProjectAnnotations, Renderer } from 'storybook/internal/types';

/**
 * The annotations Storybook adds to every story of a project that registers the addon.
 *
 * There are none: not every story needs a router, so `withRouter` stays opt-in, on the stories,
 * the components or the whole project that need it.
 */
const preview: ProjectAnnotations<Renderer> = {};

export default preview;
