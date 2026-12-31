# fakechosen.github.io

My website: a desktop you can poke around in. Plain HTML, CSS and JavaScript, no build step, hosted on GitHub Pages.

## Change things

| To change | Edit |
| --- | --- |
| Any text, games, journey stops, links | `index.html` (each part is labelled with a comment) |
| Colours and layout | `css/desktop.css` |
| Pictures | `media/` |
| What the facecam says | `REACT` and `LINES` in `js/facecam.js` |
| Terminal commands | `CMD` in `js/main.js` |
| The cities and their light | `js/world.js` |
| Brick Breaker levels | `LEVELS` in `js/bricks.js`, one letter per brick |

**Add a project:** copy one `<article class="game">` block in `index.html`, change the `id`, the text, the Game or App label and the pictures. It shows up in the Projects window and in search on its own.

**Add a tool:** add a `<span>` to the `.tools` list in `index.html`. If a project names it under "Made with", it turns into a button that links to that project.

**UnboxedOS window:** it uses itch.io's own embed. If a new build gets a new number on itch.io, update `data-src` on `#play` in `index.html`.

## Look at it on your computer

Run `python -m http.server` in this folder and open http://localhost:8000. Add `?simple` for the plain version.

## Credits

Type: [Geist](https://github.com/vercel/geist-font) (SIL Open Font License, in `fonts/`). Map: [Natural Earth](https://www.naturalearthdata.com/). Weather: [Open-Meteo](https://open-meteo.com/). Firework sounds, all CC0: [rubberduck](https://opengameart.org/node/92774), and [johnnyguitar01](https://freesound.org/s/422079), [LOVEBURD](https://freesound.org/s/376660), [j1987](https://freesound.org/s/140717) and [craigsmith](https://freesound.org/s/675773) on Freesound. The rocket is NASA's own audio of the Crew-10 and Crew-12 launches from Florida ([NASA](https://images.nasa.gov/)); NASA does not endorse this site.
