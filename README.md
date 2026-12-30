# Portfolio — design starter

A dark, ink-navy portfolio design with a warm "signal" amber accent, a
serif/sans type pairing (Fraunces + Manrope), and a small EE-inspired
"datasheet" motif for your bio stats. Built as Flask templates, not a
static page, so it's ready for you to wire up.

## Structure

```
portfolio/
├── app.py                  ← minimal starter, yours to extend
├── templates/
│   ├── base.html            ← shell: nav, flash messages, footer
│   └── index.html           ← all page sections, data-driven
└── static/
    ├── css/style.css
    ├── js/main.js
    └── images/               ← empty, drop photos/icons here
```

## Running it

```bash
pip install flask
python app.py
```

Then open `http://127.0.0.1:5000`.

## The data contract

The templates don't hardcode your content — they render whatever you pass
into `render_template()`. `app.py` currently passes sample data in this
shape:

- **`profile`** *(dict)* — `name`, `tagline`, `bio_short`, `bio_long`,
  `bio_long_2`, `location`, `program`, `background`, `focus`, `aim`,
  `email`, `github`, `linkedin`, `resume`, `open_to_work` (bool). All
  optional — anything missing is just skipped in the template.
- **`skills`** *(list of dicts)* — each with `name` and `items` (list of
  strings). Rendered as three grouped chip rows.
- **`projects`** *(list of dicts)* — `title`, `description`, `tags`
  (list of strings), `link`, `source`, `featured` (bool).
- **`timeline`** *(list of dicts)* — `date`, `title`, `org`,
  `description`. Rendered as a vertical timeline, oldest/newest order is
  up to you.

If you don't pass one of these, the template falls back to placeholder
content so the page never breaks — that's just there so you can preview
the design before your Flask code is finished, swap it out.

## The contact form

`index.html` posts to `url_for('contact')`, and `base.html` renders
Flask's `get_flashed_messages()` at the top of `<main>`. The `/contact`
route in `app.py` already extracts `name`, `email`, `message` from
`request.form` and flashes a success message — the actual sending
(email, database, Slack webhook, whatever) is left for you, marked with
a `TODO`.

If you rename the `index` or `contact` view functions, update the
matching `url_for(...)` calls in the templates.

## Customizing

- **Colors, spacing, radii, fonts** are all CSS custom properties at the
  top of `static/css/style.css` under `:root` — change them there rather
  than hunting through selectors.
- **Fonts** are loaded from Google Fonts in `base.html`'s `<head>` —
  swap the `<link>` and the `--font-*` variables together if you want a
  different pairing.

## Before you publish

The placeholder bio text uses real details (GATE score, program, career
goal) as a starting point since it's meant to sound like you rather than
generic lorem ipsum — review and edit anything in `PROFILE` you don't
want public before this goes live, especially email and any personal
details.

## Notes / possible next steps

- Currently one page with anchor-link navigation (`#about`, `#projects`,
  etc.). If you'd rather have separate pages, split `index.html`'s
  sections into their own templates and add a route per section —
  `base.html` doesn't need to change.
- No database yet — `PROJECTS` / `TIMELINE` are just Python lists. A good
  next step once you're comfortable with routes is moving these into a
  small SQLite file with `flask-sqlalchemy`.
- The contact form has no spam protection. A simple honeypot field or
  `flask-wtf`'s CSRF protection would be reasonable additions.
