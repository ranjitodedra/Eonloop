# Human History Timeline

A single-column vertical timeline of human history. Dates sit to the left of a thin line; event titles and details sit to the right. Zoom, filters, search, relative time labels, event comparison, and personal events all run in the browser—no backend.

Design and behavior are defined in the [Human History Timeline design spec](docs/superpowers/specs/2026-12-26-human-history-timeline-design.md).

## Contribute

You can add a historical event or change the code.

- [Add a historical event](https://github.com/ranjitodedra/Eonloop/issues/new?template=add-event.yml) with an optional image URL and article or video link
- [Contribute code](https://github.com/ranjitodedra/Eonloop/issues/new?template=contribute-code.yml)
- Read [CONTRIBUTING.md](CONTRIBUTING.md) for the event template, field list, and pull request steps

Public events live in [`src/data/events.ts`](src/data/events.ts). Each event can include:

- `imageUrl` — optional public image address
- `url` — optional article or video link

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tests

```bash
npm test
```

## Personal events

Personal events and saved comparisons are stored in your browser’s `localStorage` only. They are not uploaded to a server and stay on the device where you added them.

## Production build

```bash
npm run build
npm start
```
