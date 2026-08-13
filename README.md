# 爵爵子

Personal site for [爵爵子](https://github.com/nashorya) / [nashorya](https://github.com/nashorya). The site is one unfinished brushstroke: work sits as pauses along the ink, and the mark never quite completes (飞白).

Live: [https://nashorya.github.io](https://nashorya.github.io)

Hosted on **GitHub Pages**. This repository is the user site (`nashorya.github.io`), so there is no `base` path. A GitHub Actions workflow builds the Astro static output and deploys it with `configure-pages`, `upload-pages-artifact`, and `deploy-pages`. In the repository settings, Pages → Source should be **GitHub Actions**.

## Develop

Requires Node 22+ and pnpm.

```bash
pnpm install
pnpm dev
```

## Build

```bash
pnpm build
```

Static files land in `dist/`. `pnpm preview` serves that folder locally.

## Notes

- Astro 5, `output: 'static'`, `site: 'https://nashorya.github.io'`, `trailingSlash: 'always'`
- Journal entries live in `src/content/journal/` (content collections)
- Chinese type is a self-hosted subset of [Noto Serif SC](https://fonts.google.com/noto/specimen/Noto+Serif+SC) (SIL OFL); Latin uses Source Serif 4 and IBM Plex Mono
