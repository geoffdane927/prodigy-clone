# Map tile + HUD generator

Run from the repository root:

```bash
python new/generate.py
```

The script uses only Python's standard library and writes every generated SVG into this same `new/` directory. It creates a cohesive set of world tiles (grass, tall grass, path, water, stone) and matching HUD assets (panel, health meter frame/fill, XP meter frame/fill, coin badge, minimap frame).

Re-run it whenever you want to regenerate the pack. The script does not overwrite game files.
