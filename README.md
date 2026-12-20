# openbatch.app

Static website for OpenBatch. No build step and no backend: the site is plain HTML, CSS and JavaScript.

- `index.html` is the entry point and holds the whole site. Pages are switched by the `#/` route in the address.
- `img/` holds photographs and partner logos. `media/` holds the research graphics.
- `.nojekyll` tells GitHub Pages to serve the files as they are.

To preview locally, run `python3 -m http.server` in this folder and open http://localhost:8000.

The Join and Speaking forms open the visitor's email app with a message to the general inquiries inbox. Contact addresses are assembled in the browser only when a visitor clicks an email button, so they never appear in the page source. There is no server-side form handling.
