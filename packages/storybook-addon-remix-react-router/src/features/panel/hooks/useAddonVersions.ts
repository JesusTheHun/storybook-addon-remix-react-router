import { compareVersions } from 'compare-versions';
import { useEffect, useState } from 'react';

export function useAddonVersions() {
  const [currentVersion, setCurrentVersion] = useState<string>();
  const [latestVersion, setLatestVersion] = useState<string>();

  useEffect(() => {
    const abortController = new AbortController();
    fetch(`https://registry.npmjs.org/storybook-addon-remix-react-router/latest`, { signal: abortController.signal })
      .then((b) => b.json())
      .then((json) => setLatestVersion(json.version))
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      .catch(() => {});

    return () => abortController.abort();
  }, []);

  useEffect(() => {
    getAddonVersion().then((v) => setCurrentVersion(v));
  }, []);

  const newVersionAvailable =
    !latestVersion || !currentVersion ? undefined : compareVersions(latestVersion, currentVersion) === 1;

  return {
    currentAddonVersion: currentVersion,
    latestAddonVersion: latestVersion,
    addonUpdateAvailable: newVersionAvailable,
  };
}

async function getAddonVersion() {
  // The build keeps `package.json` external (see tsup.config.ts), so Storybook's manager bundler reads the version
  // of the installed package, and loads it by its extension. No import attributes: tsup's Rollup pass rewrites them
  // to `assert`, a keyword browsers no longer support, which made Storybook's manager build warn.
  const packageJson = await import('../../../../package.json');

  return packageJson.version;
}
