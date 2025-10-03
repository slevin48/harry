# Hogwarts Explorer

A tiny single-page web app that taps into the [Harry Potter API](https://hp-api.onrender.com/) to let you:

- Spotlight a random Hogwarts character with rich details and portrait art.
- Search and filter the full roster by name, house, and life status.
- Discover a rotating "spell of the moment" from the Ministry archives.

## Getting started

Open the app locally with any static file server. For example:

```bash
python -m http.server 8000
```

Then head to http://localhost:8000 in your browser to explore the wizarding world.

> The app fetches live data from `https://hp-api.onrender.com/api`, so you will need an internet connection.
