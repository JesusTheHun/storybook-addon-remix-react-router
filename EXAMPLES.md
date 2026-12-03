# Examples

Complete stories for common setups, copy them freely.

They come from [#51](https://github.com/JesusTheHun/storybook-addon-remix-react-router/issues/51), where users of the addon shared how they write the stories of components with links.
Thank you to everyone who took part, and to [@dev-yakuza](https://github.com/dev-yakuza) for reporting the issue that started it.

- [A navigation menu](#a-navigation-menu)
- [A layout that renders an outlet](#a-layout-that-renders-an-outlet)
- [A component that links to another page](#a-component-that-links-to-another-page)
- [A placeholder for the pages outside the story](#a-placeholder-for-the-pages-outside-the-story)

## A navigation menu

By [@EPurwanto](https://github.com/EPurwanto), from [#66](https://github.com/JesusTheHun/storybook-addon-remix-react-router/pull/66).

A menu of `NavLink`s, shown on every page of the app.
The catch-all route renders the story whatever the path, so each link can be followed and gets highlighted.

```tsx
import { NavLink } from 'react-router';
import { reactRouterParameters, withRouter } from 'storybook-addon-remix-react-router';

const NavMenu = () => (
  <nav className={'nav-menu'}>
    <NavLink to={'/'}>Home</NavLink>
    <NavLink to={'/parent'}>Parent, active on its children too</NavLink>
    <NavLink to={'/parent/child1'} className={'sub-menu'}>
      Child 1
    </NavLink>
    <NavLink to={'/end-parent'} end>
      Parent with end, active on its own path only
    </NavLink>
    <NavLink to={'/end-parent/child'} className={'sub-menu'}>
      Child
    </NavLink>
  </nav>
);

export default {
  component: NavMenu,
  decorators: [withRouter],
  parameters: {
    reactRouter: reactRouterParameters({
      routing: {
        useStoryElement: true,
        path: '*', // Regardless of the current path, render the story
      },
    }),
  },
};

export const Default = {};

export const Child = {
  parameters: {
    reactRouter: reactRouterParameters({
      location: {
        path: '/parent/child1',
      },
    }),
  },
};
```

Storybook merges the parameters of a story into the ones of its `meta` : `Child` keeps the catch-all route, and starts on another path.

Full story : [NavMenu.stories.tsx](tests/reactRouterV8/stories/Examples/NavMenu.stories.tsx)

## A layout that renders an outlet

By [@EPurwanto](https://github.com/EPurwanto), from [#66](https://github.com/JesusTheHun/storybook-addon-remix-react-router/pull/66).

A layout that renders the current page in an `<Outlet />`.
The story is the root route, and its child routes are the pages the outlet can render : the links between them navigate inside the story.

```tsx
import { Link, Outlet, useLocation } from 'react-router';
import { reactRouterParameters, withRouter } from 'storybook-addon-remix-react-router';

const FrameWithOutlet = () => {
  const { pathname } = useLocation();

  return (
    <main>
      <p>The current path is: {pathname}</p>
      <Outlet />
    </main>
  );
};

export default {
  component: FrameWithOutlet,
  decorators: [withRouter],
  parameters: {
    reactRouter: reactRouterParameters({
      routing: {
        // Render the story as the root element, with a couple of example children
        path: '/',
        useStoryElement: true,
        children: [
          { index: true, element: <Link to={'first'}>First Child</Link> },
          { path: 'first', element: <Link to={'..'}>go back</Link> },
        ],
      },
    }),
  },
};

export const Default = {};

export const StartsOnChild = {
  parameters: {
    reactRouter: reactRouterParameters({
      location: {
        path: '/first',
      },
    }),
  },
};
```

The [`reactRouterOutlets`](README.md#routing-helpers) helper builds the same routing from the list of child routes.

Full story : [FrameWithOutlet.stories.tsx](tests/reactRouterV8/stories/Examples/FrameWithOutlet.stories.tsx)

## A component that links to another page

By [@EPurwanto](https://github.com/EPurwanto), from [#66](https://github.com/JesusTheHun/storybook-addon-remix-react-router/pull/66).

The routing declares the page the link leads to, next to the route of the story.
Following the link renders that page, and the page links back to the story.

```tsx
import { Link } from 'react-router';
import { reactRouterParameters, withRouter } from 'storybook-addon-remix-react-router';

const ComponentWithLink = () => (
  <main>
    This <Link to={'../some-page'}>link</Link> takes you away from the component
  </main>
);

export default {
  component: ComponentWithLink,
  decorators: [withRouter],
  parameters: {
    reactRouter: reactRouterParameters({
      // With more than one top-level route, the addon cannot infer where the story starts
      location: { path: '/component' },
      routing: [
        {
          // The component links to some peer outside its subtree
          path: 'component',
          useStoryElement: true,
        },
        {
          path: 'some-page',
          element: <Link to={'../component'}>go back</Link>,
        },
      ],
    }),
  },
};
```

Full story : [ComponentWithLink.stories.tsx](tests/reactRouterV8/stories/Examples/ComponentWithLink.stories.tsx)

## A placeholder for the pages outside the story

Adapted from [the `withDefaultRouting` helper](https://github.com/JesusTheHun/storybook-addon-remix-react-router/issues/51#issuecomment-1881593298) by [@eloiqs](https://github.com/eloiqs).
The placeholder goes back to the previous location, [as suggested](https://github.com/JesusTheHun/storybook-addon-remix-react-router/issues/51#issuecomment-3074947071) by [@jericirenej](https://github.com/jericirenej).

The story keeps its own route, so it can read its path params, and a catch-all route next to it renders a placeholder on any other path.
The placeholder goes back to the story.

The helper, in a module of your own to use it in all your stories :

```tsx
// withNotFoundRoute.tsx
import { useNavigate } from 'react-router';
import {
  reactRouterParameters,
  type ReactRouterAddonStoryParameters,
  type RouterRoute,
} from 'storybook-addon-remix-react-router';

// Rendered on every path that is not the story's own route.
const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div>
      <p>This page is not part of the story</p>
      <button onClick={() => navigate(-1)}>Go back</button>
    </div>
  );
};

export const withNotFoundRoute = (params: {
  routing: RouterRoute & { path: string };
  location?: ReactRouterAddonStoryParameters['location'];
}) => {
  return reactRouterParameters({
    location: {
      // With more than one top-level route, the addon cannot infer where the story starts : start on the story's route.
      path: params.routing.path,
      ...params.location,
    },
    routing: [
      {
        ...params.routing,
        useStoryElement: true,
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  });
};
```

A story that uses it :

```tsx
import { Link, useParams } from 'react-router';
import { withRouter } from 'storybook-addon-remix-react-router';
import { withNotFoundRoute } from './withNotFoundRoute';

const UserCard = () => {
  const { userId } = useParams();

  return (
    <section>
      <h1>User {userId}</h1>
      <Link to={'/settings'}>Settings</Link>
    </section>
  );
};

export default {
  component: UserCard,
  decorators: [withRouter],
  parameters: {
    reactRouter: withNotFoundRoute({
      routing: { path: '/users/:userId' },
      location: { pathParams: { userId: '42' } },
    }),
  },
};
```

A `location.path` of your own takes precedence over the path of the route.

Helper : [withNotFoundRoute.tsx](tests/reactRouterV8/stories/Examples/withNotFoundRoute.tsx), full story : [NotFoundRoute.stories.tsx](tests/reactRouterV8/stories/Examples/NotFoundRoute.stories.tsx)
