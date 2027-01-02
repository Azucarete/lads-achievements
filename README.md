<div align="center">

<img src="icon-180.png" width="96" alt="Deepspace Achievement Atlas icon">

# Deepspace Achievement Atlas

**Every known Love and Deepspace achievement, hidden ones included: how to get it, what it gives and a checklist that remembers your progress.**

[![Publish](https://github.com/Azucarete/lads-achievements/actions/workflows/pages.yml/badge.svg)](https://github.com/Azucarete/lads-achievements/actions/workflows/pages.yml)
[![Web](https://img.shields.io/badge/web-azucarete.github.io%2Flads--achievements-575775?logo=githubpages&logoColor=white)](https://azucarete.github.io/lads-achievements/)
[![Achievements](https://img.shields.io/badge/achievements-512-c99b69)](https://azucarete.github.io/lads-achievements/achievements/)
[![Code: all rights reserved](https://img.shields.io/badge/code-all%20rights%20reserved-555)](LICENSE)
[![Version](https://img.shields.io/github/v/release/Azucarete/lads-achievements?color=2a6fdb)](https://github.com/Azucarete/lads-achievements/releases)

[**Open the site**](https://azucarete.github.io/lads-achievements/)

</div>

---

> Unofficial, free, non-commercial fan project. Not affiliated with, endorsed by or sponsored by Papergames or Infold Games.

## Screenshots

<p align="center"><img src="assets/screenshots/preview.png" width="900" alt="The start page and the list, on a computer and on a phone, in light and dark"></p>

<sub>Screenshots with made-up progress.</sub>

## What it does

- **The whole list:** 512 achievements in six categories, 74 of them hidden, each with its diamonds, titles, frames and other rewards.
- **No spoilers by default:** how to get a hidden one only shows if you ask.
- **Your checklist:** tick what you have. Ticking level III also ticks I and II, and it can be undone.
- **Fill it from a video:** record the Achievements screen in the game and the page reads it and ticks what you have. The video is read on your device and never uploaded.
- **Find anything:** search, and filter by category, by love interest or by what you are missing.
- **Take it with you:** a link or a backup file moves your progress to another browser or device.
- **Most diamonds first:** order the list by what you still have to earn.
- **Keep it as an app:** install it on a phone or a computer. It works without a connection and updates itself.
- **What's new:** the latest achievements by date, and how many arrived since your last visit.
- **Light, dark or automatic,** on computer, tablet and phone.

## How it works

- A **static site**: HTML, CSS and JavaScript, with no build step, hosted on GitHub Pages. The only library is [Tesseract.js](https://github.com/naptha/tesseract.js), served from this site and loaded only to read a video.
- Progress is stored **only in your browser**. No accounts, no cookies, no ads, and no code from other companies, which a Content Security Policy enforces. Visits are counted in total with [GoatCounter](https://www.goatcounter.com/help/privacy), and not if the browser asks not to be tracked. See [Legal and privacy](https://azucarete.github.io/lads-achievements/legal/).

## Where the data comes from

| Source | What we take | Licence |
|---|---|---|
| [Love and Deepspace Wiki](https://lads.wiki/wiki/Achievements) | English names, conditions, rewards and most icons | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [恋与深空WIKI](https://wiki.biligame.com/lysk/%E6%88%90%E5%B0%B1) | The full list, dates and the remaining icons | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
| [wiki.gg](https://loveanddeepspace.wiki.gg/wiki/Achievements) community | One tip | |
| The game itself | Names and amounts checked in the English version | |

Merged, translated and edited. Names marked on the site as our translation are not official yet.

## Help us

Know an official name or a diamond amount we are missing? Use **Tell us** on that achievement. Something wrong, or not available on your server? Tap its speech bubble. You can also [open an issue](https://github.com/Azucarete/lads-achievements/issues) or write to [@hallyucinando](https://x.com/hallyucinando) on X.

## Structure

```
index.html            Start page
achievements/         The list
legal/                Legal and privacy
404.html              Page not found
js/achievements.js    The data, one achievement per line (its fields are explained at the top)
js/                   start.js and common.js (every page), home.js, list.js, video.js (reads the video)
reader/               Tesseract.js 7 and its English data
css/site.css          The design
sw.js                 Lets it work without a connection (its file list is written when publishing)
manifest.webmanifest  Name and icons of the app, in app/
icons/ art/ font/     Reward icons, artwork and typeface
assets/               Screenshots for this README
.github/              Checks the list and publishes the site
```

To run it locally, from this folder:

```
python -m http.server 8737
```

Then open <http://localhost:8737>. Every change to `main` is published on its own. Never change or reuse an `id`: people's saved progress depends on it.

## Licence

The **code, the design and our own texts** are [all rights reserved](LICENSE): you can read them and use the site for free, but not copy or republish them without permission. The game's name, logo, characters, artwork, icons and texts belong to Papergames, Infold Games and their licensors, and this repository gives no permission to reuse them. The achievement list keeps the licences of its sources, so you can reuse it under their terms, the font is under the [SIL Open Font License](font/OFL.txt) and the text reader under the [Apache License 2.0](reader/LICENSE).

If you own something here and want it credited differently or removed, write to [@hallyucinando](https://x.com/hallyucinando) and it will be done.
