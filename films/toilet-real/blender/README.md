# Blender picture for the toilet film

`toilet_film.py` renders the picture of the film with Blender's Cycles renderer. Subtitles, labels, the transition and the sound are added by `../film.js` and `films/_kit/build.sh`.

It needs Blender as a Python module (`pip install bpy`, Python 3.11) and these free assets in one folder:

| path in the assets folder | source | licence |
|---|---|---|
| `chars/rocketbox_Male_Adult_08/` (Export/*.fbx, Textures/) | Microsoft Rocketbox | MIT |
| `anims/rocketbox/m_*.fbx` | Microsoft Rocketbox animations | MIT |
| `props/modern_bathroom_ccby/` | "Modern Bathroom" by dylanheyes (Sketchfab) | CC-BY-4.0 |
| `hdri/venice_sunset_1k.hdr` | Poly Haven | CC0 |

Run (frames go to `../frames/`):

    python -I toilet_film.py <assets> ../frames 1 1328 720x1280 4

About 8–12 seconds per frame on 4 CPU cores.
