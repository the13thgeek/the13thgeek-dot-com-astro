import { getCollection, type CollectionEntry } from 'astro:content';

// CollectionEntry<'projects'> is a *generic*: one type that takes another type as a parameter.
// Here it means "an entry from the projects collection", with data shaped by the schema in content.config.ts.
export type Project = CollectionEntry<'projects'>;

// All projects, sorted by `order` (lower first).
export async function getAllProjects(): Promise<Project[]> {
  const projects = await getCollection('projects');
  return projects.sort((a, b) => a.data.order - b.data.order);
}

// A project gets its own page only when it's in progress and has a write-up (Markdown body).
// Archived projects link out to the real site instead, and an in-progress project with an empty
// body shows "Write-up coming soon" on its card.
export function hasPage(project: Project): boolean {
  return project.data.type === 'wip' && (project.body ?? '').trim().length > 0;
}

export async function getProjectsWithPages(): Promise<Project[]> {
  return (await getAllProjects()).filter(hasPage);
}

// The next project with a page, wrapping around to the first. Used for the "Next project" tile.
// Returns undefined when this is the only one (the `| undefined` in the return type says so).
export async function getNextProject(current: Project): Promise<Project | undefined> {
  const list = await getProjectsWithPages();
  if (list.length < 2) return undefined;
  const i = list.findIndex((p) => p.id === current.id);
  return list[(i + 1) % list.length];
}

// Projects picked for Home (the ones with a `home` block), in order.
export async function getHomeProjects(): Promise<Project[]> {
  return (await getAllProjects()).filter((p) => p.data.home);
}

export const projectHref = (p: Project) => `/projects/${p.id}/`;
