# notewithliqi

Interactive revision notes. The home page lists every subject; each subject has its own chapters,
3D/2D labs, flashcards, quizzes and timed exams. Summarised from lecture slides; not official course material.

## Folders
| Path | What it is |
| --- | --- |
| `index.html` | Home page: a pixel game where every subject is a book; shows progress and continues where you left off |
| `big-data/` | Big Data Applications and Analytics (WIH3003) |
| `data-viz/` | Data Visualization (WIE3010) |
| `personal-finance/` | Personal Finance (GBC0004) |
| `data-mining/` | Data Mining and Data Warehousing (WIE3007) |
| `shared/core.css`, `shared/core.js` | Engine for one-page subjects (layout, navigation, search, quiz, flashcards, exam, drill, 3D toolkit); no subject uses it now |
| `shared/home/` | The home page: a pixel desk on a balcony, with a book for every subject, levels and quests |
| `shared/notes/` | The notes design, used by Big Data Applications and Analytics and Data Visualization and Personal Finance and Data Mining and Data Warehousing: light and dim themes, 3D openings, one page per chapter, search |
| `vendor/` | Self-hosted three.js r128 (3D) and AlaSQL 4.4.0 (HiveQL and SQL practice) |
| `sw.js` | Service worker: offline support and caching |
| `manifest.webmanifest` | App name, icons and shortcuts for installing |
| `_headers` | Netlify caching and security headers |
| `icons/` | App and home-screen icons |
| `src/` | Source: `python3 src/build.py` regenerates everything above from it |

To add a subject: create `src/subjects/<folder>/`, add it to `src/subjects.json` with `"kind": "notes"`, its pages, and its book
under `"book"` (name, colours and text on the home page), then run the build. `src/build.py` explains the folders at the top.

Old links such as `/#ch2` or `/#quiz` still work: the home page forwards them to `/big-data/`.

## Deploy on Netlify from GitHub
1. Push this folder to a GitHub repository (these files at the repository root).
2. Netlify: **Add new site → Import an existing project → GitHub**, pick the repository.
3. Build command: *leave empty*. Publish directory: `.`
4. Every push to the main branch redeploys automatically. Deploys → any older deploy → **Publish deploy** rolls back.
