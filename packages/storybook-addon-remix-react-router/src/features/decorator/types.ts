import type { HydrationState } from 'react-router';

import { createMemoryRouter } from 'react-router';

import React from 'react';
import { LazyRouteFunction, RouteObject } from 'react-router';
import { Overwrite, PromiseType } from 'utility-types';
import { Merge } from '../../utils/type-utils';

type FutureConfigRouter = Exclude<Parameters<typeof createMemoryRouter>[1], undefined>['future'];

export type RouterParameters = {
  hydrationData?: HydrationState;
  routing?: string | RouterRoute | [RouterRoute, ...RouterRoute[]];
  future?: Partial<NonNullable<FutureConfigRouter>>;
  fallback?: React.JSX.Element;
};

export type LocationParameters<PathParams extends Record<string, string | number> = Record<string, string | number>> = {
  // The params are stringified before they reach the callback : that is what ends up in the URL,
  // and `generatePath` does not accept numbers.
  path?: string | ((inferredPath: string, pathParams: { [Key in keyof PathParams]: string }) => string | undefined);
  pathParams?: PathParams;
  searchParams?: ConstructorParameters<typeof URLSearchParams>[0];
  hash?: string;
  state?: unknown;
};

export type NavigationHistoryEntry = LocationParameters & {
  isInitialLocation?: boolean;
};

export type RouterRoute = Overwrite<RouteObject, { children?: RouterRoute[] }> & StoryRouteIdentifier;

export type RouteDefinition = React.ReactElement | RouteDefinitionObject;
export type NonIndexRouteDefinition = React.ReactElement | NonIndexRouteDefinitionObject;

export type RouteDefinitionObject = Merge<Omit<RouteObject, 'children'> & StoryRouteIdentifier>;
export type NonIndexRouteDefinitionObject = RouteDefinitionObject & { index?: false };

export type StoryRouteIdentifier = { useStoryElement?: boolean };

type Params<Path extends string> = Record<string, never> extends RouteParamsFromPath<Path>
  ? { path?: Path }
  : { path: Path; params: RouteParamsFromPath<Path> };

type PushRouteParam<
  Segment extends string | undefined,
  RouteParams extends Record<string, unknown> | unknown
> = Segment extends `:${infer ParamName}` ? { [key in ParamName | keyof RouteParams]: string } : RouteParams;

export type RouteParamsFromPath<Path extends string | undefined> =
  Path extends `${infer CurrentSegment}/${infer RemainingPath}`
    ? PushRouteParam<CurrentSegment, RouteParamsFromPath<RemainingPath>>
    : PushRouteParam<Path, unknown>;

type LazyReturnType<T extends RouteDefinitionObject> = T extends {
  lazy?: infer Lazy extends LazyRouteFunction<RouteObject>;
}
  ? PromiseType<ReturnType<Lazy>>
  : never;

export type RoutingHelper = (...args: never[]) => [RouterRoute, ...RouterRoute[]];
