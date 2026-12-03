import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { Link } from 'react-router';
import { reactRouterParameters, withRouter } from 'storybook-addon-remix-react-router';

const ComponentWithLinkFn = () => (
  <main>
    This <Link to={'../some-page'}>link</Link> takes you away from the component
  </main>
);

const meta: Meta<typeof ComponentWithLinkFn> = {
  title: 'Examples/ComponentWithLink',
  component: ComponentWithLinkFn,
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
          element: (
            <div>
              <p>This is not the component being storied</p>
              <ul>
                <li>
                  <Link to={'../component'}>go back</Link>
                </li>
              </ul>
            </div>
          ),
        },
      ],
    }),
  },
  decorators: [withRouter],
};
export default meta;

type Story = StoryObj<typeof ComponentWithLinkFn>;

export const ComponentWithLink: Story = {};
