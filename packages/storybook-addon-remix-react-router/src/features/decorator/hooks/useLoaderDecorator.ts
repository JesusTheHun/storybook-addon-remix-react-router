import { addons } from 'storybook/preview-api';
import { useCallback } from 'react';
import { LoaderFunction, LoaderFunctionArgs } from 'react-router';
import { EVENTS } from '../../../constants';
import { useDataEventBuilder } from './useDataEventBuilder';

export function useLoaderDecorator() {
  const createEventData = useDataEventBuilder();

  return useCallback(
    (loader: LoaderFunction) =>
      async function (loaderArgs: LoaderFunctionArgs) {
        if (loader === undefined) return;

        // Read on every call: with no channel installed, Storybook returns a new mock channel each time,
        // which would make this callback, then the router built from it, change on every render.
        const channel = addons.getChannel();

        channel.emit(EVENTS.LOADER_INVOKED, await createEventData(EVENTS.LOADER_INVOKED, loaderArgs));
        const loaderResult = await loader(loaderArgs);
        channel.emit(EVENTS.LOADER_SETTLED, await createEventData(EVENTS.LOADER_SETTLED, loaderResult));

        return loaderResult;
      },
    [createEventData]
  );
}
