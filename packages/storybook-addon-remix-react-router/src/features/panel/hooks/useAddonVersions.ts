import { compareVersions } from 'compare-versions';
import { useEffect, useState } from 'react';
import { useStorybookApi } from 'storybook/manager-api';

let latestVersionRequest: Promise<string | undefined> | undefined;

export function useAddonVersions() {
  const api = useStorybookApi();
  const [currentVersion, setCurrentVersion] = useState<string>();
  const [latestVersion, setLatestVersion] = useState<string>();

  // Storybook knows its own latest version only when it ran its update check, which `storybook dev
  // --no-version-updates`, `storybook build` and CI skip. The addon checks npm in the same cases only.
  const versionUpdates = Boolean(api.getLatestVersion()?.version);

  useEffect(() => {
    if (!versionUpdates) return;

    let unmounted = false;
    getLatestAddonVersion().then((v) => !unmounted && setLatestVersion(v));

    return () => {
      unmounted = true;
    };
  }, [versionUpdates]);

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

// The panel and its title both use the hook, and the panel mounts again each time it is opened: they share one
// request per page. It is never aborted, since another component may still be waiting for it.
function getLatestAddonVersion() {
  latestVersionRequest ??= fetch(`https://registry.npmjs.org/storybook-addon-remix-react-router/latest`)
    .then((b) => b.json())
    .then((json): string | undefined => json.version)
    .catch(() => undefined);

  return latestVersionRequest;
}

async function getAddonVersion() {
  // The build keeps `package.json` external (see tsup.config.ts), so Storybook's manager bundler reads the version
  // of the installed package, and loads it by its extension. No import attributes: tsup's Rollup pass rewrites them
  // to `assert`, a keyword browsers no longer support, which made Storybook's manager build warn.
  const packageJson = await import('../../../../package.json');

  return packageJson.version;
}
