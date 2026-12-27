# Human History Timeline Design

Date: 2026-12-26  
Status: Ready for review

## Purpose

Build a minimalist, interactive website that lets people explore human history as a continuous historical CV. The site should help people understand historical time, remember when things happened, and feel the distance between events.

This is not an encyclopedia, dashboard, or complex data visualization. The central experience is a simple vertical timeline that feels like a LinkedIn or personal-site Experience section.

## Product decisions

These decisions were confirmed during design review:

- Spacing is strictly proportional. A 20-year gap occupies twice the vertical distance of a 10-year gap.
- If titles would overlap, the pixels-per-year scale increases and the page grows taller. Events are never hidden or collapsed to save space.
- First load shows Full history and lands at Today, so the visitor scrolls upward into the past.
- Jumping to a year keeps the current zoom and scrolls that year into view. If the year is outside the current range, the site switches to Full history, then scrolls.
- Search shows a short match list. Choosing a match scrolls to that event and does not hide other events.
- Architecture is a single-page Next.js app with a custom HTML timeline, local data, and `localStorage`.

## Visual design

The page uses a white or off-white background, dark text, subtle grey secondary text, restrained color, and generous whitespace.

### Timeline structure

- One thin vertical line on the left.
- Every event sits to the right of the line.
- Every event has a small circular marker on the line.
- Oldest events are at the top. Newest events and Today are at the bottom.
- Dates sit to the left of the line, aligned with the marker.
- Event titles and descriptions sit only to the right of the line.
- Dates are not repeated in the event content.
- Relative time sits under the title in subtle grey type.
- Visual hierarchy: date → marker → title → relative time.
- Event titles are plain text, not cards.
- Descriptions appear only after the event is clicked, inline, never in a large modal.
- Range events show the full range beside the marker, for example `1914–1918`.
- BCE dates display as `1200 BCE`, never as a negative year or year zero.

### Forbidden layouts

- Horizontal timeline
- Alternating left/right events
- Events on both sides of the line
- Floating cards
- Dashboard chrome, charts, or decorative graphs

### Header

The header stays compact:

- Site title
- Category filters
- Search field
- Zoom controls and visible date-range indicator
- Compare toggle
- Add my event
- Export and Import for personal events

### Event details

Clicking an event expands a compact inline section with:

- Event name
- Exact or approximate date
- Short explanation
- Relative time from today
- Relevant people
- Related events
- Optional source links

### Personal events

Personal events use the same layout with a quieter marker and a small `Yours` label.

### Today

A subtle Today marker is generated from the current date. It is not stored as a 2026 event.

### Mobile

The same single-column layout is used on desktop and mobile. The date column narrows. Long dates such as `1200–1150 BCE` may wrap. Titles must not overlap.

## Timeline scale, zoom, and cropping

### Positioning

Each event’s vertical position is computed from its start date within the current visible range. Range events are placed at their start date. The end date is used for labels, relative time, and comparison, not for a second marker. A point event uses the same date as both start and end.

### Scale rule

The layout engine chooses the smallest pixels-per-year value that:

1. Keeps spacing strictly proportional to time
2. Keeps a minimum readable gap between consecutive event titles
3. Never hides an event

If those constraints conflict, the scale grows. The page becomes taller.

### Modes

1. **Auto-fit:** Fits the currently visible events, with padding.
2. **Full history:** Spans the oldest visible event through Today, with padding.
3. **Custom zoom:** The visitor changes the scale with zoom-in and zoom-out.

Also present:

- Zoom-in and zoom-out buttons
- Reset, which restores Auto-fit for the current visible set
- Today, which moves the viewport to the present. If Today is outside the current range, the site switches to Full history, then scrolls to Today.
- A date-range indicator showing the currently visible period

### Auto-fit padding

Visible range start = earliest visible event start, minus padding.  
Visible range end = latest visible event end, plus padding.

Padding is 8% of the event span, with a minimum of 2 years. If only one point event is visible, the window is at least 20 years centered on that event, then padded.

If Today falls inside the padded range, the Today marker is shown. If Today falls outside the range, the marker is omitted until the range includes it.

### First load

The site opens in Full history, using every historical event plus any stored personal events. After layout, the viewport scrolls so Today is in view. This first-load mode is the exception to later Auto-fit behavior after filters or personal-event changes.

### Filtering and personal events

Changing category filters, adding a personal event, or deleting a personal event recomputes Auto-fit for the new visible set.

## Relative time

Relative labels are calculated from the current calendar date. They are never hardcoded. They refresh when the calendar date changes.

Placement: under the event title, subtle grey.

Formats:

- Past point event: `57 years ago`
- Very old event: `3,225 years ago`
- Approximate date: `about 3,226 years ago`
- Future event: `In 12 years`
- Ongoing event: `Started 4 years ago · Ongoing`
- Range event: `Started 87 years ago · Ended 81 years ago`

Year-only dates use whole years. Exact dates still show years on the timeline. Months and days appear in comparison when both compared points have exact dates.

## Comparison

### Interaction

- A Compare toggle turns comparison mode on or off.
- In compare mode, the visitor selects any two points: historical events, personal events, or Today.
- Selected events are visually marked.
- A subtle bracket or line marks the vertical distance between the two selected points.
- The time difference appears immediately.
- The visitor can save the comparison.

### Methods for range events

The visitor chooses one method, and the UI names it:

- Start to start
- End to start
- End to end

Point events and Today use their single date.

### Result content

Each comparison shows:

- Event A and its compared date
- Event B and its compared date
- Difference in years
- Months and days when both dates are exact
- The method used, for example `25 years apart (start-to-start)`

For year-only dates, the difference is in whole years and is labeled as a year-level calculation.

### Saved pairs

- Unlimited pairs, within browser storage limits
- Rename and delete
- An event may appear in more than one pair
- Today may be one side of a pair
- Corresponding events are highlighted on the timeline
- Each pair has a quiet color distinction
- The comparison panel is compact and collapsible

## Personal events

Personal events are private reference points. They never join the public historical dataset.

Fields:

- Title, required
- Date or date range, required
- Short description, optional
- Category, optional
- Source URL, optional

Actions:

- Add my event
- Edit
- Delete
- Export JSON
- Import JSON

Storage: `localStorage`. No account.

Personal events participate in zoom, cropping, filters, search, and comparison.

Uncategorized personal events appear when All is selected. They hide when one or more specific categories are selected.

## Filters, search, and navigation

### Categories

- All
- Science
- Technology
- Wars and Conflict
- Politics
- Culture
- Entertainment
- Pop Culture
- People
- Exploration

Multiple categories may be selected together. Selecting categories shows matching events, including personal events in those categories, then Auto-fits the timeline. All clears the category filter.

### Search

The search field accepts:

- Event name
- Historical figure
- A year, including BCE and CE forms such as `1969`, `1200 BCE`, and `776 BCE`

Name or person search shows a short match list. Choosing a match scrolls to that event and leaves the rest of the timeline visible.

Year search:

- If the year is inside the current visible range, keep the current zoom and scroll to that year.
- If the year is outside the current range, switch to Full history, then scroll to that year.

### Time gaps

`Show time gaps` is optional and off by default. When on, the timeline may show a subtle label between consecutive events, for example `21 years later`.

## Historical date handling

The date module must support BCE, CE, exact dates, approximate dates, date ranges, and multi-year events.

There is no year zero in the displayed BCE/CE calendar:

- 1 BCE is followed by 1 CE
- 1200 BCE displays as `1200 BCE`
- Differences that cross the era boundary are correct, for example 2 BCE to 2 CE is 3 years

JavaScript `Date` is not used for ancient year arithmetic. Internal calculations convert every historical date to a continuous day index that skips a displayed year zero. Display formatting converts that index back to BCE/CE labels.

## Initial dataset

These events are demonstration data, not a complete history. Today is generated at runtime.

| Date | Event | Category | Precision |
|---|---|---|---|
| 1200–1150 BCE | Bronze Age Collapse | Wars and Conflict | Approximate range |
| 776 BCE | First recorded Olympic Games | Culture | Traditional year |
| c. 1450 | Gutenberg's printing press | Technology | Approximate year |
| 1543 | Copernicus publishes heliocentric theory | Science | Year |
| 4 January 1643 | Isaac Newton is born | People | Exact |
| 5 July 1687 | Newton publishes Principia Mathematica | Science | Exact |
| 4 July 1776 | American Declaration of Independence | Politics | Exact |
| 7 March 1876 | Telephone patent granted to Alexander Graham Bell | Technology | Exact |
| 17 December 1903 | Wright brothers' first powered flight | Technology | Exact |
| 28 July 1914 – 11 November 1918 | World War I | Wars and Conflict | Exact range |
| 8 January 1935 | Elvis Presley is born | Entertainment | Exact |
| 1 September 1939 – 2 September 1945 | World War II | Wars and Conflict | Exact range |
| 6–9 August 1945 | Atomic bombings of Hiroshima and Nagasaki | Wars and Conflict | Exact range |
| 4 October 1957 | Sputnik 1 launched | Science | Exact |
| 29 August 1958 | Michael Jackson is born | Entertainment | Exact |
| 9 February 1964 | The Beatles appear on The Ed Sullivan Show | Pop Culture | Exact |
| 20 July 1969 | First humans land on the Moon | Science | Exact |
| 13 December 1989 | Taylor Swift is born | Pop Culture | Exact |
| 6 August 1991 | World Wide Web becomes publicly accessible | Technology | Exact |
| 9 January 2007 | First iPhone introduced | Technology | Exact |
| 30 November 2022 | ChatGPT launches | Technology | Exact |

Each event also stores a short description, optional people, optional related event ids, and optional source links.

## Architecture

Single-page Next.js app using React, TypeScript, and Tailwind CSS.

- Historical events live in a local TypeScript data file, separate from UI components.
- Date math, relative time, comparison, and layout live in focused library modules.
- UI state covers filters, zoom mode, expanded event, compare selection, and saved pairs.
- Personal events and saved comparisons persist in `localStorage`.
- No backend, authentication, paid APIs, advertisements, analytics, or tracking.
- The project is open-source ready.

### Components

- `HistoricalTimeline`
- `TimelineEvent`
- `TimelineFilters`
- `TimelineZoomControls`
- `EventDetails`
- `RelativeTimeLabel`
- `ComparisonMode`
- `ComparisonPanel`
- `PersonalEventForm`
- `DateNavigator`

### Data flow

1. Load historical events from local data.
2. Load personal events and saved comparisons from `localStorage`.
3. Apply category filters.
4. Compute the visible date range from the current zoom mode.
5. Compute a strictly proportional scale that also preserves title spacing.
6. Render dates, markers, titles, and relative labels.
7. Search, compare, and personal-event edits update the same visible set and, when required, the scale.

### Error handling

- Invalid personal-event input shows a short inline message and does not save.
- Failed JSON import shows a short inline message and leaves existing personal events unchanged.
- If `localStorage` is full, the site shows a short inline message and keeps the last successful save.
- Corrupt stored JSON is ignored. The site starts with an empty personal-event or comparison set rather than crashing.

## Testing

Unit tests cover:

- BCE/CE arithmetic with no year zero
- Relative time for past, future, ongoing, range, and approximate dates
- Comparison methods: start-to-start, end-to-start, end-to-end, and Today
- Auto-fit ranges and padding
- Scale growth when titles would otherwise overlap

Browser checks cover the acceptance list:

- Vertical single-column timeline
- All event content on the same side of the line
- Dates on the left of the line
- Filtering 1914–1969 focuses that period
- Filtering 1980–2026 does not spend space on ancient history
- Chronological order
- Dynamic relative labels
- WWI/WWII start-to-start and end-to-start comparison
- Multiple saved comparison pairs
- Comparison with Today
- Personal events added, edited, deleted, and still present after refresh
- Personal events included in filtering, zooming, and comparison
- Desktop and mobile layouts

## Implementation order

1. Single-column vertical timeline design
2. Chronological positioning and automatic zoom/cropping
3. Relative time labels
4. Two-event comparison
5. Multiple saved comparison pairs
6. Personal events and local persistence
7. Category filtering and search
8. Responsive polish

Simplicity wins over extra interface chrome.

## Out of scope

- User accounts
- Shared public personal events
- Encyclopedia articles
- Maps, charts, or multi-axis visualizations
- URL-shareable application state
- A backend or CMS
