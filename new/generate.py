#!/usr/bin/env python3
"""Generate Mathbound's 2D pixel-art map/HUD pack with UbaNova-32.

Run: python new/generate.py
Optional: python new/generate.py --only tiles
Outputs remain in new/generated/. Model assets/runtime remain in new/ubanova-32/.
"""
from __future__ import annotations
import argparse, json, random, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MODEL_DIR = ROOT / "ubanova-32"
OUT = ROOT / "generated"
UPSCALE = 4

# Each asset has a role and camera specification. These constraints are injected
# into every prompt to stop the model drifting into isometric/3D board-game art.
CAMERA_RULE = (
    "STRICT STYLE: authentic flat 2D pixel art game asset, native 32 by 32 pixels, "
    "orthographic straight-down top-down view for world ground tiles, no camera angle, "
    "no perspective, no isometric view, no 3D, no extrusion, no bevel, no cast shadow, "
    "no realistic rendering, no gradients, no anti-aliasing, crisp square pixels, "
    "limited cohesive retro RPG palette. This is a flat sprite/texture, not a miniature object."
)
HUD_RULE = (
    "STRICT STYLE: authentic flat 2D pixel art user-interface icon, front-facing straight-on "
    "view, centered single readable symbol, native 32 by 32 pixels, transparent background, "
    "no perspective, no isometric view, no 3D, no extrusion, no bevel, no cast shadow, "
    "no gradients, no anti-aliasing, crisp square pixels, limited retro RPG palette."
)

ASSETS = [
    # Ground textures: explicitly describe a seamless overhead surface, not a raised tile.
    ("tile_grass", "tiles", "Seamless repeating overhead grass ground texture, evenly flat green turf, a few tiny light-green pixel flecks, fills entire square edge to edge, no objects."),
    ("tile_tall_grass", "tiles", "Seamless repeating overhead dense tall grass ground texture, flat dark-green ground covered in small distinct light-green grass blade tufts, fills entire square edge to edge, no objects."),
    ("tile_path", "tiles", "Seamless repeating overhead dirt footpath ground texture, flat warm tan soil with sparse tiny pebble pixels, fills entire square edge to edge, no objects."),
    ("tile_water", "tiles", "Seamless repeating overhead calm blue water surface texture, flat blue water with a few tiny cyan ripple pixels, fills entire square edge to edge, no shoreline."),
    ("tile_stone", "tiles", "Seamless repeating overhead flat grey stone floor texture, irregular small stone color patches on one level surface, no wall, no blocks, no raised edges."),
    # HUD icons: standalone sprites, never environmental tiles.
    ("icon_heart", "hud", "Single red pixel-art heart health icon."),
    ("icon_coin", "hud", "Single golden round coin with a simple star emblem, pixel-art game currency icon."),
    ("icon_xp", "hud", "Single cyan five-point star experience icon."),
    ("icon_map", "hud", "Single tiny parchment map with a green winding trail, pixel-art minimap icon."),
    ("icon_bag", "hud", "Single small brown adventurer inventory bag icon."),
    ("icon_pet", "hud", "Single friendly small green fantasy creature face, companion menu icon."),
]

def ensure_model():
    if not (MODEL_DIR / "infer32.py").exists():
        print("Cloning UbaNova-32 model runtime...")
        subprocess.run(["git", "clone", "--depth", "1",
                        "https://github.com/irhamuba/ubanova-32.git", str(MODEL_DIR)], check=True)
    if str(MODEL_DIR) not in sys.path:
        sys.path.insert(0, str(MODEL_DIR))

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--only", choices=("all", "tiles", "hud"), default="all")
    ap.add_argument("--seed", type=int, default=260612)
    ap.add_argument("--scale", type=int, default=UPSCALE, help="nearest-neighbor preview scale")
    ap.add_argument("--n", type=int, default=1, help="variants per asset")
    args = ap.parse_args()
    try:
        from PIL import Image
    except ImportError as e:
        raise SystemExit("Pillow is missing. Run new/install.bat first.") from e
    ensure_model()
    from infer32 import SpriteGenerator32

    OUT.mkdir(parents=True, exist_ok=True)
    generator = SpriteGenerator32()
    random.seed(args.seed)
    manifest = []
    for name, category, description in ASSETS:
        if args.only != "all" and category != args.only:
            continue
        prompt = description + " " + (CAMERA_RULE if category == "tiles" else HUD_RULE)
        # Filled named backgrounds make tile texture pixels opaque; HUD assets stay transparent.
        kwargs = {"n": args.n, "seed": random.randrange(1, 2**31 - 1)}
        if category == "tiles":
            kwargs.update(size=32, bg="dark green" if name in ("tile_grass", "tile_tall_grass") else
                          "tan" if name == "tile_path" else
                          "blue" if name == "tile_water" else "gray",
                          fill="high", detail="mid")
        else:
            kwargs.update(size=32, fill="high", detail="mid")
        print(f"Generating {name}: {description}")
        images = generator.generate(prompt, **kwargs)
        for i, image in enumerate(images):
            # The model's native output must remain 32x32; only nearest-neighbor previews are enlarged.
            if image.size != (32, 32):
                raise RuntimeError(f"{name}: expected 32x32 model output, got {image.size}")
            image = image.convert("RGBA")
            suffix = f"_{i+1}" if args.n > 1 else ""
            native = OUT / f"{name}{suffix}.png"
            image.save(native)
            if args.scale > 1:
                preview = image.resize((32 * args.scale, 32 * args.scale), Image.Resampling.NEAREST)
                preview.save(OUT / f"{name}{suffix}_{args.scale}x.png")
            manifest.append({"name": name + suffix, "category": category,
                             "native": native.name, "size": [32, 32],
                             "camera": "top-down-flat-2d" if category == "tiles" else "front-facing-2d"})
    (OUT / "manifest.json").write_text(json.dumps({
        "generator": "UbaNova-32", "native_size": [32, 32],
        "scaling": "nearest-neighbor only", "assets": manifest
    }, indent=2), encoding="utf-8")
    print(f"Done. Wrote {len(manifest)} native 32x32 sprites to {OUT}")

if __name__ == "__main__":
    main()
