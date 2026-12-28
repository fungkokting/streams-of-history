# Streams of history

An interactive wall timeline from 4004 BC to 2026, with 16 parallel streams: the Bible and Church, Egypt, China, Rome, Southeast Asia and more. Modelled on Sebastian C. Adams' Synchronological Chart of 1871, redrawn from scratch.

## Run it

Open `index.html` in a browser. There is no build step and nothing to install. Fonts load from Google Fonts; without a connection the page uses fallback fonts.

## Use it

- Scroll or drag sideways to move through time. The panel shows what was happening in every stream in the year under the red line.
- Type a year (`221 BC`, `1492`) or a word (`Raffles`) in the search box.
- Use + and − to zoom.

## Edit the history

All the data is in the script in `index.html`. Negative years are BC.

- `P`: people and institutions in the Bible stream, as name, from, to, row, colour
- `L`: the streams. `s` holds periods (from, to, name, colour) and `e` holds events (year, text)
- `V`: the small drawings along the top
- `C`: the shortcut buttons

## About the dates

Early dates in the Bible stream follow Archbishop Ussher, as Adams did. The other streams use dates common among historians today, many approximate. The entries have not been checked one by one against sources.
