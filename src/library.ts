import { getCollection } from 'astro:content';

export const base = import.meta.env.BASE_URL;
// A manually curated research question, independent of commit activity.
export const currently = 'How much can a detector’s predictions change when you rebuild the same model?';

export const projects = [
  ['Skills', 'Planning and code review with agents', 'skills'],
  ['Feishu Shadow Agent', 'Draft replies to Feishu messages', 'feishu-shadow-agent'],
  ['OVD-Bench', 'Speed and consistency in object detection', 'OVD-Bench'],
  ['DialogLingo', 'Turn everyday conversations into language exercises.', 'DialogLingo'],
  ['DocMate', 'Check project documentation against the code it describes.', 'DocMate'],
  ['AgentRepoRouter', 'Point a coding agent at the right repository for a task.', 'AgentRepoRouter'],
];

export async function writing() {
  return (await getCollection('posts')).sort((a, b) =>
    b.data.date.valueOf() - a.data.date.valueOf() || b.data.order - a.data.order);
}

export function month(date: Date) {
  return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function seriesName(post: Awaited<ReturnType<typeof writing>>[number]) {
  return post.data.part ? post.data.series || 'AI 与软件工程' : '';
}

export const related = new Map([
  ['grilling', 'skills'],
  ['worktree-triage', 'skills'],
  ['feishu-shadow-agent', 'feishu-shadow-agent'],
]);
