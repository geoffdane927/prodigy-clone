# Mathbound pixel-art generator (UbaNova-32)

This generator uses **UbaNova-32**, a text-to-image model made specifically for native 32×32 pixel-art game sprites.

## Windows 10

Requirements: Python 3.9+, Git for Windows, and internet access for the initial model/dependency download.

1. Run `install.bat`.
2. Run `generate.bat`.
3. Find generated PNGs in `generated/`.

Or use PowerShell:

```powershell
cd new
python -m pip install -r requirements.txt
git clone --depth 1 https://github.com/irhamuba/ubanova-32.git
python generate.py
```

The model weights are downloaded on first use. Inference automatically uses a supported NVIDIA CUDA GPU or CPU fallback.

## How the generator avoids the old 3D/isometric tile look

The generator has a semantic catalogue: every asset is defined by its role and a specific visual description. Ground tiles are prompted as **seamless, flat, straight-down overhead ground textures**. HUD assets are prompted separately as **front-facing flat UI icons**. Every prompt explicitly forbids perspective, isometric view, 3D, extrusion, bevels, cast shadows, gradients and anti-aliasing.

- Native output is 32×32 RGBA PNG.
- Enlarged previews use nearest-neighbor scaling only.
- The same script generates both categories into this directory.
- `--only tiles` or `--only hud` selects a category.
- `--n 3` creates three variations per asset.
- `--seed 123` selects a repeatable sampling seed.

Examples:

```powershell
python generate.py --only tiles --n 2
python generate.py --only hud
```

## Included asset definitions

**Map:** grass, tall grass, dirt path, water, stone.

**HUD:** heart, coin, XP star, map, inventory bag, pet icon.

## Model limitations

UbaNova-32 generates individual 32×32 sprites, not complete screens or large tilemaps. The script deliberately generates each tile/icon separately instead of asking the model to invent an entire scene. A prompt cannot mathematically guarantee seamless tile edges, so inspect generated tile edges before using them in a repeating map. The current generator writes a manifest and previews; it does not replace the live game's drawing code automatically.

Model: [UbaNova-32 on Hugging Face](https://huggingface.co/ubanova/UbaNova-32) · [Official source](https://github.com/irhamuba/ubanova-32)

Keep UbaNova-32's Apache-2.0 license and attribution/NOTICE when redistributing its runtime or weights.
