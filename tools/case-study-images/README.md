# Case-study images

Turns screenshots into on-brand case-study imagery for the13thgeek.com v2:
featured key art, app showcases, zoom callouts, bento bleed tiles and
website-evolution sets. Nothing in this folder is deployed.

```sh
pip install -r requirements.txt
python scripts/process.py --manifest recipes/pmc-planner.json --preview
```

Output lands in `out/<slug>/` (gitignored). Copy approved images into
`public/assets/projects/<slug>/`.

How to use it, the house rules and every recipe: `.claude/skills/case-study-images/SKILL.md`.
Visual reference: https://claude.ai/artifact/PSkQ1xhPPdyJXyj39KCNmX
