# so-far
My gamification of life

A small personal tracker. You pick a few small steps. Each one gets boxes to check off, and the boxes come back fresh every Sunday. Everything you check adds to a total that never resets, drawn as a line that only goes up, and your level and traits rise with it. There are no streaks and no reminders.

For the harder stretches it has a one-minute breathing pacer (Take a minute), light weeks that ask for one box per step and still count as full, and an optional when and why on each step. The check-in can cover up to seven things, and once there are enough days the app lists what tends to go together in your own entries.

It also logs workouts: set by set or in rounds, with a rest timer, your best sets, the total weight you have lifted and a line for each lift. So far keeps your best week and best month, and every step has a page of its own.

For the moments you reach for an app you would rather not open, there is Instead of scrolling. Say what is behind the pull and it deals you something else: one of three short games, your own study cards, two minutes on the thing you have been putting off, a phone-down timer, or a link out to a podcast, music or the news. A one-time Shortcuts automation can put an "On purpose?" pause in front of the apps you pick and open So Far when the answer is no (the steps are in the app, under Steps). Arriving that way, this week's boxes sit at the top of Instead and can be checked right there. So far then shows what time of day the pull tends to show up, from what you log. It cannot read Screen Time. A second shortcut can keep a note of each time those apps open, and pasting that note into Steps adds an hour-by-hour chart of it.

It is a single web page that runs entirely on your own device.

- **Install:** open the site in Safari on an iPhone, choose Share, then Add to Home Screen. It opens like an app from there and works offline.
- **Your data:** everything you check is stored on the device. Nothing is sent anywhere.
- **Backups:** Steps → Your data has "Save a backup" and "Restore from a backup".
- **Updates:** when a newer version is published, the app says so and offers to load it.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app |
| `sw.js` | Offline support and update checks |
| `manifest.webmanifest`, `icons/` | App name and icon |
| `fonts/` | Bricolage Grotesque and Instrument Sans, under the SIL Open Font License (licence texts alongside) |
