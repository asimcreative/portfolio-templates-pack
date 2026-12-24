# Changelog

All notable changes to this project are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Security

- `npm start`: the preview server now answers 404 for dotfiles and dot folders such as `/.git/config`. Before, it served any file inside the project folder, so a server started with `HOST=0.0.0.0` exposed the repository history to the network.

## 1.0.1 - 2026-12-21

### Fixed

- Photographer: a photo without a `location` or `year` showed ", 2025" in the gallery and "undefined, 2025" in the lightbox. The caption now leaves the missing part out.
- Photographer: moving to the next or previous photo in the lightbox is now announced to screen readers (title, place and year). Before, the picture changed silently.
- README: the steps for sending the contact form to a form service left out `method="post"`. Followed as written, the browser sent a GET request with the message in the URL.

### Security

- `safeUrl()` in all five templates now removes tabs and line breaks inside a link and control characters around it before checking the scheme, the same way browsers read URLs. Before, a link such as `java\tscript:alert(1)` passed the check and would run as a `javascript:` URL when clicked.

## 1.0.0 - 2026-12-16

First public release.

### Added

- **Developer** portfolio template: terminal styling, availability badge, tech stack, projects with outcomes and an experience timeline.
- **Designer** portfolio template: colour-block cards, case studies with SVG covers drawn from three colours, services, process, clients and testimonials.
- **Photographer** portfolio template: full-bleed hero, masonry gallery with category filters, a keyboard-friendly `<dialog>` lightbox and packages priced in PKR.
- **Writer** portfolio template: newspaper masthead, featured essay, reading times, `Intl` dates, Urdu right-to-left titles, books, services and a newsletter form.
- **Freelancer agency** template: services, case studies with metrics, team, PKR/USD pricing toggle, testimonials, FAQ and a quote form.
- One `content.js` file per template, rendered by pure functions in `app.js`, with HTML escaping and safe link handling.
- Light and dark mode on every page, following the system setting with a remembered toggle.
- Contact forms that open the visitor's email app with the message and extra fields filled in.
- Gallery page with live, scaled previews.
- `npm run export` to pre-render templates into plain HTML.
- Local preview server (`npm start`).
- Test suite (`node --test`): content fields, render output and escaping, html-validate on rendered pages, metadata and accessibility rules, links and anchors, zero external requests, and the export.
