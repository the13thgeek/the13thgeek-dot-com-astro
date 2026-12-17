// Profile page content that's really data (lists), kept out of the markup so it's easy to edit.

// One entry in a history list. `years` is shown in the Doto dot font.
export interface HistoryItem {
  org: string;
  role: string;
  place: string;
  years: string;
  note?: string; // optional, e.g. what the company is called now
}

export const workTech: HistoryItem[] = [
  { org: 'YuJa Canada', role: 'Web Developer & Designer, UI & Modernization Lead (sole web developer)', place: 'Toronto, ON', years: '2025-NOW' },
  { org: 'Online Business Systems', note: 'Now part of CGI', role: 'Jr. Software Developer, Digital Transformation & AMS', place: 'Toronto, ON', years: '2021-2024' },
  { org: 'Artis REIT', note: 'Now RFA Financial', role: 'Full-Stack Web Developer, Marketing & Creative', place: 'Winnipeg, MB', years: '2014-2021' },
  { org: 'Web Wizards, Inc', role: 'Web Developer', place: 'Winnipeg, MB', years: '2011-2013' },
  { org: 'Tsukiden Global Solutions, Inc', role: 'Design Engineer II', place: 'Manila, PH', years: '2008-2011' },
];

export const workNonTech: HistoryItem[] = [
  { org: 'Downtown Community Safety Partnership', role: 'CONNECT Team Member', place: 'Winnipeg, MB', years: '2020-2022' },
  { org: 'Downtown Winnipeg BIZ', role: 'Downtown Watch Ambassador', place: 'Winnipeg, MB', years: '2017-2020' },
];

export const volunteer: HistoryItem[] = [
  { org: 'The Momentum Centre', role: 'Board Member', place: 'Winnipeg, MB', years: '2018-2022' },
  { org: 'Downtown Winnipeg BIZ', role: 'Downtown Watch Volunteer', place: 'Winnipeg, MB', years: '2014-2017' },
  { org: 'Bike Week Winnipeg', role: 'Pit Stop Personnel', place: 'Winnipeg, MB', years: '2014-2017' },
];

export const education: HistoryItem[] = [
  { org: 'Polytechnic University of the Philippines', role: 'BSc, Information Technology', place: 'Manila, PH', years: '2008' },
];

// Record<string, string[]>: an object whose keys are strings and whose values are lists of strings
export const techSkills: Record<string, string[]> = {
  'Frontend': ['React', 'Astro', 'TypeScript', 'JavaScript ES6+', 'Vite', 'SASS/SCSS', 'Figma/Adobe XD to production'],
  'Backend & APIs': ['Node.js', 'Express', 'REST APIs', 'WebSocket (real-time)', 'MySQL/MariaDB', 'PHP', 'Twitch API & OAuth', 'Sanity & WordPress (CMS)'],
  'DevOps & workflows': ['Git', 'GitHub Actions', 'CI/CD', 'AI-assisted development (Claude, GitHub Copilot)', 'Fly.io', 'AWS', 'Agile/Scrum'],
  'Accessibility & UX': ['WCAG 2.1/2.2 AA auditing & remediation', 'Screen-reader testing', 'Information architecture', 'Legacy UX modernization'],
  'Game & community systems': ['Gamification (EXP, gacha, achievements)', 'Live-event design & balancing', 'Chatbot automation (Firebot)'],
};

export const peopleSkills = [
  'Cross-team coordination', 'Stakeholder communication', 'Intake & prioritization', 'Sprint planning & triage',
  'Proposal writing & content governance', 'Dependency mapping', 'Process improvement', 'End-to-end ownership',
  'Technical mentorship', 'Community building', 'Event design & hosting', 'Data-driven iteration',
  'Empathy', 'Customer service',
];

export const akaTags = ['web dev', 'streamer', 'part-time game master', 'storyteller', 'movie & sitcom buff', 'plot-twist chaser', 'avgeek', 'traveller', 'cosplayer'];
