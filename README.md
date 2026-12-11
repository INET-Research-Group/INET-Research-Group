# INet Lab — Intelligent Computer Networks Research Group

Official website for the Intelligent Computer Networks Research Group (INet Lab), built with vanilla HTML, CSS, and JavaScript — no frameworks, no build step.

## Structure

```
/
├── index.html          Home (network-globe hero, latest papers, research focus, team preview)
├── about.html          Mission, vision, research areas
├── members.html        Team (leadership, postdocs, research assistants, collaborators)
├── projects.html       Research tracks / projects
├── publications.html   Searchable publication list, grouped by year
├── news.html           Lab announcements timeline
├── contact.html        Contact form (Formspree)
├── assets/images/      Logo, team photos
├── css/
│   ├── style.css        Design tokens, layout, components
│   ├── animations.css   Keyframes, scroll reveals, page transition, cursor glow
│   └── responsive.css   Breakpoints
└── js/
    ├── data/publications.js   The publication list (one place, used by three pages)
    ├── data/tracks.js         The active research tracks (drawn as the track network)
    ├── components/layout.js   Shared header/footer + nav behavior
    ├── animations.js          Globe + network canvases, reveals, counters, pointer effects
    └── main.js                Page transition + smooth-scroll glue
```

## Running locally

No build step needed. Either:

- Open `index.html` directly in a browser, or
- Serve it locally, e.g. `python3 -m http.server 8000` from this folder, then visit `http://localhost:8000`

## Updating content

- **Publications**: edit the list in `js/data/publications.js` (add new papers at the top). The paper counts on the home, about and publications pages update by themselves. Set `fresh: true` to show the "Newly accepted" badge. Leave `authors: ""` until the author list is confirmed; fill it in to enable the BibTeX button.
- **Research tracks**: edit the list in `js/data/tracks.js` (name, short label, number of researchers, lead, colour). The track network on the home and projects pages and the "active research tracks" counts update by themselves. Also update the track cards in `projects.html`.
- **Members**: edit the member cards in `members.html` (and the three preview cards in `index.html`).
- **Projects**: edit `projects.html`.
- **News**: add a new `.news-item` block at the top of the timeline in `news.html`.
- **Contact e-mail in the footer**: `CONTACT_EMAIL` at the top of `js/components/layout.js`.

## Contact form

The form posts to Formspree (form id `xojokbae`, set at the bottom of `contact.html`) through the `@formspree/ajax` script, as before.

The form has no file upload (the Formspree plan in use does not permit it). Applicants are asked to put a link to their CV in the message instead.

## Animation notes

- Every animation is switched off for visitors who have "reduce motion" turned on.
- The site is readable with JavaScript disabled (content is only hidden for reveal animations when scripts are running).

## Deployment (GitHub Pages)

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Under "Build and deployment", set **Source** to `Deploy from a branch`, branch `main`, folder `/ (root)`.
4. Save — the site will be live at `https://<username>.github.io/<repo-name>/` within a minute or two.

## Credits

Content sourced from the group's WordPress site and internal research proposals. Logo courtesy of INet Lab.
