# Contributing to Doorplate

Thanks for helping. Doorplate stays small on purpose: one settings file, one page, no dependencies. Changes that keep it that way are the easiest to accept.

## Before you start

- **Bugs:** open an issue with the "Something's broken" form. Include your `doorplate.json` (remove anything private) and what you expected to see.
- **Ideas:** open an issue with the "Idea" form before writing code, so we can agree on the shape first.
- **Small fixes** (typos, docs, a broken icon) can go straight to a pull request.

## Working on the code

You need [Node.js](https://nodejs.org) 20 or newer. There's nothing to install.

```bash
npm run dev     # build and preview at http://localhost:4321, rebuilding as you save
npm test        # run the tests
npm run build   # build into dist/
```

How it fits together:

| Path | What it does |
| --- | --- |
| `src/validate.js` | Checks `doorplate.json` and fills in defaults. Errors are plain sentences a non-developer can act on. |
| `src/render.js` | Turns checked settings into one HTML page. Shared by the build and the editor. |
| `src/themes.js`, `src/icons.js` | Colour themes and social icons. |
| `build.mjs` | The command line build and local preview server. |
| `editor/` | The in-browser editor. It imports the same `src/` files. |
| `test/` | Tests using Node's built-in test runner. |

## Guidelines

- **No runtime dependencies.** The page must work as a single static file.
- **Safety first.** Every value from settings is escaped, and links go through `safeUrl`. Add a test when you touch either.
- **Accessible by default.** New themes need at least 7:1 contrast for text and 4.5:1 for buttons; the tests check this.
- **Plain language.** Error messages and docs are read by people who have never seen JSON. Say what to do, not what went wrong inside.
- **New icons** should be simple 24×24 line drawings with a 1.8 stroke, matching the existing ones.
- Add or update tests with your change, and run `npm test` before opening a pull request.

## Pull requests

Keep each one to a single change, describe what someone would see before and after, and add a screenshot for anything visual.

By contributing, you agree that your contribution is licensed under the [MIT licence](LICENSE).

## Be kind

Assume good intent, keep feedback about the work, and help newcomers. Harassment of any kind isn't welcome here.
