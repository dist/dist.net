<p align="center">
  <a href="https://dist.net/"><img src="docs/media/cover.jpg" width="1000" alt="DIST.net · Teddy Talks and the Cells signal experiment on two phones"></a>
</p>

<p align="center">
  <strong>What changes when you add one more cell?</strong><br>
  Trace a signal through a simulated circuit, then follow an idea from a short film to a working demo.
</p>

<p align="center">
  <a href="https://dist.net/"><img alt="Visit dist.net" src="https://img.shields.io/badge/visit-dist.net-277ac4?style=flat-square"></a>
  <a href="https://github.com/dist/dist.net/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/dist/dist.net?style=flat-square&amp;color=277ac4"></a>
  <a href="https://github.com/dist/dist.net/actions/workflows/site.yml"><img alt="Website checks" src="https://github.com/dist/dist.net/actions/workflows/site.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/dist/dist.net/releases/tag/v1.0.0"><img alt="26 pages" src="https://img.shields.io/badge/pages-26-44506a?style=flat-square"></a>
</p>

<p align="center">
  <strong><a href="https://dist.net/cells/#signal">Connect cells</a></strong> &nbsp; · &nbsp;
  <a href="#quick-start">Quick start</a> &nbsp; · &nbsp;
  <a href="https://github.com/dist/dist.net/releases">Releases</a> &nbsp; · &nbsp;
  <a href="CHANGELOG.md">Changelog</a> &nbsp; · &nbsp;
  <a href="docs/project/ROADMAP.md">Roadmap</a> &nbsp; · &nbsp;
  <a href="https://github.com/dist/dist.net/issues/new/choose">Feedback</a>
</p>

---

## What it is

In Cells, you can build a signal path one step at a time. Start with two inputs, mix them, then pass the result through a simulated qubit. The chart redraws as you change the circuit.

## Quick start

[**Connect cells →**](https://dist.net/cells/#signal)

1. Open Cells with **Analog** on. Leave A at 0.70, B at 0.20 and the weight of A at 65%.
2. The mixer gives **0.525**. Select **Quantum** and read the probability of measuring a 1.
3. Turn Quantum off. The output returns to **0.525**, with both original inputs intact.

## Screenshots

<p align="center">
  <a href="https://dist.net/"><img src="docs/media/screen-1.jpg" width="31%" alt="Teddy Talks"></a>
  <a href="https://dist.net/cells/#signal"><img src="docs/media/screen-2.jpg" width="31%" alt="Cells"></a>
  <a href="https://dist.net/the/#films"><img src="docs/media/screen-3.jpg" width="31%" alt="Film library"></a>
</p>

## Explore the website

| Open | What to try |
| --- | --- |
| [Cells](https://dist.net/cells/) | Mix, measure and send a signal between tabs. |
| [THE films](https://dist.net/the/#films) | Open a film and follow its link to the corresponding experiment. |
| [Canvas](https://dist.net/the/canvas/) | Pause, investigate a reference and return to the same frame. |
| [Selective undo](https://dist.net/the/reversible/) | Change the picture while keeping the other edits. |
| [Project library](https://dist.net/labs/the/) | Browse working examples, research and downloads. |
| [Blueprints](https://dist.net/blueprints/) | Read how DIST describes a repeatable experiment. |

## Run locally

[**Download the complete website**](https://github.com/dist/dist.net/releases/download/v1.0.0/dist.net-v1.0.0.zip) (898.1 MB) · [SHA-256](https://github.com/dist/dist.net/releases/download/v1.0.0/SHA256SUMS.txt) · [Release notes](https://github.com/dist/dist.net/releases/tag/v1.0.0)

Unzip the archive and run this command in the folder containing `public/`. All three sites use the same directory layout.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open [localhost:8000](http://127.0.0.1:8000/). The site uses root-relative paths, so opening the HTML files directly can break navigation. External links and services still need an internet connection.

The full ZIP includes 29 videos and two Android packages that stay outside Git history. To restore just those files in a clean v1.0.0 checkout, save the verified ZIP one directory above the repository and run `python tools/check.py --release v1.0.0 --restore ../dist.net-v1.0.0.zip`. The script checks each missing file before writing it. Existing files stay in place.

## Development

[Cells](public/cells/) uses [signal.js](public/assets/cells/signal.js). [THE](public/the/) holds the films page and interactive examples. [Labs](public/labs/) holds the extended library and the [download checksums](public/labs/downloads/SHA256SUMS.txt).

Run `python tools/check.py` in a source checkout with Python 3.9 or newer. It checks page titles, project links and referenced website sections. Run `python tools/check.py --release v1.0.0` on the full release tree to verify all 300 files.

| Project records | What you’ll find |
| --- | --- |
| [Roadmap](docs/project/ROADMAP.md) | Questions to investigate next |
| [Development log](docs/project/DEVLOG.md) | Steps, observations and scope of each check |
| [Known limits](docs/project/TODO.md) | Where the current example stops |
| [Contributing](CONTRIBUTING.md) | How to report a result or propose a change |
| [Release feed](https://github.com/dist/dist.net/releases.atom) | Versioned website downloads and notes |

## Questions and feedback

[Share an observation](https://github.com/dist/dist.net/issues/new?template=01-observation.yml) · [Report a problem](https://github.com/dist/dist.net/issues/new?template=02-bug.yml) · [Propose an experiment](https://github.com/dist/dist.net/issues/new?template=03-study.yml)

Existing license and credit notices stay with the files they cover. This release grants no additional license for the code, branding or media.

---

**DIST CORP** &nbsp; · &nbsp; [dist.org](https://github.com/dist/dist.org) · [dist.us](https://github.com/dist/dist.us) · [Development tracker](https://github.com/dist/development)
