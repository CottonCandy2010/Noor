# Noor design mockups

Mockups for the avatar builder (issue #8). Spec: `../avatar-builder.md`.

- Layout is 390 x 844 points (a common phone size).
- The pictures are made with **placeholder shapes**. They show layout, sizes and colours. They are **not final art**. Final art is made in ChatGPT and put together in Canva.
- Each `avatar-*.svg` holds one picture (base64 inside). They are the same pictures as the 2x PNG files (780 x 1688 for phone screens). The PNG files are not in this repo because the GitHub tool used to add them can only send text. Run the script below to make real PNGs.

## Make the pictures again

```bash
cd docs/design/mockups/src
python3 gen_avatar_mockups.py ..      # writes avatar-*.png in docs/design/mockups
python3 make_svg.py ..                # writes avatar-*.svg
```

Needs Python 3, Pillow (`pip install pillow`) and Google Chrome or Chromium. The script downloads the free Baloo Bhaijaan 2 font (SIL Open Font Licence) into `_build/`. Nunito must be installed on the computer (also free, OFL).

`src/doll.py` draws the placeholder doll, in the same seven-layer order as the spec.
