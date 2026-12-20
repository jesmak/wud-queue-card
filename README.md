# WUD Queue card

Home Assistant dashboard card for What's Up Docker's container updates, grouped by compose project, with an install
button on each row, and a queue that installs them one at a time with the WUD Queue integration.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/wud-queue-card/main/docs/images/waiting-light.png#gh-light-mode-only" width="400" alt="Four containers waiting for an update, a compose project's services grouped under its name with their old and new versions and an install button on each">
<img src="https://raw.githubusercontent.com/jesmak/wud-queue-card/main/docs/images/waiting-dark.png#gh-dark-mode-only" width="400" alt="Four containers waiting for an update, a compose project's services grouped under its name with their old and new versions and an install button on each">
<img src="https://raw.githubusercontent.com/jesmak/wud-queue-card/main/docs/images/queue-light.png#gh-light-mode-only" width="400" alt="A queue running, with a progress bar of four segments, one container updated, a group of services updating two of five, and two containers queued">
<img src="https://raw.githubusercontent.com/jesmak/wud-queue-card/main/docs/images/queue-dark.png#gh-dark-mode-only" width="400" alt="A queue running, with a progress bar of four segments, one container updated, a group of services updating two of five, and two containers queued">
</p>

## What is it?

A custom card for the containers [What's Up Docker](https://github.com/getwud/wud) (WUD) watches. It lists the
updates waiting, each with its installed and new version and a button that installs it, and the containers that are
already up to date, which open under them from a single line.

Containers are grouped by their compose project. Services of one project that run the same image, such as five
workers built on one Node image, are a single row and are installed together, so their lines in the compose file stay
in step. WUD's own container always comes last, since updating it restarts WUD in the middle of whatever else is
going on.

On its own, the card installs one row at a time and follows each install it starts. WUD itself reports no failures, so
the card works them out. An install that never starts, or one that ends with the container still on its old version,
is shown as failed on its row.

With the [WUD Queue](https://github.com/jesmak/wud_queue) integration, the card becomes the queue's dashboard. Its
buttons add rows to a queue in Home Assistant, which installs them one at a time even with the browser closed, stops
at the first failure, and fires events an automation can act on. "Update all" queues everything waiting, and every
open dashboard shows the same queue. The integration is optional. The card finds it by itself when it is installed.

## Installation

### With the Marketplace

1. Open Settings › Marketplace and search for WUD Queue card
2. Open it and choose Install
3. Refresh your browser

### Manual

1. Take `dist/wud-queue-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/wud-queue-card.js` and type JavaScript
4. Refresh your browser

For the queue, install the [WUD Queue](https://github.com/jesmak/wud_queue) integration as its README describes. The
card needs no setting for it.

### What WUD needs

The card reads the update entities WUD creates through MQTT discovery, so WUD needs its
[Home Assistant MQTT trigger](https://getwud.github.io/wud/configuration/triggers/homeassistant-mqtt/) with discovery
on, and Home Assistant needs the MQTT integration:

```yaml
environment:
  - WUD_TRIGGER_MQTT_HASS_URL=mqtt://homeassistant.local:1883
  - WUD_TRIGGER_MQTT_HASS_HASS_ENABLED=true
  - WUD_TRIGGER_MQTT_HASS_HASS_DISCOVERY=true
```

Leave `WUD_TRIGGER_MQTT_<name>_HASS_ENTITIES` at its default, `all`. In `summary` mode WUD makes a single sensor
instead of an update entity per container, and the card has nothing to show.

The install buttons work when WUD has a trigger that can update the container, such as its Docker or Docker Compose
trigger. Without one, WUD receives the install and does nothing. A container watched only, with its trigger left out
by `wud.trigger.exclude`, goes in `manual`, so its update is shown with no install button.

The card tells a finished install from a failed one by the container's new version, which WUD notices right away from
Docker's events. Keep `WUD_WATCHER_<name>_WATCHEVENTS` at its default, `true`. Without the events WUD sees the new
version only at its next scheduled watch, and until then the card shows an install that worked as failed.

## Options

| Name         | Type    | Description                                                                                                                                                                                           | Default                                   |
| ------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `type`       | string  | `custom:wud-queue-card`                                                                                                                                                                               | required                                  |
| `layout`     | string  | `full`, or `line` for a single row ([Line](#line))                                                                                                                                                    | `full`                                    |
| `read_only`  | boolean | No buttons, for a dashboard nobody touches, such as a kiosk. A row still opens its entity's dialog                                                                                                    | `false`                                   |
| `title`      | string  | Shown at the top of the card. Set to a space, or empty (`""`) in YAML, the card has none, and its status line takes the title's place beside the icon. Cleared in the editor, it is the default again | Docker containers, translated             |
| `icon_mode`  | string  | `auto` is the icon of the card's state (below). `custom` is `icon`, and no icon without one                                                                                                           | `custom` with an `icon`, otherwise `auto` |
| `icon`       | string  | An icon of your own, with `icon_mode: custom`                                                                                                                                                         |                                           |
| `icon_color` | boolean | Whether the icon takes the colour of the card's state                                                                                                                                                 | `true`                                    |
| `device`     | string  | The id of a WUD device, whose update entities the card shows                                                                                                                                          | every WUD update entity                   |
| `entities`   | list    | The update entities to show, instead of the card finding them                                                                                                                                         | found by the card                         |
| `exclude`    | list    | Update entities never shown, whether found or listed                                                                                                                                                  |                                           |
| `manual`     | list    | Update entities whose updates are made by hand. Their rows show the update with no install button, and the queue's Update all leaves them out                                                         |                                           |
| `when_quiet` | string  | What the card shows while nothing is waiting. `groups` is a row for each compose project, `tiles` is four tiles of what there is over a line that opens the list, `line` is that line alone           | `groups`                                  |
| `list_rows`  | number  | The list's greatest height in rows of a sections view, 1 or more, while the card's height follows its content ([Sizes](#sizes)). A longer list scrolls                                                | `4`                                       |

These are set in YAML only.

| Name             | Type    | Description                                                                                                                                                                                    | Default |
| ---------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `rows`           | number  | Holds the card to this many rows of a sections view, 5 or more, where there is no layout tab to do it, such as a masonry or panel view or a stack. Rows set in the layout tab are used instead |         |
| `height`         | number  | Holds the card to this many pixels instead, 312 or more, for a dashboard fitted by the pixel. `rows` is used instead when both are set                                                         |         |
| `hide_scrollbar` | boolean | Hides the list's scrollbar. The list still fades at the edge where it runs on                                                                                                                  | `false` |

Without `device` or `entities`, the card shows every update entity WUD has
made, from all its watchers. WUD makes a device per watcher, so `device` limits the card to one Docker host. The
visual editor picks the device by its name and stores its id.

## What it shows

Under the title, one line tells what is going on. It names the container being updated or the one that failed, or
says that the queue was stopped, how many are waiting for an update, that a container isn't running, or that
everything is up to date. Then comes
the list.

- **Waiting for an update.** One row per container, or per group of services that run the same image and are headed
  for the same version, with its installed and new version and an install button. Services on different tags of
  one image, such as two PostgreSQL versions, are rows of their own. A compose project with several rows is a panel
  with its name, and its up-to-date services are thin rows among the others, so the whole project is in view. Rows
  are in the order they would best be installed, WUD's own last.
- **Up to date.** The rest, grouped the same way, with their versions. A line under the list tells how many there are
  and opens them under the waiting rows.

A container that isn't running says so on its row, and while nothing else is going on, the status line and the icon
before the title warn of it.

Each WUD watcher is a Docker host of its own, and its projects are kept apart from the other hosts' even when they
share a name. When the card shows several watchers, each project's name is followed by its watcher's.

When nothing is waiting, `when_quiet` chooses what the card shows. By default each compose project has a row, and one
with several rows opens to them. With `tiles` the card shows how many containers and compose projects there are, how
many containers aren't running, and the age of the oldest installed image, over a line that opens the list. With
`line` it is that line alone.

The icon before the title tells the card's state at a glance, in the theme's colours. It is a check while nothing
waits, a warning while a container isn't running, an arrow while updates wait, a spinning one while something
installs, and a red alert after an install that failed. An `icon` of your own stays the same and only its colour tells
the state, and with `icon_color: false` the icon has no state's colour.

When containers listed in `entities` aren't found, or have no data right now, a line under the status says how many,
with their IDs behind its info button.

<img src="https://raw.githubusercontent.com/jesmak/wud-queue-card/main/docs/images/all-current-light.png#gh-light-mode-only" width="490" alt="A card with all containers up to date, a row for each compose project">
<img src="https://raw.githubusercontent.com/jesmak/wud-queue-card/main/docs/images/all-current-dark.png#gh-dark-mode-only" width="490" alt="A card with all containers up to date, a row for each compose project">

Clicking a row, or pressing Enter on it, opens its update entity's dialog.

## Installing updates

### Without the integration

The install button calls `update.install` on the row's update entities. A row of several services sends them all in
one call, and WUD installs them one after another. While anything is installing, the other buttons are locked, so
installs never pile up in WUD at once.

The row shows its progress while the card is open:

- **Updating**, from the moment the button is pressed. For a group of services, how many are done.
- **Updated**, with the version it moved from, once every container is on its new version.
- **Failed**, with the reason, when Home Assistant refuses to send the install, when WUD hasn't started it within a
  minute, or when it has finished but the container is still on its old version two minutes later. WUD's own log has
  the details. The install button comes back, so the row can be tried again. A row that gets its new version some
  other way meanwhile shows as updated after all.

An updated row stays among the waiting rows for ten minutes, or until an even newer version comes out, and then moves
to the up-to-date ones. The card remembers only the installs it started, and only until the page is reloaded. An
install started elsewhere, such as from Home Assistant's own update dialog, shows as updating while WUD runs it, but
its outcome isn't followed.

### With the WUD Queue integration

The install buttons add their rows to the queue instead, and stay usable while it runs. They pause while the queue
stops, while a row is being added, and while the integration starts up, so nothing goes around the queue. When the
queue refuses a row, Home Assistant's own notice says why. A thin bar under the title
has a segment for each row in the queue, and the rows show **Queued**, **Updating** or **Updated**. A failed row and
one left **Not installed** get their install button back, with the status in the row's icon, and a failed row shows
why under it. The button in the header does what fits the moment:

- **Update all** queues every row waiting.
- **Stop queue** lets the row being installed finish and leaves the rest.
- **Retry**, after a failure, queues the failed row and the ones that didn't run, and starts again.
- **Clear**, when everything queued is done, puts the finished rows away. The queue does it by itself ten minutes
  after it finishes. It also takes Retry's place when a failed run has nothing left to install, as when its
  containers have got their new versions some other way.

A row whose containers are on the versions the queue was installing shows as updated, even if the queue gave up on
it, as it can when WUD notices a new version late.

<img src="https://raw.githubusercontent.com/jesmak/wud-queue-card/main/docs/images/failed-light.png#gh-light-mode-only" width="490" alt="A queue stopped by a failure, the failed row red with the reason, the rows after it not installed, and Retry in the header">
<img src="https://raw.githubusercontent.com/jesmak/wud-queue-card/main/docs/images/failed-dark.png#gh-dark-mode-only" width="490" alt="A queue stopped by a failure, the failed row red with the reason, the rows after it not installed, and Retry in the header">

The queue's own README tells how it decides an install failed, and what its events carry.

## Line

<p>
<img src="https://raw.githubusercontent.com/jesmak/wud-queue-card/main/docs/images/line-light.png#gh-light-mode-only" width="400" alt="The line layout, one row saying which container is being updated, how far the queue is and the button that stops it">
<img src="https://raw.githubusercontent.com/jesmak/wud-queue-card/main/docs/images/line-dark.png#gh-dark-mode-only" width="400" alt="The line layout, one row saying which container is being updated, how far the queue is and the button that stops it">
</p>

`layout: line` is always one row of a sections view, six columns wide at least, with no title. It says the card's
status in words in the colour of its state, with the rest at its end. While all is up to date that is how many
containers there are and in how many compose projects, and otherwise which ones wait, how far the queue is, what a
failed run left undone or what isn't running. Where the words don't fit, counts that have an icon are shown as icons,
and on the narrowest card the rest is left out. The queue's button is at the end, as in the header of the full card,
and only its icon when its text would cut the status short. `when_quiet` and `list_rows` are not read, and the editor
leaves them out.

## Sizes

In a sections view the card takes 12 columns by default, which is also its greatest width, and at least 9. Below 400
pixels its padding is smaller.

The card's height follows its content, as long as nothing holds it. With updates waiting, the list grows to
`list_rows` rows of a sections view, four by default, and scrolls from there on. In a sections view the card always
ends on a whole row.

The card is held to a height by rows set in the layout tab of a sections view, five at least, or by `rows` where there
is no layout tab. Then it is that tall whatever it shows, and the list has the room the rest leaves. Outside a sections
view a row is 56 pixels with 8 pixels between two, so five rows are 312 pixels.

The header, the status line, the progress bar and the line of those up to date stay in view, and the list scrolls
between them.

A waiting row's versions sit beside its name, next to the install button, whenever every waiting row's name and
versions fit side by side on one line, and under the name otherwise.

<img src="https://raw.githubusercontent.com/jesmak/wud-queue-card/main/docs/images/narrow-light.png#gh-light-mode-only" width="250" alt="The queue on a narrow card, a group of services updating with its spinning icon and its long versions on a line of their own under its name">
<img src="https://raw.githubusercontent.com/jesmak/wud-queue-card/main/docs/images/narrow-dark.png#gh-dark-mode-only" width="250" alt="The queue on a narrow card, a group of services updating with its spinning icon and its long versions on a line of their own under its name">

## Upgrading from 1.x

A card with `height_mode`, `max_height`, `row_step` or `scroll_indicator` shows an error that names them until they are
removed.

- **`height_mode: max` with `max_height`** becomes `list_rows`, the list's greatest height in rows of 64 pixels. The
  card still follows its content.
- **`height_mode: fixed` with `height`** keeps its `height`, from 312 pixels up, once `height_mode` is removed. Rows in
  the layout tab of a sections view, or `rows` elsewhere, do the same in whole rows, where a row is 64 pixels less the
  last one's 8. A card that had `height: 440` is as tall with `rows: 7`.
- **`row_step`** has nothing in its place. The card ends on whole rows.
- **`scroll_indicator: fade`** becomes `hide_scrollbar: true`. The other two values have nothing in their place, as the
  list now always fades its edge and shows its scrollbar.

The waiting rows and the up-to-date ones are one list now. The waiting rows always show, and the up-to-date ones open
under them.

With nothing waiting, the card no longer shows a large check. Each compose project has a row of its own instead.
`when_quiet: tiles` shows the numbers the check had under it, and `when_quiet: line` the single line.

## Examples

### Every container WUD watches

```yaml
type: custom:wud-queue-card
```

### One Docker host, without the database

```yaml
type: custom:wud-queue-card
title: Media server
device: 4f1c0d2e9b7a4c3e8d6f5a1b2c3d4e5f
exclude:
  - update.wud_local_db
height: 400
```

The device's id is easiest to pick in the visual editor.

### A few chosen containers

```yaml
type: custom:wud-queue-card
title: Web
entities:
  - update.wud_local_shop_api
  - update.wud_local_shop_worker
  - update.wud_local_shop_db
```

## Data

The card reads the update entities WUD publishes over MQTT. It takes their installed and latest versions, whether an
install is running, and the attributes WUD adds to them, such as the compose project, service and image, the container's state in Docker and when its image was built. With the
integration it also reads the queue's sensor, which it finds in the entity registry by the integration's name. It
fetches nothing itself, and talks to WUD only through `update.install` or the queue's actions.

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code, such as
`en.json` and `fi.json`. To add a language, copy `en.json` to the new language's code, such as `sv.json`, and translate
the values. A file may name a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the
language alone (`pt.json`), and then to English. Nothing else needs changing. The card finds the file by itself and uses
it when Home Assistant is set to that language. A text left out falls back to English. Container, project and version
names come from WUD as they are.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/wud-queue-card.js`, which is
the file the Marketplace installs and is committed to the repository.

| Path                       | What it contains                                                                         |
| -------------------------- | ---------------------------------------------------------------------------------------- |
| `src/wud-queue-card.ts`    | The card itself                                                                          |
| `src/editor.ts`            | The visual editor                                                                        |
| `src/containers.ts`        | Reading WUD's update entities, grouping them, and following installs                     |
| `src/types.ts`             | The card's options and the shapes of what it shows                                       |
| `src/const.ts`             | The timings for following an install                                                     |
| `src/hass.ts`              | The few Home Assistant types the card needs                                              |
| `src/list-size.ts`         | The card's and its list's height, shared with the author's other cards                   |
| `src/look.ts`              | The header, the line and the scrolling list's look, shared with the author's other cards |
| `src/fade.ts`              | The fading edges of what scrolls, shared with the author's other cards                   |
| `src/localize/localize.ts` | Finding the viewer's language and its texts                                              |
| `scripts/build.mjs`        | The esbuild build                                                                        |
| `src/localize/languages/`  | The card's texts, one JSON file per language                                             |
| `docs/screenshots.json`    | The made-up data the README's screenshots are taken from                                 |
| `tests/`                   | Tests, run with vitest                                                                   |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/wud-queue-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/wud-queue-card?style=for-the-badge
[releases]: https://github.com/jesmak/wud-queue-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/wud-queue-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Default-green.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=wud-queue-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/wud-queue-card.svg?style=for-the-badge
