import React from 'react';
import { createRoot, Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import packageJson from '../../../../package.json';

const storybook = vi.hoisted(() => ({
  latestVersion: undefined as { version: string } | undefined,
}));

vi.mock('storybook/manager-api', () => ({
  useStorybookApi: () => ({ getLatestVersion: () => storybook.latestVersion }),
}));

const NPM_LATEST_URL = 'https://registry.npmjs.org/storybook-addon-remix-react-router/latest';

describe('useAddonVersions', () => {
  let root: Root;
  let container: HTMLElement;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    // The request is shared through module state: each test starts from a freshly loaded page.
    vi.resetModules();

    fetchMock = vi.fn(async () => new Response(JSON.stringify({ version: '999.0.0' })));
    vi.stubGlobal('fetch', fetchMock);

    container = document.createElement('div');
    root = createRoot(container);
  });

  afterEach(() => {
    root.unmount();
  });

  // Renders the two consumers of the manager: the panel and its title.
  async function renderPanelAndTitle() {
    const { useAddonVersions } = await import('./useAddonVersions');

    function Consumer({ name }: { name: string }) {
      const { currentAddonVersion, addonUpdateAvailable } = useAddonVersions();
      return (
        <p data-name={name}>
          {currentAddonVersion}|{String(addonUpdateAvailable)}
        </p>
      );
    }

    root.render(
      <>
        <Consumer name="panel" />
        <Consumer name="title" />
      </>
    );

    return {
      read: (name: string) => container.querySelector(`[data-name="${name}"]`)?.textContent,
    };
  }

  it('does not call npm when Storybook skipped its own update check', async () => {
    storybook.latestVersion = undefined;

    const { read } = await renderPanelAndTitle();

    // Once the installed version is known, the hook has run all its effects.
    await vi.waitFor(() => expect(read('panel')).toBe(`${packageJson.version}|undefined`));
    expect(read('title')).toBe(`${packageJson.version}|undefined`);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('calls npm once for the panel and its title when Storybook checked for updates', async () => {
    storybook.latestVersion = { version: '11.0.1' };

    const { read } = await renderPanelAndTitle();

    await vi.waitFor(() => expect(read('panel')).toBe(`${packageJson.version}|true`));
    expect(read('title')).toBe(`${packageJson.version}|true`);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(NPM_LATEST_URL);
  });

  it('does not call npm again when the panel is opened again', async () => {
    storybook.latestVersion = { version: '11.0.1' };

    const { read } = await renderPanelAndTitle();
    await vi.waitFor(() => expect(read('panel')).toBe(`${packageJson.version}|true`));

    root.render(<></>);
    await vi.waitFor(() => expect(read('panel')).toBeUndefined());
    await renderPanelAndTitle();

    await vi.waitFor(() => expect(read('panel')).toBe(`${packageJson.version}|true`));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
