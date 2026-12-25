import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const fieldNotesCollection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/field-notes' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    excerpt: z.string().optional(), // Auto-generated excerpt from content
    pubDate: z.date(),
    updatedDate: z.date().optional(),
    author: z.string().default('Your Name'), // Change this to your name
    categories: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    featuredImage: z.string().default('/assets/field-notes/default.webp'),
    featuredImageAlt: z.string().optional(),
    draft: z.boolean().default(false),
    readingTime: z.number().optional(),
    // For tracking the original WordPress data
    wpId: z.number().optional(),
    wpSlug: z.string().optional(),
  }),
});

// Projects: one Markdown file per project in src/content/projects.
// Frontmatter holds the facts and structured bits; the Markdown body is the write-up ("The story").
// A project gets its own page only when it is in progress AND its body has text (see lib/projects.ts),
// so the Projects page never links to an empty page.

// Small reusable shapes. z.object() describes an object; z.infer turns it into a TypeScript type later.
const labelValue = z.object({ label: z.string(), value: z.string() });

// One tile in the case study's "At a glance" bento. Only title and body are required;
// the optional extras switch on a special look (big number, screenshot, player card, EXP bar, faction scores).
const glanceTile = z.object({
  title: z.string(),
  body: z.string(),
  variant: z.enum(['white', 'light', 'chrome', 'deep', 'accent', 'violet']).default('white'),
  span: z.number().int().min(3).max(12).default(3),   // columns out of 12
  rows: z.number().int().min(1).max(8).default(4),    // 88px rows
  tabletSpan: z.union([z.literal(6), z.literal(12)]).optional(), // width under 992px; leave out to use the default
  kicker: z.string().optional(),                       // small uppercase label
  big: z.string().optional(),                          // big number, e.g. "3,653"
  icon: z.string().optional(),                         // sprite id from public/assets/global/icons.svg
  live: z.string().optional(),                         // pulsing red dot label, e.g. "Live on stream"
  exp: z.number().min(0).max(100).optional(),          // example EXP bar, percent full
  image: z.object({
    src: z.string(),
    alt: z.string(),
    style: z.enum(['figure', 'card', 'bleed-right']).default('figure'),
    height: z.number().optional(),
    rotate: z.number().min(-8).max(8).optional()
  }).optional(),
  scores: z.array(z.object({ name: z.string(), score: z.number(), color: z.string(), image: z.string() })).optional(),
});

const projectsCollection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),                                 // 1-2 sentences for cards and the page intro
    type: z.enum(['wip', 'archived']),                   // In progress or Archive group
    layout: z.enum(['standard', 'caseStudy']).default('standard'),
    order: z.number().default(99),                       // lower comes first
    image: z.string().optional(),                        // card/hero image, e.g. /assets/projects/x.webp
    confidential: z.boolean().default(false),            // NDA work: no image, no link, shown as a "No signal" card
    imageAlt: z.string().default(''),
    url: z.string().url().optional(),                    // live site
    repo: z.string().url().optional(),                   // public source code
    tech: z.array(z.string()),
    kind: z.string().optional(),                         // what it is, for archive tags: "Corporate site", "Interactive kiosk"
    stage: z.string().optional(),                        // short status for the card tag, e.g. "Live" or "In beta"
    notes: z.string().optional(),                        // e.g. "Links to an archived copy"
    years: z.string().optional(),                        // e.g. "2018–2021", shown on archive cards
    versions: z.array(z.object({ codename: z.string().optional(), years: z.string(), image: z.string(), note: z.string().optional() })).optional(), // for projects with multiple versions

    // Show on Home. Leave out to keep a project off Home. The first one (by order) becomes the big card.
    home: z.object({ blurb: z.string(), tag: z.string().optional() }).optional(),

    // Standard project page (LayoutProject)
    highlights: z.array(labelValue).max(2).optional(),   // the ticket under the hero
    features: z.array(z.object({ title: z.string(), body: z.string() })).optional(),
    role: z.string().optional(),
    status: z.string().optional(),

    // Case study page (LayoutCaseStudy). Required when layout is caseStudy.
    caseStudy: z.object({
      badge: z.string(),                                 // e.g. "Case study · Live"
      tagline: z.string(),                               // the one-line positioning
      ticket: z.array(labelValue).length(4),             // role, timeline, release, runs on
      glance: z.array(glanceTile),
      architecture: z.object({
        intro: z.string(),
        lanes: z.array(z.object({
          label: z.string(),
          ordered: z.boolean().default(true),            // false = a plain list without arrows
          steps: z.array(z.object({ name: z.string(), note: z.string(), hub: z.boolean().default(false) })),
        })),
      }),
      inspiredBy: z.array(z.object({ name: z.string(), note: z.string() })),
      // `from` is optional: set it to show a before → after pair, e.g. from "100", value "440".
      impact: z.object({ asOf: z.string(), intro: z.string(), stats: z.array(labelValue.extend({ from: z.string().optional() })) }),
      releases: z.array(z.object({ version: z.string(), date: z.string(), note: z.string() })),
      upNext: z.object({ title: z.string(), body: z.string() }),
    }).optional(),
  }).refine((p) => p.layout !== 'caseStudy' || p.caseStudy, {
    message: 'layout: caseStudy needs a caseStudy block in the frontmatter',
  }).refine((p) => p.confidential || p.image, {
    message: 'every project needs an image, unless it is confidential',
  }),
});

export const collections = {
  'field-notes': fieldNotesCollection,
  'projects': projectsCollection
};