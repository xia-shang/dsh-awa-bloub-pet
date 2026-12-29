English | [简体中文](README.zh-CN.md)

# Bloub desktop pet

A Bloub desktop pet that lives in the DeepSeek Harness (DSH) web interface: drag it around, click it for reactions, and let it keep you company while you focus. It naps during breaks and comes with a built-in 25/5 pomodoro timer.

The default look is a purple **Cloud** with the **Holo sticker** finish.

This plugin draws on the shapes, palette, expressions, and animation parameters of [AwA.Bloub](https://github.com/AwAUI/AwA.Bloub), rendered independently with the browser Canvas. It floats over DSH through the `shell.overlay` slot and **does not replace** DSH branding, logos, status icons, or any existing interface.

> **Project relationship**: This is an independent third-party plugin. It is not part of the official AwAUI / AwA.Bloub repositories and is not endorsed by their maintainers. The names `AwA.Bloub` and `Bloub` are used only to identify the source of the design. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the full source audit and license.

## How to use

- **Drag**: Hold and drag the pet anywhere within the interface. Its position is saved after you release it, and it keeps the same relative spot when the window is resized or toggled to fullscreen.
- **Click**: The pet plays a random gesture—hop, laugh, wink, nod, tilt, startle, or stretch—and shows a speech bubble. Repeated clicks also bring out hearts.
- **Right-click or the palette button at its top-right**: Open the palette to switch shape (Cloud / Octopus / Ghost / Squircle), finish (Plush / Flat / Holo sticker / LED matrix), and color.
- **Pomodoro**: Click the `25:00` chip below the pet to open the timer panel, then start a 25-minute focus session followed by a 5-minute break. During focus the pet works at a keyboard; during a break it gets sleepy.
- **Keyboard**: `Tab` focuses the pet, then `Enter` or `Space` triggers an interaction; `Esc` closes the palette.

The timer chip is always visible below the pet and shows the current phase's time and status. Clicking it opens the pomodoro panel directly.

## Pomodoro

- 25 minutes of focus and 5 minutes of rest. When focus finishes, the timer moves to "ready for a break"; press **Start break** to begin the 5-minute break. It does not auto-start.
- Start, pause, resume, and reset are supported, along with a daily count of completed pomodoros.
- Timing is based on timestamps rather than page ticks, so reloading or reopening the interface restores progress. If the timer expired while the page was closed, the next visit settles it and moves to the next phase.
- Reminders are reliable only while the DSH Web UI is open. The plugin sends no system notifications, plays no sound, and makes no network requests.

## Data & privacy

When the browser allows `localStorage`, state is stored in the current browser under the `dsh-awa-bloub-pet:v1` key prefix: pet position, appearance preferences, pomodoro progress, and whether the welcome tip has been seen. The plugin makes no network requests, does not read session content, and sends no data anywhere. Disabling or removing the plugin removes the pet immediately; the browser-local data remains so it can be restored if the plugin is enabled again.

## Install & remove

Install from npm:

```sh
dsh plugin --profile web add dsh-awa-bloub-pet
```

Or install directly from GitHub:

```sh
dsh plugin --profile web add github:xia-shang/dsh-awa-bloub-pet
```

Replace `web` with your profile name if you use a different profile. After installation, restart `dsh web` (or reload the Web UI once the plugin applies). The pet appears in the bottom-right corner; no new session is needed, and it is visible in new sessions too.

Repository: <https://github.com/xia-shang/dsh-awa-bloub-pet>

npm package: <https://www.npmjs.com/package/dsh-awa-bloub-pet>

You can also install the local directory through the DSH Plugin Manager. To remove the pet, disable the plugin row or remove the bundle.

## Implementation notes

- Uses the DSH Client `shell.overlay` slot. The overlay layer is click-through by default; only the pet, speech bubble, timer chip, and palette receive pointer events.
- No third-party runtime dependencies and no extra build step; `client.js` is the browser module.
- Shape contours use AwA.Bloub's 512-point radial profiles; gesture timing and phases reference its `BuiltInStates` / `BuiltInActions`.
- Materials are reimplemented for the Web: `Plush` uses layered fur strokes and gradients, `Sticker` uses a holographic gradient and die-cut border, and `Matrix` uses an LED dot grid with glowing eyes. They are not pixel-for-pixel ports of the GPU shaders.
- Respects the system "reduce motion" preference: idle breathing, hair sway, holographic shimmer, and cursor tracking stop, while click gestures and timer state changes still respond.
- Ships 4 shapes, 4 finishes, and 6 colors rather than AwA.Bloub's full 14 shapes / 11 colors / 4 finishes.

## Acknowledgements

Special thanks to these open-source projects:

- **[AwA.Bloub](https://github.com/AwAUI/AwA.Bloub)** for the complete Bloub silhouettes, palette, expressions, gesture choreography, and animation timing. This plugin's shapes and behavior parameters are learned and adapted directly from its source.
- **[Bloub](https://github.com/meowsora/bloub)** (MeowSora) for creating the expressive AI-agent character and the original shape design, animation choreography, and shader models. Without that design, this pet would not exist.

Thanks also to all upstream contributors and to DeepSeek Harness for the `shell.overlay` and other client extension points that let the pet exist as an independent floating layer without disturbing the native interface.

## Contributing

Issues and pull requests are welcome, in English or Chinese. Small fixes, documentation, and translation improvements are just as welcome as new features.

- **Bugs and feature requests**: open an issue describing what you expected, what actually happened, and how to reproduce it. If possible, include your DSH version, browser, and a screenshot or short recording.
- **Pull requests**: keep the change focused, explain the user-visible behavior, run `node --check client.js`, and verify the affected behavior in DSH before opening the PR. When visible text changes, update both `locale/en.json` and `locale/zh.json`; when behavior or usage changes, update both READMEs.
- **Code and assets**: only contribute work you have the right to share, and keep third-party attribution up to date in `THIRD_PARTY_NOTICES.md`.
- This is an independent plugin. Please report issues with this plugin in this project's issue tracker, not in the upstream AwA.Bloub repository.

## License

This plugin's code is MIT-licensed. The material copied or adapted from AwA.Bloub (and its upstream meowsora/bloub), along with the full license text and attribution, is listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [licenses/AwA.Bloub.LICENSE](licenses/AwA.Bloub.LICENSE).
