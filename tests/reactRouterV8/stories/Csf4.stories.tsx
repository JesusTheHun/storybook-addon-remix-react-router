import React from 'react';
import { Form, Link, Outlet, useActionData, useLoaderData, useLocation, useParams } from 'react-router';
import { reactRouterOutlet, reactRouterParameters, withRouter } from 'storybook-addon-remix-react-router';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'v2/Csf4',
  decorators: [withRouter],
});

export const PathParams = meta.story({
  render: () => {
    const { userId } = useParams();
    const location = useLocation();

    return (
      <div>
        <h1>User {userId}</h1>
        <p>{location.pathname}</p>
      </div>
    );
  },
  parameters: {
    reactRouter: reactRouterParameters({
      location: { pathParams: { userId: '42' } },
      routing: { path: '/users/:userId' },
    }),
  },
});

// No `reactRouterParameters` helper: the addon types the parameter itself.
export const NavigateToOutlet = meta.story({
  render: () => (
    <div>
      <Link to="profile">Profile</Link>
      <Outlet />
    </div>
  ),
  parameters: {
    reactRouter: {
      routing: reactRouterOutlet({ path: '/users' }, { path: 'profile', element: <h2>Profile page</h2> }),
      location: { path: '/users' },
    },
  },
});

export const LoaderAndAction = meta.story({
  render: () => {
    const { name } = useLoaderData() as { name: string };
    const renamed = useActionData() as { name: string } | undefined;

    return (
      <div>
        <h1>Hello {renamed?.name ?? name}</h1>
        <Form method="post">
          <button type="submit">Rename</button>
        </Form>
      </div>
    );
  },
  parameters: {
    reactRouter: reactRouterParameters({
      routing: {
        loader: async () => ({ name: 'Ada' }),
        action: async () => ({ name: 'Grace' }),
      },
    }),
  },
});
