/** Read Git Workbench preferences. null means absent; undefined means storage is unavailable. */
export function readAppStorage(suffix: string): string | null | undefined {
  try {
    if (typeof localStorage === 'undefined') return undefined;
    return localStorage.getItem(`git-workbench:${suffix}`);
  } catch { /* Browser storage can be disabled. */ return undefined; }
}

export interface SavedRepositoryTabs {
  paths: string[];
  active: string | null;
}

const MAX_SAVED_REPOSITORY_TABS = 100;

export function readSavedRepositoryTabs(): SavedRepositoryTabs | null {
  const raw = readAppStorage('open-repositories:v1');
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const candidate = (value as { paths?: unknown }).paths;
    if (!Array.isArray(candidate)) return null;
    const paths = [...new Set(candidate.filter((path): path is string => typeof path === 'string' && path.trim().length > 0))]
      .slice(0, MAX_SAVED_REPOSITORY_TABS);
    const activePath = (value as { active?: unknown }).active;
    const active = typeof activePath === 'string' && paths.includes(activePath)
      ? activePath
      : paths.at(-1) ?? null;
    return { paths, active };
  } catch {
    return null;
  }
}

export function writeSavedRepositoryTabs(tabs: readonly { path: string }[], activePath: string | null): void {
  const paths = [...new Set(tabs.map(tab => tab.path).filter(path => typeof path === 'string' && path.trim().length > 0))]
    .slice(0, MAX_SAVED_REPOSITORY_TABS);
  const active = activePath && paths.includes(activePath) ? activePath : paths.at(-1) ?? null;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('git-workbench:open-repositories:v1', JSON.stringify({ paths, active }));
    }
  } catch { /* Saved tabs are a convenience; repository access still works without storage. */ }
}
