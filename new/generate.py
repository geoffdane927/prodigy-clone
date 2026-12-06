#!/usr/bin/env python3
"""Generate the complete Mathbound map tile + HUD asset pack into this directory.
Uses only Python's standard library. Run: py new/generate.py
All generated files stay together in new/.
"""
from pathlib import Path
from html import escape

OUT = Path(__file__).resolve().parent
OUT.mkdir(exist_ok=True)

def svg(name, body, w=128, h=128):
    data = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">
    <defs>
      <linearGradient id="shine" x2="0" y2="1"><stop stop-color="#ffffff" stop-opacity=".22"/><stop offset="1" stop-color="#000000" stop-opacity=".12"/></linearGradient>
      <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
    </defs>{body}</svg>'''
    (OUT / name).write_text(data, encoding="utf-8")

# Seamless 48px world tiles.
svg("tile_grass.svg", '''
<rect width="128" height="128" fill="#78a85c"/>
<path d="M0 24L128 6M0 82L128 65M22 0L8 128M90 0L78 128" stroke="#9ac778" opacity=".24" stroke-width="3"/>
<g fill="#d0e49a" opacity=".65"><circle cx="18" cy="18" r="2"/><circle cx="82" cy="33" r="2"/><circle cx="44" cy="91" r="2"/><circle cx="111" cy="108" r="2"/></g>
<rect width="128" height="128" fill="url(#shine)"/>''')
svg("tile_tall_grass.svg", '''
<rect width="128" height="128" fill="#548e4e"/>
<path d="M0 18Q30 5 58 20T128 14V128H0Z" fill="#397743"/>
<g stroke-linecap="round" stroke-width="5"><path d="M15 116Q9 66 25 27M34 120Q53 71 42 17M57 120Q48 72 73 29M78 121Q94 70 94 18M101 119Q113 72 119 34" stroke="#a8d477"/><path d="M7 120Q27 76 13 49M48 122Q28 73 31 42M69 122Q84 74 63 47M91 122Q78 80 84 52M116 122Q101 81 108 48" stroke="#d0e78d"/></g>
<g fill="#e1eea7"><circle cx="25" cy="27" r="3"/><circle cx="42" cy="17" r="3"/><circle cx="73" cy="29" r="3"/><circle cx="94" cy="18" r="3"/></g>''')
svg("tile_path.svg", '''
<rect width="128" height="128" fill="#b99a6d"/>
<path d="M0 28L128 12M0 91L128 74" stroke="#d7bd91" stroke-width="8" opacity=".45"/>
<g fill="#826a4e"><ellipse cx="22" cy="49" rx="9" ry="4"/><ellipse cx="91" cy="103" rx="12" ry="5"/><ellipse cx="109" cy="39" rx="6" ry="3"/></g>
<g fill="#e3c99b"><circle cx="52" cy="23" r="3"/><circle cx="70" cy="82" r="4"/><circle cx="17" cy="111" r="3"/></g>''')
svg("tile_water.svg", '''
<rect width="128" height="128" fill="#397f9a"/>
<path d="M-10 35Q18 19 45 35T100 35T155 35M-10 78Q18 62 45 78T100 78T155 78M-10 113Q18 97 45 113T100 113T155 113" fill="none" stroke="#8bd4d8" stroke-width="5" opacity=".7"/>
<path d="M18 12l18 0M76 56l22 0M35 96l17 0" stroke="#d4f2e9" stroke-width="3" stroke-linecap="round"/>''')
svg("tile_stone.svg", '''
<rect width="128" height="128" fill="#777d78"/>
<path d="M0 0H62L48 48H0ZM70 0H128V56L88 48ZM0 58L48 54L64 128H0ZM56 58L128 62V128H73Z" fill="#929991" stroke="#5c665f" stroke-width="4"/>
<path d="M12 17l24 0M87 18l22 0M17 88l28 0M87 91l24 0" stroke="#b7c0b5" stroke-width="3" opacity=".65"/>''')

# Cohesive parchment/wood HUD panels and meters.
svg("hud_panel.svg", '''
<rect x="4" y="5" width="120" height="118" rx="16" fill="#302b26" opacity=".25" filter="url(#shadow)"/>
<rect x="3" y="3" width="122" height="122" rx="15" fill="#6b4d32" stroke="#e3c58c" stroke-width="5"/>
<rect x="10" y="10" width="108" height="108" rx="10" fill="#f2e4c5" stroke="#3e3328" stroke-width="3"/>
<path d="M17 19H111M17 108H111" stroke="#c3a477" stroke-width="2"/>''')
svg("hud_health_frame.svg", '''
<rect x="3" y="5" width="250" height="34" rx="12" fill="#342c27" stroke="#e4c58e" stroke-width="4"/>
<rect x="10" y="12" width="236" height="20" rx="7" fill="#4c3832"/>
<path d="M14 15H242" stroke="#ffffff" opacity=".18" stroke-width="3"/>''',256,44)
svg("hud_health_fill.svg", '''
<rect x="2" y="2" width="252" height="24" rx="8" fill="#b52f3d"/>
<path d="M7 6H249" stroke="#ffb0a0" stroke-width="4" opacity=".5"/>''',256,28)
svg("hud_xp_frame.svg", '''
<rect x="3" y="5" width="250" height="26" rx="10" fill="#342c27" stroke="#e4c58e" stroke-width="4"/>
<rect x="10" y="12" width="236" height="12" rx="5" fill="#3c3833"/>''',256,36)
svg("hud_xp_fill.svg", '''
<rect x="2" y="2" width="252" height="20" rx="7" fill="#3f9caa"/>
<path d="M7 5H249" stroke="#b9f4ee" stroke-width="3" opacity=".55"/>''',256,24)
svg("hud_coin_badge.svg", '''
<circle cx="64" cy="64" r="53" fill="#7d5428" stroke="#f4d78d" stroke-width="7"/>
<circle cx="64" cy="64" r="42" fill="#e9b94e" stroke="#fff0ad" stroke-width="4"/>
<path d="M64 27L75 54L98 64L75 75L64 101L53 75L30 64L53 54Z" fill="#fff0ad"/>
<circle cx="64" cy="64" r="13" fill="#c98a32"/>''')
svg("hud_minimap_frame.svg", '''
<rect x="3" y="3" width="122" height="122" rx="13" fill="#4d3929" stroke="#e5c58c" stroke-width="5"/>
<rect x="11" y="11" width="106" height="106" rx="7" fill="#8bb36b" stroke="#2e4e35" stroke-width="3"/>
<path d="M22 83L47 63L65 74L91 35L107 48" fill="none" stroke="#e8d2a5" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="91" cy="35" r="7" fill="#b94d42" stroke="#fff0c8" stroke-width="3"/>''')

print(f"Generated {len(list(OUT.glob('*.svg')))} SVG assets in: {OUT}")
print("Tiles: grass, tall grass, path, water, stone. HUD: panel, health, XP, coin, minimap.")
