# DIST.net development log

[Roadmap](ROADMAP.md) · [Limits](TODO.md) · [Changes](../../CHANGELOG.md)

## 31 December 2026 · First repository release

[Repeat the example](https://dist.net/cells/#signal) in a new browser tab.

1. Open Cells with **Analog** on. Leave A at 0.70, B at 0.20 and the weight of A at 65%.
2. The mixer gives **0.525**. Select **Quantum** and read the probability of measuring a 1.
3. Turn Quantum off. The output returns to **0.525**, with both original inputs intact.

### Result

For A = 0.70, B = 0.20 and 65% weight on A, the analog output was 0.525. Toggling Quantum changed the display to 53.9% and back to 0.525. Both Android packages matched the download checksums.

### How we checked

We ran the example in Chromium at 1440 × 900 and 390 × 836 pixels. The checks used desktop and phone-sized viewports on the same machine. We compared the source with the deployed files and verified all 300 entries in the complete ZIP using [SHA-256](../releases/v1.0.0.sha256).

The circuit and qubit run as browser simulations. Network mode connects compatible tabs in the same browser. The archive preserves the website’s existing downloads. The Android apps were not installed or tested on a device.
