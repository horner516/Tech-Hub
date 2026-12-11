# Camera Framing Guide

A dependency-free local Tech Hub module. Enter lens-to-presenter distance (feet or meters) and focal length (mm) for an immediate wireframe. Compare an optical extender, choose B4 2/3″ or PL Super 35, set custom active sensor dimensions and aspect ratio or presenter height/headroom, and save each labeled guide as PNG or SVG.

The 108 ft Panasonic AK-UC4000 and XA20s×8.5 preset uses Fujinon's rounded 1.8° vertical angle at 170 mm and 16:9, not the bare Panasonic sensor width. The equivalent active width is approximately 9.50 mm because the camera accepts B4 lenses through its optics. B4 2/3″ uses 9.6 × 5.4 mm. PL Super 35 uses a representative 24.9 × 14.0 mm (ALEXA 35 4K 16:9), not a universal sensor size. Mount does not determine image dimensions. Custom uses the camera mode’s active width and height; aspect selects the largest centered crop that fits those dimensions. For planning, frame width = distance × active width / effective focal length; frame height = width / aspect ratio. No lens breathing, digital crop, image quality, or exposure simulation. Extender support depends on the specific lens.

References: [Fujinon XA20](https://www.fujifilm.com/us/en/business/cine-and-broadcast/portable-lens/23xa) [Canon 2/3″ image format](https://www.usa.canon.com/shop/p/canon-bctv-zoom-lens-kj20x8-2b-kts), [ARRI Super 35 image areas](https://www.arri.com/en/cine-systems/cine-cameras/legacy-cine-cameras/alexa-35), and [Panasonic AK-UC4000](https://na.panasonic.com/ns/238940_AK-UC4000_Brochure_2-21-2018.pdf).

From the repository root:
- `node --test services/camera-framing/tests/*.test.mjs`
- `node sdk/dev.cjs check services/camera-framing`
- `node sdk/dev.cjs serve services/camera-framing` (add `--viewer` to preview read-only access)
- `node sdk/dev.cjs pack services/camera-framing camera-framing-1.1.0-universal.zip`

For local installation, use **Tech Hub → Module Library → Testing & evaluation → Review module package** and reopen Tech Hub once. Requires host 1.0.1+. No configuration, device, network-client or data-file permissions. Verified with the SDK and Chromium at desktop and mobile widths: editable distance/focal length, extender, unit conversion, B4 and Super 35 dimensions, sensor crop, custom imaging format, invalid inputs, reset, and both exports. The ZIP was also reviewed, installed, and reopened through the Linux development host with each target platform’s manifest validation. Native desktop host installation still needs a Windows and macOS check; this is not an official catalog release.
