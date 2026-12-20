# Portfolio — Braxton Croley

Static dark-mode personal portfolio site. Zero dependencies: HTML, CSS, local fonts, and local motion scripts.

Live at: https://bcroley.github.io/portfolio-site/

## Local preview

From the repository root:

```bash
python3 -m http.server
```

Open [http://localhost:8000](http://localhost:8000).

## Deployment

GitHub Pages publishes this repository root. The workflow in [`.github/workflows/pages.yml`](.github/workflows/pages.yml) runs on pushes to `main` and on `workflow_dispatch`.

In the repository settings, set **Pages → Source** to **GitHub Actions** so those workflow runs can publish the site.
