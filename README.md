# DockWatch - front-end coding challenge

A city bike-share operator wants a small status board for its docking stations.
You are given a page skeleton, base styles and an array of 18 stations. Render
the stations as cards, lay the page out responsively, and add filtering,
sorting and a live summary.

## Getting started

1. Clone this repository.
2. Open `index.html` in your browser (double-click it - no server, no install).
3. Write your code in **`js/app.js`** and at the bottom of **`css/styles.css`**.

## Rules

- Plain HTML, CSS and JavaScript only. No libraries, frameworks, CDNs or build tools.
- The page must work when `index.html` is opened straight from disk, so no
  `fetch()` of local files and no `<script type="module">`.
- Do not edit `js/data.js`
- For colours, use the custom properties at the top of `css/styles.css` (you
  may add custom properties of your own).

## What you are given

- `index.html` - the full page: toolbar controls, summary tiles, an empty
  `<ul id="station-list">`, a `<template>` for one station card, and a hidden
  "no results" message.
- `css/styles.css` - design tokens and the base look of every component.
- `js/app.js` - references to the elements you need (`els`) and the badge
  labels (`STATE_LABELS`).
- `js/data.js` - `const STATIONS = [...]`. A station looks like this:

```js
{ id: 'st-01', name: 'Harbour Steps', district: 'Harbour', capacity: 24, bikes: 9, status: 'active' }
```

`capacity` is the station's total number of docks.
**Free docks = `capacity - bikes`.**

## Target layout

A sketch only - Task 1 gives the exact text for each card.

```
Desktop (1200px wide)

  [ Search stations...                  ] [All districts v] [ ] Rideable now [Name (A-Z) v]

  +--------------------+ +--------------------+ +--------------------+
  | STATIONS  18 of 18 | | BIKES DOCKED  140  | | NETWORK FILL  42%  |
  +--------------------+ +--------------------+ +--------------------+

  +--------------------+ +--------------------+ +--------------------+
  | Clock Tower [badge]| | Customs      [badge]| | Deer Park    [badge]|
  | Old Town           | | House and Bonded   | | Gate               |
  |                    | | Warehouse Quay     | | Northside          |
  |                    | | Harbour            | |                    |
  | [########....]     | | [##..........]     | | [####........]     |
  | 12 bikes, 6 free.. | | 3 bikes, 17 free.. | | 5 bikes, 11 free.. |
  +--------------------+ +--------------------+ +--------------------+
  (name wraps beside the badge; footers line up along the bottom of the row)

Phone (375px wide)

  [ Search stations...   ]
  [ All districts      v ]
  [ ] Rideable now
  [ Name (A-Z)         v ]

  (summary tiles)

  +----------------------+
  | Allotment Lane [badge]|
  | Northside            |
  | [########....]       |
  | 8 bikes, 4 free docks|
  +----------------------+
  +----------------------+
  | Botanic Garden ...   |
```

---

## Task 1 - Render the station cards (JavaScript)

Add one card to `#station-list` for every station. `index.html` contains a
`<template id="station-card-template">` with the card markup - clone it for
each station and fill it in:

| Element | Set it to |
| --- | --- |
| `.station-card` | `data-state` attribute: the station's state (below) |
| `.station-card__name` | the station name |
| `.badge` | the label for the state, from `STATE_LABELS` |
| `.station-card__district` | the district |
| `.fill-bar__inner` | inline `width`: `bikes / capacity` as a percentage, e.g. `37.5%` |
| `.station-card__stats` | `"{bikes} bikes, {free docks} free docks"`, e.g. `9 bikes, 15 free docks` (ignore singular/plural) |

A station's **state** is the first of these that matches:

1. `status` is `'maintenance'` -> `maintenance`
2. `bikes` is 0 -> `empty`
3. `bikes` is 3 or fewer -> `low`
4. otherwise -> `available`

## Task 2 - Page layout (CSS)

- **Station grid:** 1 column on a phone, 3 columns on a desktop, with a 16px
  gap between cards.
- **Toolbar:** on a desktop all four controls sit on one row, vertically
  centred, with a gap between them, and the search box grows to fill the
  remaining width. On a phone each control is on its own row, and the search
  box and both selects are full width.

We check at **375px (phone)** and **1200px (desktop)**. What happens in between
is your choice, as long as the page never scrolls horizontally.

## Task 3 - Filtering and sorting (JavaScript)

The list updates as the user types or changes a control. A station is shown
only if it passes **all** of these:

- **Search:** the station name contains the search text, ignoring case and
  leading/trailing spaces. An empty search matches everything.
- **District:** the station is in the selected district (`All districts`
  matches everything).
- **Rideable now:** when ticked, only stations whose `status` is `'active'`
  **and** that have at least 1 bike.

The stations shown are ordered by the **Sort** control:

- **Name (A-Z):** by name. This is the order on page load.
- **Most bikes:** most bikes first; stations with the same number of bikes are
  ordered by name (A-Z).

## Task 4 - Station card styling (CSS)

- **Header row:** name on the left, badge on the right, both aligned to the
  top. A long name wraps onto more lines beside the badge.
- **Footer:** the footer (fill bar + stats) sits at the bottom of the card, so
  footers line up across a row even when one card has a longer name.
- **State colours:** the badge background and the filled part of the bar use
  the colour for the card's `data-state`: `--color-available`, `--color-low`,
  `--color-empty` or `--color-maintenance`.
- **Hover:** hovering a card lifts it by 2px and changes its shadow to
  `--shadow-md`, with a smooth transition of about 150ms.

## Task 5 - Summary and empty state (JavaScript)

Keep the three summary tiles in step with the stations currently shown:

- `#stat-count` - `"{shown} of {total}"`, e.g. `4 of 18`
- `#stat-bikes` - total bikes at the stations shown
- `#stat-fill` - total bikes divided by total capacity of the stations shown,
  as a whole-number percentage (`Math.round`), e.g. `42%`. Show `0%` when no
  stations are shown.

When no stations match, show `#empty-state` (it has the `hidden` attribute);
hide it again when there are results.

---

## What we look at
- Does it work, and does it match the task descriptions?
- JavaScript: clear, readable code; data logic kept separate from DOM code; no
  repeated logic.
- CSS: flexbox / grid used well, responsive behaviour, good use of the
  provided custom properties.

## Submitting

Provide a ZIP with all files contained.

