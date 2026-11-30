# Woke Watch

The effects of woke policy, by the numbers. A static website (open `index.html` in any browser) built from a small data pipeline. Every figure on the site links to its source.

The site criticises policies and ideas, not groups of people, parties or politicians. Each finding leads with its number and its effect on people, and comes with "the other side" where a credible counterpoint exists.

## Pages

```
index.html            Overview: one tile per finding, grouped Campus / Work / Gender / Crime / Media
academia.html         Campus: faculty viewpoint, speech climate, admissions, degree value
dei.html              DEI & Gender: training evidence, court rulings, state laws (map), youth gender medicine evidence
crime.html            Crime: the 2020 murder rise, voter reversals (Prop 36, Boudin recall), release cases
media.html            Media & Business: trust in news, newsroom makeup, Bud Light and Target
memorial.html         In Memoriam: documented cases tied to bail, pretrial release and women's sports
card.html             Share images: each overview tile as a square, portrait, story or link-preview card
assets/site.css       Shared look (colors, type, cards); see "Look" below
assets/common.js      Header, nav, region picker, state selector, map, memorial ticker
assets/tiles.js       The overview findings, shared by index.html and card.html
data/memoriam.json    HAND-EDITED: In Memoriam entries, one per person (see below)
data/                 everything else here is GENERATED: do not edit by hand
pipeline/
  sources/metrics.csv          figures, one row each, every row with a source link
  sources/state_policies.csv   US state-by-state policy status
  sources/academia.json        campus figures
  sources/regions.json         regions for the region picker and their dated policy items
  build.py                     validates everything and writes data/
.github/workflows/update-data.yml   rebuilds data/ when pipeline/ changes on main
```

## Look

Ink black, muted brick red (`--hot`), deep teal (`--teal`) and muted gold (`--hi`, for emphasis only, never for data) on white and a cool marble grey. Archivo (condensed) for headlines and figures, Source Serif 4 for reading text, IBM Plex Mono for labels, sources and chart text. All tokens are at the top of `assets/site.css`.

## Share images

`card.html` shows every overview tile in four formats. `card.html#<tile>-<format>` shows one card alone at its real size, for a screenshot at that viewport: `square` 1080×1080, `portrait` 1080×1350, `story` 1080×1920, `link` 1200×630 (for example `card.html#speech-portrait`). The cards read the same `assets/tiles.js` as the overview, so a shared image always matches the site.

The **Render share images** workflow (`.github/workflows/render-cards.yml`, script in `pipeline/render/`) turns every card into a JPEG in `share/<tile>-<format>.jpg` whenever the cards, styles or data change, and after each data build. It can also be run by hand from the Actions tab.

`assets/share.js` adds a **Share** button to each finding's detail panel and to `card.html`. On a phone it hands the image to the system share sheet, where Instagram appears as Story, Feed and Message (along with WhatsApp, X and the rest), and copies a caption with the source and site address first, since Instagram drops shared text. Browsers on computers can't pass files to Instagram, so there the panel offers the download instead.

## Region picker

The globe control in the header picks a region: United States, Canada, Australia, New Zealand or the European Union. Picking the EU shows the EU view first (country-by-country comparison), with a second menu for individual countries. The US state menu shows only when the United States is picked.

The detailed pages cover the United States. For any other region, a box under the header shows that region's sourced figures and lists what is not sourced yet. Region codes: `US`, `CAN`, `AUS`, `NZL`, `EU27`, and ISO 3166 alpha-3 codes for EU countries (`DEU`, `FRA`, ...).

To add a region figure, add a `metrics.csv` row with that region's code in `geo`. To add a dated policy event, add an item to `regions.json` with a `source_url`. Preferred sources: national statistics offices, Eurostat, OECD, the Reuters Institute, government statements and major newsrooms.

## Updating the data

```
pip install -r pipeline/requirements.txt
python pipeline/build.py      # refuses to build if a row is missing a source link
```

## Adding a figure

Add a row to `pipeline/sources/metrics.csv`:
`metric_id, geo, period, value, unit, label, source_name, source_url, retrieved, notes`.
`geo` is `US`, a two-letter state code, or a region code from above.

## Adding or removing an In Memoriam entry

Edit `data/memoriam.json` directly (GitHub's web editor is fine). Each person is one entry in `entries` with at least `name`, `date`, `line` and `source`; the notes at the top of the file list the optional fields. Follow the inclusion rules in the same file (confirmed death or injury, sourced claims, accused people described as charged until convicted, photos only with family permission).

The In Memoriam page, the name ticker and the Crime page read this file when they load, so a change shows as soon as it is committed. `build.py` only reads it (to copy it into the downloads) and never writes it; it rejects entries with no name, date, line or source link, or a photo without permission.

## Outputs

`data/wokewatch-data.js` (what the pages load), `data/json/`, `data/csv/`, `data/wokewatch.xlsx` and `data/wokewatch.sqlite` hold the same data.

Map shapes: us-atlas 3.0.1 (`data/geo-us.js`); d3 and topojson-client are vendored in `assets/vendor/` with their licenses.
