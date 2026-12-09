# Lantern Hollow menu worksheets

Worksheets for VGTD006 trainees on writing clear test steps and test cases, built around the menus of a made-up game.

- `worksheets.html`: the learner pack. Learners can type their answers, which save in their browser, then press **Export my answers** to save a copy to hand in. It also prints blank for paper use.
- `worksheets.pdf`: the blank printed pack (9 A4 pages).
- `answers.html` and `answers.pdf`: the trainer answer key. Keep these away from learners.
- `model.js`: a small model of the menu rules. `node model.js` prints the result of every prediction and run log on the sheets.

## Live site

https://lantern-hollow-worksheets.netlify.app

This is its own Netlify site, separate from the QA tools site at the repo root. Only the worksheets and the blank PDF go online. The answer key is left off on purpose: anyone with the address can open every file on the site.

Answers saved on the site stay in each learner's browser. Nothing is sent to Netlify.

## Deploy changes

Run these from this folder. They use the Netlify CLI that `bug-bingo` installs (`npm install` in `bug-bingo/` if it's missing).

```bash
cd "C:/SRC tools/game-menu-worksheets"
node build-site.mjs
../bug-bingo/node_modules/.bin/netlify deploy --prod --no-build --dir site --site lantern-hollow-worksheets
```

1. `build-site.mjs` copies `worksheets.html` to `site/index.html` and adds `worksheets.pdf`. `site/` is not committed.
2. `deploy --prod` uploads `site/`. Each deploy uses 15 Netlify credits on the Free plan (300 a month).

If you change `worksheets.html`, reprint `worksheets.pdf` first so the two match.
