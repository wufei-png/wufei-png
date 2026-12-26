import { getCollection } from 'astro:content';

export const base = import.meta.env.BASE_URL;
export const projects = [
  ['Skills', 'Small workflows for planning and reviewing code with agents.', 'skills'],
  ['Feishu Shadow Agent', 'A local assistant that drafts replies to messages in Feishu.', 'feishu-shadow-agent'],
  ['OVD-Bench', 'How fast and how consistent are open-vocabulary detectors?', 'OVD-Bench'],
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
