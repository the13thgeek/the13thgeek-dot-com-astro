# Case-study images

Turns screenshots into on-brand case-study imagery for the13thgeek.com v2:
featured key art, app showcases, zoom callouts, overlap pairs, bento bleed tiles and
website-evolution sets. Nothing in this folder is deployed.

```sh
pip install -r requirements.txt
python scripts/process.py --manifest recipes/pmc-planner.json --preview
```

Output lands in `out/<slug>/` (gitignored). Each recipe asset that the site
uses has a `publish` path (the flat `public/assets/projects/` folder, under the
name the page already uses). Once the preview is approved, `--publish` copies
those WebP files into `public/`:

```sh
python scripts/process.py --manifest recipes/pmc-planner.json --publish
```

theMainframe nameplate cards (plate, level, name) render with the site's own
CSS through Playwright:

```sh
node scripts/nameplate.mjs --plate ddr1 --level 13 --name the13thgeek
```

How to use it, the house rules and every recipe: `.claude/skills/case-study-images/SKILL.md`.
Visual reference: https://claude.ai/artifact/PSkQ1xhPPdyJXyj39KCNmX
