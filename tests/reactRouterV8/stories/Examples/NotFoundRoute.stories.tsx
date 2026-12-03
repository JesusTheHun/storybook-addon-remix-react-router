import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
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

const meta: Meta<typeof UserCard> = {
  title: 'Examples/NotFoundRoute',
  component: UserCard,
  parameters: {
    reactRouter: withNotFoundRoute({
      routing: { path: '/users/:userId' },
      location: { pathParams: { userId: '42' } },
    }),
  },
  decorators: [withRouter],
};
export default meta;

type Story = StoryObj<typeof UserCard>;

export const NotFoundRoute: Story = {};
