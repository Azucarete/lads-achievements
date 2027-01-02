# Changelog

All notable changes to this project are written here.
Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions follow [SemVer](https://semver.org/).

## [1.6.0] - 2027-01-02

### Changed
- Much smoother on phones: changing filters, opening windows and switching to dark no longer freeze the page.
- Windows and messages appear softly.
- On a phone, a dot on “What’s new” tells that there is something new, and the legal page has a button to the list.
- The legal page has no gaps, and credits every source.

### Fixed
- Undoing a loaded backup also brings back the names you had changed.

## [1.5.1] - 2027-01-02

### Fixed
- The installed app could stay on an old version. It now compares its version with the newest one when opening, when coming back and every hour, and offers an “Update” button if you are in the middle of something.

### Changed
- Updates only download what has changed, and are checked before they are used.
- The version is shown at the bottom of every page.

## [1.5.0] - 2027-01-02

### Added
- Visits are counted in total with GoatCounter: no cookies, nothing of your list, and not if your browser asks not to be tracked.

## [1.4.1] - 2027-01-02

### Changed
- The code, the design and our own texts are now all rights reserved instead of MIT. The achievement list keeps the licences of its sources.
- Legal and privacy says what can be reused and who to ask about privacy.

### Security
- The site no longer works inside other people’s pages: it shows a link to the real one.
- Links with an absurdly long progress are rejected.
- Private channel to report security problems (SECURITY.md).

## [1.4.0] - 2027-01-02

### Added
- A speech bubble on every achievement to tell us that it cannot be done on your server, or that its name, reward or explanation is wrong.

## [1.3.3] - 2027-01-02

### Fixed
- In "To do" and "Done", what you tick or untick now leaves the list by itself, with a way to undo it.
- If a search finds something that your filters hide, the page says so and shows it with one tap.
- On a phone, the results of a search were pushed off the screen by the boxes above the list. Now they come first.
- The search ignores quotes, accents and other signs: "His Name" with its quotes found nothing.

## [1.3.2] - 2027-01-02

### Changed
- "His Name" now says that it may only work on the Chinese server, and how to get it is clearer.

## [1.3.1] - 2027-01-02

### Changed
- "Order" sits on the right, in line with the list, instead of floating in the middle.

## [1.3.0] - 2027-01-01

### Added
- Order the list by the diamonds you still have to earn.
- Every Monday the project compares itself with the Chinese wiki and opens an issue if there are new achievements.

## [1.2.2] - 2027-01-01

### Changed
- The steps to keep it as an app open in their own window, and a phone sees its own steps first.

### Fixed
- After an update, a browser could show the new page with the old design.
- The video reader could take one level of a series for another, such as Building Blocks III for IV.

## [1.2.1] - 2027-01-01

### Fixed
- "Save backup" opened a page of text on some phones. Now it opens the share menu there, and always downloads a file elsewhere.

## [1.2.0] - 2027-01-01

### Added
- Install it as an app on Android, iPhone, iPad or a computer, with the steps on the start page.
- Works without a connection, and updates itself when there is a new version.

## [1.1.1] - 2027-01-01

### Added
- While a video is read, the bar always moves, says what it is doing and how long is left.
- Achievements the video reader could not read are listed by name at the end, so nobody has to hunt for them.

### Fixed
- The video reader missed a few unlocked achievements: a crown taken for the GO button, very short descriptions and runs of almost equal names.

## [1.1.0] - 2027-01-01

### Added
- Fill the list from a screen recording of the game, on a phone or a computer. The video is read in the browser and never uploaded.
- Clear notice that progress stays on each device, and a window with the ways to move it.

### Security
- Content Security Policy on every page: only this site's own files can run or load.
- Backup files over 1 MB are rejected, and the publishing actions are pinned to exact versions.

## [1.0.0] - 2027-01-01

First public version.

### Added
- 512 achievements, 74 of them hidden, up to the third anniversary, each with how to get it and everything it gives.
- Checklist saved in the browser, with a link and a backup file to move it to another device.
- Search and filters by category, love interest and status.
- Window with the latest additions, and another with every hidden achievement.
- Ways to send us an official name or a diamond amount that is still unconfirmed.
- Light, dark and automatic colours.
