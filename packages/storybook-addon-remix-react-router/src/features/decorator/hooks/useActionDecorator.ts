import { addons } from 'storybook/preview-api';
import { useCallback } from 'react';
import { ActionFunction, ActionFunctionArgs } from 'react-router';
import { EVENTS } from '../../../constants';
import { useDataEventBuilder } from './useDataEventBuilder';

export function useActionDecorator() {
  const createEventData = useDataEventBuilder();

  return useCallback(
    (action: ActionFunction) =>
      async function (actionArgs: ActionFunctionArgs) {
        if (action === undefined) return;

        // Read on every call: with no channel installed, Storybook returns a new mock channel each time,
        // which would make this callback, then the router built from it, change on every render.
        const channel = addons.getChannel();

        channel.emit(EVENTS.ACTION_INVOKED, await createEventData(EVENTS.ACTION_INVOKED, actionArgs));
        const actionResult = await action(actionArgs);
        channel.emit(EVENTS.ACTION_SETTLED, await createEventData(EVENTS.ACTION_SETTLED, actionResult));

        return actionResult;
      },
    [createEventData]
  );
}
