# Portfolio Templates Pack: 5 free HTML portfolio website templates

Portfolio Templates Pack is a free, open-source set of five responsive **single-page portfolio website templates** for a **developer**, **designer**, **photographer**, **writer** and **freelance agency**, in plain HTML, CSS and vanilla JavaScript. Each one has light and dark mode, is accessible and keyboard friendly, makes zero external requests, and keeps **all of its content in one `content.js` file**, so you can build your personal website without touching the markup. Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).

[![Live demo](https://img.shields.io/badge/demo-live-3a3ae0)](https://asimcreative.github.io/portfolio-templates-pack/) [![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![No dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)
![HTML CSS JS](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20JS-orange)
[![CI](https://github.com/asimcreative/portfolio-templates-pack/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/portfolio-templates-pack/actions/workflows/ci.yml)

**Live demo:** <https://asimcreative.github.io/portfolio-templates-pack/>

```bash
git clone https://github.com/asimcreative/portfolio-templates-pack.git
```

![Portfolio Templates Pack gallery page with live previews of the developer, designer and photographer portfolio templates](docs/screenshot.png)

## The templates

| Template | Look and feel | Highlights | Demo |
| --- | --- | --- | --- |
| **Developer** (`developer/`) | Terminal greens, monospace headings, grid paper | Terminal card hero, availability badge, tech stack, projects with outcomes, experience timeline | [Open](https://asimcreative.github.io/portfolio-templates-pack/developer/) |
| **Designer** (`designer/`) | Warm cream, chunky display type, colour blocks | Case studies with drawn SVG covers, staggered work grid, services, numbered process, clients, testimonials | [Open](https://asimcreative.github.io/portfolio-templates-pack/designer/) |
| **Photographer** (`photographer/`) | Gallery first, light type, wide tracking, gold | Full-bleed hero, masonry gallery, **category filters**, **keyboard lightbox**, packages in **PKR** | [Open](https://asimcreative.github.io/portfolio-templates-pack/photographer/) |
| **Writer** (`writer/`) | Newspaper masthead, old-style serif, hairlines | Featured essay with drop cap, **reading time**, dates via `Intl`, **Urdu RTL titles**, books, newsletter | [Open](https://asimcreative.github.io/portfolio-templates-pack/writer/) |
| **Freelancer agency** (`agency/`) | Crisp indigo and teal, rounded cards | Services with icons, case studies with metrics, team, **PKR/USD pricing toggle**, FAQ, quote form | [Open](https://asimcreative.github.io/portfolio-templates-pack/agency/) |

## Features

- **One content file per template.** Names, projects, photos, prices, links and FAQ answers all live in `content.js`. The markup is created from it by small, pure render functions in `app.js`.
- **Light and dark mode.** Follows the visitor's system setting, with a toggle (`aria-pressed`) that remembers the choice. The saved theme is applied before the stylesheet loads, so there is no flash.
- **Accessible.** Skip link, landmarks, one `h1`, labelled forms, visible focus styles, `prefers-reduced-motion` support, menus that close with <kbd>Esc</kbd> and return focus, a native `<dialog>` lightbox with arrow keys, and a radio-group currency switch that announces changes.
- **Responsive from 360px up**, checked on a real browser at phone and desktop widths.
- **No external requests.** No CDN, web fonts, analytics or remote images. System font stacks and inline SVG only.
- **Contact forms that work on static hosting.** Forms open the visitor's email app with the message ready to send (`mailto:`), including extras such as shoot type, date or budget. Swap in Formspree, Netlify Forms or your own endpoint whenever you like.
- **Images optional.** Designer covers and photographer photos are drawn as SVG placeholders from a few colours, so every template looks finished before you add a single image.
- **Pakistan ready.** Prices formatted with `Intl.NumberFormat` in rupees (`Rs 25,000`), a PKR/USD switch, Urdu titles rendered right to left, and local placeholder content.
- **SEO basics.** Title, description, canonical, Open Graph and Twitter tags, `theme-color` and `color-scheme`. Run `npm run export` for pre-rendered pages that crawlers and no-JS visitors can read.

## Quick start

```bash
git clone https://github.com/asimcreative/portfolio-templates-pack.git
cd portfolio-templates-pack
npm start          # optional: static server at http://127.0.0.1:8080/
```

`npm start` runs a tiny zero-dependency server. You can also double-click any `index.html`, because the content is loaded with ordinary script tags.

## Make one yours

1. **Copy a folder**, for example `writer/`. Each template is self-contained: `index.html`, `style.css`, `content.js` and `app.js`. Nothing is shared between folders.
2. **Edit `content.js`.** Every field is plain data, for example:

   ```js
   window.PORTFOLIO_CONTENT = {
     meta: { title: 'Sana Malik | Writer and editor in Islamabad', url: 'https://example.com/', ... },
     person: { name: 'Sana Malik', email: 'hello@example.com', ... },
     nav: [{ label: 'Writing', href: '#writing' }, ...],
     writing: { heading: 'Selected writing', items: [{ title: '...', date: '2026-09-14', words: 4200, url: '...' }] }
   };
   ```

3. **Update the `<head>` of `index.html`** so the title, description, canonical and Open Graph URL match `meta` in `content.js` (the tests check this for the demo pages).
4. **Change colours** with the custom properties at the top of `style.css`. The dark palette appears twice (for the toggle and for the system setting); keep both copies the same.
5. **Publish** the folder on GitHub Pages, Netlify, Vercel, cPanel or any static host.

### Template-specific settings

| What | Where | How |
| --- | --- | --- |
| Real photos (photographer) | `gallery.photos[]` | Add `src: 'photos/hunza.webp', width: 1600, height: 1067` to a photo. Keep a meaningful `alt`. Without `src`, the `scene` (`mountains`, `sea`, `meadow`, `city`, `lights`, `desert`, `forest`, `portrait`) and `palette` draw a placeholder. |
| Gallery categories (photographer) | `category` on each photo | Filter buttons are built from the categories in the order they first appear. |
| Project covers (designer) | `work.items[].cover` | `style` is `circles`, `arch`, `stripes` or `grid`; `colors` takes three hex values. Or set `image` and `imageAlt`. |
| Pieces in Urdu (writer) | `writing.items[]` | Set `lang: 'ur', dir: 'rtl'`. Dates use `meta.locale` and reading time uses `meta.wordsPerMinute`. |
| Currencies (agency) | `meta.currencies` and `pricing.plans[].prices` | The first currency is the default. Give every plan a price for every currency code; remove one currency to hide the toggle. |
| Package prices (photographer) | `meta.locale`, `meta.currency` | Any ISO currency works, for example `en-AE` and `AED`. |
| Contact form | `contact` and `person.email` | Extra form fields are listed in the email body. To post to a form service instead, change the `<form>` tag in `app.js` as shown in the [FAQ](#does-the-contact-form-send-email-without-a-backend). |

## Static export (no JavaScript needed to read)

```bash
npm run export                     # all templates into ./export/
npm run export -- writer agency    # only some
npm run export -- --out ../site    # another folder
```

Each exported `index.html` already contains the rendered content. The scripts are still copied, so with JavaScript on, the theme toggle, menu, lightbox, currency switch and forms work exactly as before.

## Project structure

```
index.html              Gallery with live, scaled previews of every template
assets/                 Gallery styles and script
developer/ designer/ photographer/ writer/ agency/
  index.html            Page shell: head, header, empty slots, footer
  content.js            All of the template's content
  app.js                Pure render functions plus theme, menu and form behaviour
  style.css             The template's design, light and dark
scripts/serve.mjs       Local preview server
scripts/export-static.mjs  Pre-render templates to plain HTML
scripts/template-utils.mjs Sandbox loader shared by the tests and the export
test/                   node:test suites
```

## Tests

```bash
npm install
npm test
```

`npm test` runs `node --test` (Node 22.22+ or 24.8+; CI runs it on Node 22 and 24) with 200+ checks:

- **content**: every `content.js` has its required fields and list items, placeholder contact details only, and `index.html` meta matches the content file;
- **render**: the pure render functions run in a sandbox; one `h1`, every nav link lands on a section, unique ids, labelled form controls, **HTML escaping**, blocked `javascript:` links, and the helpers (`formatPrice`, `formatMoney`, `formatDate`, `readingMinutes`, gallery filtering, cover colours);
- **validate**: [html-validate](https://html-validate.org/) recommended preset on the gallery and every **rendered** page, nothing relaxed;
- **pages**: canonical, Open Graph, theme colours, landmarks, skip links, deferred scripts, no inline handlers, SVG sizes and labels, dark palettes in sync, focus and reduced-motion rules;
- **links**: every relative link and `#anchor` resolves and no page, stylesheet or script contacts another host;
- **export**: the static export writes complete, pre-rendered pages.

## FAQ

### Are these portfolio templates free?

Yes. The project is MIT licensed, so you can use a template for your own portfolio or for a client or commercial project. A credit link is welcome but not required; you can remove the "Template by" line in `renderFooter`.

### Do I need Node.js or a build tool?

No. Node is only used for the optional preview server, the export and the tests. The templates are static files you can open directly or upload to any static host.

### Why is the content in JavaScript and not in the HTML?

So you can update your portfolio by editing one tidy data file, and so the same data can drive filters, the lightbox and the currency switch. If you want the content inside the HTML for crawlers or visitors without JavaScript, run `npm run export`.

### Does the contact form send email without a backend?

The forms open the visitor's email app with the message ready to send (`mailto:`), so they work on GitHub Pages and other static hosts. To post to a form service or your own endpoint, edit the `<form>` tag in `app.js`: remove `data-contact-form`, set `action` to the address the service gives you and add `method="post"`. For example, in the developer template:

```html
<form class="contact-form" action="https://forms.example.com/your-form-id" method="post">
```

Do not leave out `method="post"`: without it the browser sends the form as a GET request, which puts the visitor's name, email and message in the page address, and form services expect a POST.

### How do I add a section?

Add the data to `content.js`, write a `renderSomething(d)` function in `app.js` that returns HTML (always pass text through `esc()`), add it to `renderMain`, and add a nav item pointing at its id.

### Will it work in old browsers?

The templates target current Chrome, Edge, Firefox and Safari, including mid-range Android phones. `color-mix()` and `backdrop-filter` are progressive enhancements.

## Contributing

Issues and pull requests are welcome. Keep it to plain HTML, CSS and vanilla JavaScript with no external requests, keep each template self-contained, and run `npm test` before opening a pull request.

## License

[MIT](LICENSE) &copy; 2026 Muhammad Asim Saleem. All people, brands, publications and prices in the templates are fictional placeholders.

Built by [Asim Saleem](https://www.asimsaleem.dev).
