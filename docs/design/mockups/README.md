# Noor design mockups

Mockups for the avatar builder (issue #8). Spec: `../avatar-builder.md`.

- Layout is 390 x 844 points (a common phone size).
- The pictures are made with **placeholder shapes**. They show layout, sizes and colours. They are **not final art**. Final art is made in ChatGPT and put together in Canva.
- Each `avatar-*.svg` holds one picture (base64 inside). They are the same pictures as the 2x PNG files (780 x 1688 for phone screens). The rendered PNGs are now in `docs/design/mockups/` alongside the SVGs.

## Make the pictures again

```bash
cd docs/design/mockups/src
python3 gen_avatar_mockups.py ..      # writes avatar-*.png in docs/design/mockups
python3 make_svg.py ..                # writes avatar-*.svg
```

Needs Python 3, Pillow (`pip install -r requirements.txt`, which installs Pillow==13.0.0) and Google Chrome or Chromium. The script downloads Baloo Bhaijaan 2 (SIL Open Font Licence) from a pinned google/fonts commit into `_build/` and checks its SHA-256. Nunito must be installed on the computer (also free, OFL).

`src/doll.py` draws the placeholder doll, in the same seven-layer order as the spec.
