import { definePreview } from '@storybook/react-vite';
import addonReactRouter from 'storybook-addon-remix-react-router';

// This project uses a CSF 4 preview (previously called CSF Next), to cover the addon's `definePreview` integration.
// The CSF 3 stories still run against it.
export default definePreview({
  addons: [addonReactRouter()],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
