# Contributing to Eonloop

There are two ways to help:

1. **Add a historical event** — title, date, description, image URL, and an article or video link
2. **Contribute code** — fix a bug, improve the timeline, or change how events are shown

Personal events added in the browser stay on that device. Public events live in [`src/data/events.ts`](src/data/events.ts).

## Add a historical event without editing code

Open the [Add a historical event](https://github.com/ranjitodedra/Eonloop/issues/new?template=add-event.yml) form and fill in:

- Event title
- Date or date range
- Short description
- Category
- Image URL, if you have a public image
- Article or video URL, if you have a page people can open

A maintainer can then add the event to the timeline.

## Add a historical event in a pull request

1. Fork the repository and create a branch.
2. Open [`src/data/events.ts`](src/data/events.ts).
3. Copy the template below into `HISTORICAL_EVENTS`.
4. Keep the list in chronological order, oldest first.
5. Run `npm test`.
6. Open a pull request.

### Event template

```ts
{
  id: "short-event-name",
  title: "Event title",
  start: { era: "CE", year: 1969, month: 7, day: 20, precision: "exact" },
  end: { era: "CE", year: 1969, month: 7, day: 20, precision: "exact" },
  description: "One or two sentences about what happened.",
  category: "Science",
  people: ["Person Name"],
  imageUrl: "https://example.com/image.jpg",
  url: "https://example.com/article-or-video",
},
```

If the event happened on one day, `start` and `end` use the same date. You can also write a one-day event with the `point()` helper already in the file:

```ts
...point({ era: "CE", year: 1969, month: 7, day: 20, precision: "exact" }),
```

### Fields

| Field | Required | What to enter |
|---|---|---|
| `id` | Yes | Unique lowercase name, words joined by hyphens, for example `moon-landing` |
| `title` | Yes | The name shown on the timeline |
| `start` | Yes | Start date |
| `end` | Yes | End date. Same as `start` for a one-day event |
| `description` | Yes | Short explanation |
| `category` | No | One of: Science, Technology, Wars and Conflict, Politics, Culture, Entertainment, Pop Culture, People, Exploration |
| `people` | No | Names related to the event |
| `relatedEventIds` | No | Ids of other events already in the list |
| `imageUrl` | No | Public `https` image URL. The site does not accept uploaded files |
| `url` | No | Public `https` article or video link |
| `sourceUrls` | No | Extra source links, if needed |

### Dates

```ts
{ era: "BCE", year: 1200, precision: "approximate" }
{ era: "CE", year: 1450, precision: "year" }
{ era: "CE", year: 1969, month: 7, day: 20, precision: "exact" }
```

- Use `BCE` or `CE`. Do not use a negative year.
- `precision` is `exact`, `year`, `approximate`, or `traditional`.
- `exact` dates need `month` and `day`.

### Image URL and article or video link

- Use a full `http://` or `https://` address.
- Prefer a stable public image, such as Wikimedia Commons.
- The image is shown as a small cropped square. Do not upload files to this repository.
- `url` should open an article, encyclopedia page, or video about the event.
- Leave `imageUrl` or `url` out if you do not have one.

### Check your event

```bash
npm install
npm test
```

The tests catch duplicate ids, invalid dates, invalid URLs, unknown related events, and events that are out of order.

## Contribute code

1. Read the [design spec](docs/superpowers/specs/2026-12-26-human-history-timeline-design.md) if you are changing timeline behavior.
2. Fork the repository and create a branch.
3. Install and run the app:

```bash
npm install
npm run dev
```

4. Make the change. Keep the single-column vertical timeline, dates on the left, and event text on the right.
5. Add or update tests for the behavior you changed.
6. Run:

```bash
npm test
npm run build
```

7. Open a pull request that says what changed and how you checked it.

If you want to propose a code change before writing it, open the [Contribute code](https://github.com/ranjitodedra/Eonloop/issues/new?template=contribute-code.yml) form.

## Project layout

```text
src/data/events.ts          public historical events
src/types/timeline.ts       event fields
src/components/             timeline interface
src/lib/                    dates, layout, search, comparison, storage
```
