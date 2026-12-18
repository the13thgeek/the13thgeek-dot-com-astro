// Turns a `replay:` link that sits alone on its own line into a box that looks like Twitch chat:
//
//   [Chat replay: a steal-back in the final minute](replay:heist-steal-back)
//
// The conversation comes from src/data/chat-replays/<id>.json:
//
//   {
//     "title": "Shown under the box",
//     "date": "Jul 21, 2026",
//     "note": "Real chat, sped up. Viewer names are made up.",
//     "users": { "somebody": { "color": "#2ec4c9" }, "the13throBOT": { "color": "#ff7eb6", "bot": true } },
//     "lines": [ [0, "somebody", "!steal someone"], [1, "the13throBOT", "..."] ]   // [seconds in, user, message]
//   }
//
// Lines that start with "!" (chat commands) and lines from a "bot" user are set in monospace, so the
// "game" reads like a text adventure while normal chatter stays in the site font.
//
// The whole transcript is written into the page as a plain list, so it reads fine without JavaScript,
// in RSS readers and to screen readers. src/scripts/chat-replay.ts plays it back line by line when it
// scrolls into view (and skips that for people who turn off motion).
//
// A typo in the id stops the build with a message, instead of quietly showing nothing.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ElementContent } from 'hast';
import { defineHastPlugin } from 'satteri';
import { h, text, onlyChild, textOf } from './hast';

interface ChatUser { color?: string; bot?: boolean }
interface ChatReplay {
  title: string;
  date?: string;
  note?: string;
  users: Record<string, ChatUser>;
  lines: [number, string, string][];
}

const DIR = join(process.cwd(), 'src/data/chat-replays');

function load(id: string): ChatReplay {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`Chat replay id "${id}" can only use a-z, 0-9 and -`);
  try {
    return JSON.parse(readFileSync(join(DIR, `${id}.json`), 'utf8'));
  } catch (err) {
    throw new Error(`Chat replay "${id}": couldn't read src/data/chat-replays/${id}.json (${(err as Error).message})`);
  }
}

/** Message text with @mentions in bold, like Twitch does. */
function withMentions(message: string): ElementContent[] {
  return message.split(/(@\w+)/).filter(Boolean).map((part) =>
    part.startsWith('@') ? h('b', { className: ['chat__at'] }, [text(part)]) : text(part));
}

export default defineHastPlugin({
  name: 'chat-replays',
  element: {
    filter: ['p'],
    visit(node, ctx) {
      const link = onlyChild(node, 'a');
      const href = String(link?.properties.href ?? '');
      if (!link || !href.startsWith('replay:')) return;

      const id = href.slice('replay:'.length);
      const replay = load(id);
      const label = textOf(link).trim() || replay.title;

      const items = replay.lines.map(([t, user, message]) => {
        const who = replay.users[user] ?? {};
        const kind = who.bot ? 'bot' : message.startsWith('!') ? 'cmd' : 'say';
        return h('li', { className: ['chat__line', `chat__line--${kind}`], dataT: String(t) }, [
          h('span', { className: ['chat__user'], style: who.color ? `color:${who.color}` : undefined }, [text(user)]),
          text(': '),
          h('span', { className: ['chat__msg'] }, withMentions(message)),
        ]);
      });

      const meta = [replay.date, replay.note].filter(Boolean).join(' · ');
      ctx.replaceNode(node, h('figure', { className: ['chat'], dataReplay: id }, [
        h('div', { className: ['chat__box'] }, [
          h('div', { className: ['chat__head'] }, [h('span', {}, [text('Stream chat')])]),
          h('ol', { className: ['chat__log'], ariaLabel: `Chat transcript: ${label}`, tabIndex: 0 }, items),
        ]),
        h('figcaption', {}, [
          h('strong', {}, [text(label)]),
          ...(meta ? [h('br'), h('small', {}, [text(meta)])] : []),
        ]),
      ]));
    },
  },
});
