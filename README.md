# Storybook Addon Remix React Router

[![Storybook](https://raw.githubusercontent.com/storybookjs/brand/master/badge/badge-storybook.svg?sanitize=true)](https://storybook.js.org)
[![npm](https://img.shields.io/npm/v/storybook-addon-remix-react-router?color=blue)](https://www.npmjs.com/package/storybook-addon-remix-react-router)
[![Release](https://github.com/JesusTheHun/storybook-addon-remix-react-router/actions/workflows/release.yml/badge.svg)](https://github.com/JesusTheHun/storybook-addon-remix-react-router/actions/workflows/release.yml)
![npm](https://img.shields.io/npm/dm/storybook-addon-remix-react-router)

> Use Remix React Router in your stories.

Starting with `react-router@7`, the package `react-router-dom` is deprecated by Remix.  
If you still use this package, use the `v3` of this addon.  
If you have dropped it in favor of `react-router`, use the `v4` or `v5` depending on your Storybook version.  
Check the compatibility table at the bottom.

## Recent changes

✅ Support for Storybook 11 with `storybook-addon-remix-react-router@8`.  
✅ Support for React Router v8 with `storybook-addon-remix-react-router@7`.  
✅ Support for Storybook 10 with `storybook-addon-remix-react-router@6`.  
✅ Support for Storybook 9 with `storybook-addon-remix-react-router@5`.  
✅ Support for React Router v7 with `storybook-addon-remix-react-router@4`.  
✅ Support for Storybook 8 with `storybook-addon-remix-react-router@3`.  

## Getting Started

Install the package

```
npm i -D storybook-addon-remix-react-router
```

Add it to your storybook configuration:

```js
// .storybook/main.ts

export default {
  addons: ['storybook-addon-remix-react-router'],
} satisfies StorybookConfig;
```

If your stories use CSF 4 (previously called CSF Next), also register the addon in your preview.
It types the `reactRouter` parameter of your stories:

```ts
// .storybook/preview.ts
import { definePreview } from '@storybook/react-vite';
import addonReactRouter from 'storybook-addon-remix-react-router';

export default definePreview({
  addons: [addonReactRouter()],
});
```

The addon does not decorate any story by itself: add `withRouter` where you need a router, as shown below.

## Decorate all stories of a component

To add the router to all the stories of a component, simply add it to the `decorators` array.

Note that `parameters.reactRouter` is optional, by default the router will render the component at `/`.

```tsx
import { withRouter, reactRouterParameters } from 'storybook-addon-remix-react-router';

export default {
  title: 'User Profile',
  render: () => <UserProfile />,
  decorators: [withRouter],
  parameters: {
    reactRouter: reactRouterParameters({
      location: {
        pathParams: { userId: '42' },
      },
      routing: { path: '/users/:userId' },
    }),
  },
};
```

## Decorate a specific story

To change the config for a single story, you can do the following :

```tsx
import { withRouter, reactRouterParameters } from 'storybook-addon-remix-react-router';

export default {
  title: 'User Profile',
  render: () => <UserProfile />,
  decorators: [withRouter],
};

export const FromHomePage = {
  parameters: {
    reactRouter: reactRouterParameters({
      location: {
        pathParams: { userId: '42' },
        searchParams: { tab: 'activityLog' },
        state: { fromPage: 'homePage' },
      },
      routing: {
        path: '/users/:userId',
        handle: 'Profile',
      },
    }),
  },
};
```

## Decorate stories written in CSF 4

The decorator and the parameters are the same in CSF 4 :

```tsx
import preview from '../.storybook/preview';
import { withRouter, reactRouterParameters } from 'storybook-addon-remix-react-router';

const meta = preview.meta({
  component: UserProfile,
  decorators: [withRouter],
});

export const FromHomePage = meta.story({
  parameters: {
    reactRouter: reactRouterParameters({
      location: {
        pathParams: { userId: '42' },
      },
      routing: { path: '/users/:userId' },
    }),
  },
});
```

## Decorate all stories, globally

To wrap all your project's stories inside a router by adding the decorator in your `preview.js` file.

```ts
// .storybook/preview.js

export default {
  decorators: [withRouter],
  parameters: {
    reactRouter: reactRouterParameters({ ... }),
  }
} satisfies Preview;
```

## Location

To specify anything related to the browser location, use the `location` property.

```tsx
type LocationParameters = {
  path?: string | ((inferredPath: string, pathParams: Record<string, string>) => string | undefined);
  pathParams?: PathParams;
  searchParams?: ConstructorParameters<typeof URLSearchParams>[0];
  hash?: string;
  state?: unknown;
};
```

### Inferred path

If `location.path` is not provided, the browser pathname will be generated using the joined `path`s from the `routing` property and the `pathParams`.

### Path as a function

You can provide a function to `path`.  
It will receive the joined `path`s from the routing property and the `pathParams` as parameters.  
If the function returns a `string`, is will be used _as is_. It's up to you to call `generatePath` from `react-router` if you need to.  
If the function returns `undefined`, it will fallback to the default behavior, just like if you didn't provide any value for `location.path`.

## Routing

You can set `routing` to anything accepted by `createBrowserRouter`.  
To make your life easier, `storybook-addon-remix-react-router` comes with some routing helpers :

```tsx
export const MyStory = {
  parameters: {
    reactRouter: reactRouterParameters({
      routing: reactRouterOutlet(<MyOutlet />),
    }),
  },
};
```

### Routing Helpers

The following helpers are available out of the box :

```ts
reactRouterOutlet(); // Render a single outlet
reactRouterOutlets(); // Render multiple outlets
reactRouterNestedOutlets(); // Render multiple outlets nested one into another
reactRouterNestedAncestors(); // Render the story as an outlet of nested outlets
```

You can also create your own helper and use the exported type `RoutingHelper` to assist you :

```ts
import { RoutingHelper } from 'storybook-addon-remix-react-router';

const myCustomHelper: RoutingHelper = () => {
  // Routing creation logic
};
```

`RouterRoute` is basically the native `RouteObject` from `react-router`; augmented with `{ useStoryElement?: boolean }`.
If you want to accept a JSX and turn it into a `RouterRoute`, you can use the exported function `castRouterRoute`.

### Use the story as the route element

Just set `{ useStoryElement: true }` in the routing config object.

### Links to a page outside the story

The routing of a story usually declares the route of the story only.
When the story follows a link to another path, no route matches it and react-router renders its `404 Not Found` error.
To keep the story usable, give react-router something to render on that path.

Render the story whatever the path, with a catch-all route.
It suits a navigation menu, or any component whose links you do not need to follow :

```tsx
reactRouterParameters({
  routing: { path: '*', useStoryElement: true },
});
```

A catch-all route has no named path params. If your story reads them with `useParams`, keep its route,
and add a catch-all route next to it to render a placeholder :

```tsx
reactRouterParameters({
  // With more than one top-level route, the addon cannot infer where the story starts
  location: { path: '/users/:userId', pathParams: { userId: '42' } },
  routing: [
    { path: '/users/:userId', useStoryElement: true },
    { path: '*', element: <p>This page is not part of the story</p> },
  ],
});
```

You can also declare a route for each page the story links to.
[EXAMPLES.md](https://github.com/JesusTheHun/storybook-addon-remix-react-router/blob/main/EXAMPLES.md) has a complete story for each of these setups.

## Initial data load

If your routing uses a `loader` or a `lazy` route, react-router renders a fallback while the initial data load runs.  
By default the addon renders `Performing initial data load`. Use the `fallback` property to render your own :

```tsx
export const MyStory = {
  parameters: {
    reactRouter: reactRouterParameters({
      fallback: <MySpinner />,
      routing: { loader: fetchUser },
    }),
  },
};
```

The fallback is attached to the root route(s) as `hydrateFallbackElement`.  
A route that defines its own `HydrateFallback` or `hydrateFallbackElement` keeps it, and `fallback` is ignored for that route.

## Examples

[EXAMPLES.md](https://github.com/JesusTheHun/storybook-addon-remix-react-router/blob/main/EXAMPLES.md) gathers complete stories for common setups, contributed by users of the addon :
a navigation menu, a layout that renders an outlet, a component that links to another page, and a placeholder for the pages outside the story.

## Dedicated panel

Navigation events, loader and actions are logged, for you to better understand the lifecycle of your components.

![Addon Panel](https://user-images.githubusercontent.com/94478/224843029-b37ff60d-10f8-4198-bbc3-f26e2775437f.png)

When a newer version of the addon is out, the panel says so. The addon asks npm for it only when Storybook checks for its own updates :
`storybook dev --no-version-updates` turns off both checks, and a Storybook built with `storybook build` makes neither.

## Compatibility

This package aims to support `Storybook > 7` and `React >= 18`.  
Here is a compatibility table :

| Addon | React                 | Storybook | React Router              |
|-------|-----------------------|-----------|---------------------------|
| 8.x   | &gt;= 18.0.0          | 11.x      | 7.x \|\| 8.x <sup>1</sup> |
| 7.x   | &gt;= 18.0.0          | 10.x      | 7.x \|\| 8.x <sup>1</sup> |
| 6.x   | &gt;= 18.0.0          | 10.x      | 7.x                       |
| 5.x   | &gt;= 16.8.0          | 9.x       | 7.x                       |
| 4.x   | &gt;= 16.8.0          | 8.x       | 7.x                       |
| 3.x   | &gt;= 16.8.0          | 8.x       | 6.x <sup>2</sup>          |
| 2.x   | &gt;= 16.8.0 < 19.0.0 | 7.x       | 6.x                       |
| 1.x   | &gt;= 16.8.0 < 19.0.0 | 7.x       | 6.x                       |

<sup>1</sup> react-router v8 requires `React >= 19.2.7` itself. On react-router v7 the addon still supports `React >= 18`.

<sup>2</sup> You can actually use react-router v7 if you import from `react-router-dom` and not `react-router`.

If you have an issue with any version, open an issue.

## Contribution

Contributions are welcome.

Before writing any code, file an issue to showcase the bug or the use case for the feature you want to see in this addon.

## License

This package is released under the Apache 2.0 license.
