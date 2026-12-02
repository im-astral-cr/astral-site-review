# Astral website, review build

Passphrase-protected review copy of the Astral website for IMSERV marketing.

Open: https://im-astral-cr.github.io/astral-site-review/

Every page is encrypted in the browser with a passphrase (AES-256-GCM, key derived with PBKDF2). The passphrase is asked for once per browser tab. Theme assets (CSS, JavaScript, screenshots) are served in the clear. Nothing here is indexed by search engines.

This repository holds only the exported build in `docs/`. The theme source, content and briefs live in the IMSERV Dropbox under `IMSERV/Astral Website/`, and the build is regenerated from there:

```
ASTRAL_PASS="..." node preview/export.mjs ~/astral-website/docs /astral-site-review
```

then commit and push `docs/`.
