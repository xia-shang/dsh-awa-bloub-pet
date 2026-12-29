# Third-party notices

## AwA.Bloub / Bloub

This plugin is an **independent, unofficial adaptation**. It is not part of the
[AwAUI/AwA.Bloub](https://github.com/AwAUI/AwA.Bloub) repository, the
[AwAUI](https://github.com/AwAUI/AwAUI) project, or the original
[meowsora/bloub](https://github.com/meowsora/bloub) project, and it is not
endorsed by or affiliated with their maintainers. The names **AwA.Bloub** and
**Bloub** are used only to identify the source of the design and parameters.

Source used for this adaptation:

- <https://github.com/AwAUI/AwA.Bloub>
- Commit inspected: `1d6bdb1` (2026-12-29)
- Original Bloub design, shapes, animation choreography, and shader models:
  Copyright (c) MeowSora (<https://github.com/meowsora/bloub>)
- AwA.Bloub copyright: Copyright (c) 2026 AwA.Bloub Contributors

### Code and data adapted from AwA.Bloub

`client.js` directly reuses or adapts the following material from AwA.Bloub:

- The SVG cubic-Bézier contour paths for **Cloud**, **Octopus**, **Ghost**, and
  **Squircle**, copied from
  `src/AwA.Bloub.Core/Catalog/BloubContours.cs` into `CONTOURS`.
- Shape defaults (signature color, `faceY`, `travelX`, `travelY`) from
  `src/AwA.Bloub.Core/Catalog/BloubShapes.cs` into `SHAPES`.
- Palette hex values from `src/AwA.Bloub.Core/Catalog/BloubColors.cs` into
  `COLORS`.
- Expression gaze angles, eye gap, and eye geometry from
  `src/AwA.Bloub.Core/Catalog/BloubExpressions.cs` into `FACES`.
- Idle and Work timing/choreography from
  `src/AwA.Bloub.Core/States/BuiltInStates.cs` into `sampleIdle` and
  `sampleWork`.
- One-shot gesture timing and pose curves from
  `src/AwA.Bloub.Core/States/BuiltInActions.cs` into `sampleAction` for
  `nod`, `tilt`, `hop`, `laugh`, `wink`, `startle`, and `stretch`.
- Easing, pulse, and wave formulas from
  `src/AwA.Bloub.Core/BloubMath.cs`.
- The radial profile sampling approach follows
  `src/AwA.Bloub.Core/Geometry/ShapeProfiles.cs` /
  `SilhouetteGeometry.cs`, reimplemented in JavaScript.
- `icon.svg` is generated from AwA.Bloub's Cloud contour.

The following are original to this plugin and are **not** copied from
AwA.Bloub: the Canvas 2D material renderers (fur fringe, holographic gradient,
LED matrix), the React UI and pointer/drag controller, CSS, pomodoro logic,
persistence, locale wiring, packaging, and tests.

### License and attribution

AwA.Bloub and the original Bloub design are distributed under the MIT License.
The MIT License permits reuse, modification, and redistribution provided the
copyright notice and permission notice are included in all copies or
substantial portions of the software. We retain that notice here, in
`licenses/AwA.Bloub.LICENSE`, and in the `client.js` source header.

This plugin's own code is distributed under the MIT License in `LICENSE`.
Because MIT is permissive, the combined work does not need to be placed under
a different license; the upstream notice must still travel with the adapted
material.

The upstream license text is reproduced below:

```text
MIT License

Copyright (c) 2026 AwA.Bloub Contributors
Original Bloub design, shapes, animation choreography, and shader models:
Copyright (c) MeowSora (https://github.com/meowsora/bloub)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

This plugin does not include code from `dsh-bloub-mood` or any other
logo-replacement plugin.
