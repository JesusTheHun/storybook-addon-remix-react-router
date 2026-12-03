import React from 'react';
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
