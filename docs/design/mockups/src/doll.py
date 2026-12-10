"""Placeholder paper-doll shapes for Noor avatar mockups.
All shapes are simple SVG on a 400x600 canvas (2:3, same ratio as the real 1024x1536 layer PNGs).
They are NOT final art. Real art is made in ChatGPT, assembled in Canva.
Layers are drawn in the fixed z-order: skin, body, bottom, top, hair, headwear, accessory.
"""

SKINS = ["#F7DCC8", "#EBC29C", "#D7A374", "#B97E52", "#8E5B3A", "#5F3B27"]  # placeholders only
DEFAULT_SKIN = 2
LINE = "#7A7FA8"  # soft indigo-grey outline, hand-drawn feel

Z_ORDER = ["skin", "body", "bottom", "top", "hair", "headwear", "accessory"]

# ---- option catalogues (labels are placeholders; "NEW" = not drawn yet) ----
HAIR = [
    ("none", "No hair", False),
    ("side-swept-brown", "Side-swept brown", False),
    ("long-brown", "Long brown", False),
    ("bob-brown", "Bob brown", False),
    ("curly-puffs-brown", "Curly puffs", True),
    ("plaits-brown", "Plaits", True),
    ("short-black", "Short black", True),
]
HEAD = [
    ("none", "No headwear", False),
    ("kufi-cream-gold", "Cream kufi", False),
    ("kufi-white-blue", "White knitted kufi", False),
    ("hijab-lilac", "Lilac hijab", False),
    ("hijab-indigo", "Indigo hijab", True),
    ("hijab-cream", "Cream hijab", True),
]
TOP = [
    ("none", "Plain top", False),
    ("kurta-green-cream", "Light green kurta", False),
    ("kurta-indigo-gold", "Indigo kurta", True),
    ("kurta-gold-cream", "Gold kurta", True),
    ("hoodie-indigo", "Indigo hoodie", True),
    ("hoodie-cream", "Cream hoodie", True),
]
BOTTOM = [
    ("none", "Plain leggings", False),
    ("shalwar-green", "Light green shalwar", False),
    ("shalwar-indigo", "Indigo shalwar", True),
    ("shalwar-cream", "Cream shalwar", True),
    ("skirt-lilac", "Long lilac skirt", True),
    ("trousers-denim", "Soft blue trousers", True),
]
ACC = [
    ("none", "No extras", False),
    ("dupatta-green-cream", "Green sheer dupatta", False),
    ("dupatta-indigo-gold", "Indigo dupatta", True),
    ("glasses-round", "Round glasses", True),
    ("prayer-beads", "Prayer beads", True),
    ("star-brooch", "Star brooch", True),
]
SKIN_OPTS = [(f"skin-{i+1}", f"Skin tone {i+1}", i > 0) for i in range(6)]

CATALOG = {"skin": SKIN_OPTS, "hair": HAIR, "headwear": HEAD, "top": TOP, "bottom": BOTTOM, "accessory": ACC}

# colours for placeholder items
COL = {
    "green": "#CDE6CF", "cream": "#FBF3DC", "indigo": "#6670C4", "gold": "#F6CF6B", "lilac": "#D9CBF0",
    "blue": "#B7CDEB", "white": "#FFFFFF", "brown": "#6B4A3A", "black": "#3A3340",
}

def _p(d, fill, extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{LINE}" stroke-width="3" stroke-linejoin="round" {extra}/>'

def skin_layer(tone):
    c = SKINS[tone]
    return f'''<g id="skin">
<rect x="186" y="200" width="28" height="42" rx="10" fill="{c}" stroke="{LINE}" stroke-width="3"/>
<circle cx="200" cy="150" r="64" fill="{c}" stroke="{LINE}" stroke-width="3"/>
<circle cx="122" cy="384" r="16" fill="{c}" stroke="{LINE}" stroke-width="3"/>
<circle cx="278" cy="384" r="16" fill="{c}" stroke="{LINE}" stroke-width="3"/>
<ellipse cx="174" cy="556" rx="30" ry="14" fill="{c}" stroke="{LINE}" stroke-width="3"/>
<ellipse cx="226" cy="556" rx="30" ry="14" fill="{c}" stroke="{LINE}" stroke-width="3"/>
<circle cx="177" cy="152" r="6" fill="#3A3340"/><circle cx="223" cy="152" r="6" fill="#3A3340"/>
<circle cx="179" cy="150" r="2" fill="#fff"/><circle cx="225" cy="150" r="2" fill="#fff"/>
<path d="M186 180 Q200 194 214 180" fill="none" stroke="#9A5A55" stroke-width="4" stroke-linecap="round"/>
<circle cx="160" cy="174" r="9" fill="#F4A9A0" opacity=".45"/><circle cx="240" cy="174" r="9" fill="#F4A9A0" opacity=".45"/>
</g>'''

def body_layer():
    # white long-sleeve top and leggings (always dressed)
    return f'''<g id="body">
{_p("M150 236 Q200 222 250 236 L254 380 L146 380 Z", "#FFFFFF")}
{_p("M146 240 L112 252 L108 372 L134 376 L146 300 Z", "#FFFFFF")}
{_p("M254 240 L288 252 L292 372 L266 376 L254 300 Z", "#FFFFFF")}
{_p("M148 372 L252 372 L246 548 L206 548 L200 430 L194 548 L154 548 Z", "#F3F4FB")}
</g>'''

def bottom_layer(opt):
    if opt == "none":
        return '<g id="bottom"></g>'
    if opt.startswith("shalwar"):
        c = COL[opt.split("-")[1]]
        return f'<g id="bottom">{_p("M140 366 L260 366 L274 536 L214 546 L200 420 L186 546 L126 536 Z", c)}<path d="M126 528 L214 538 M186 538 L274 528" stroke="{LINE}" stroke-width="3" fill="none" opacity=".5"/></g>'
    if opt.startswith("skirt"):
        return f'<g id="bottom">{_p("M146 366 L254 366 L296 540 L104 540 Z", COL["lilac"])}</g>'
    if opt.startswith("trousers"):
        return f'<g id="bottom">{_p("M146 366 L254 366 L252 548 L208 548 L200 430 L192 548 L148 548 Z", COL["blue"])}</g>'
    return '<g id="bottom"></g>'

def top_layer(opt):
    if opt == "none":
        return '<g id="top"></g>'
    kind, col = opt.split("-")[0], opt.split("-")[1]
    c = COL[col]
    if kind == "kurta":
        trim = COL["gold"] if "gold" in opt and col == "indigo" else COL["cream"]
        if col == "gold":
            trim = COL["cream"]
        return f'''<g id="top">
{_p("M148 232 Q200 218 252 232 L274 270 L286 380 L262 384 L262 430 L138 430 L138 384 L114 380 L126 270 Z", c)}
<path d="M178 228 Q200 262 222 228" fill="none" stroke="{trim}" stroke-width="7" stroke-linecap="round"/>
<path d="M200 244 L200 300" stroke="{trim}" stroke-width="6" stroke-linecap="round"/>
<path d="M140 418 L260 418" stroke="{trim}" stroke-width="7" stroke-linecap="round"/>
</g>'''
    if kind == "hoodie":
        return f'''<g id="top">
{_p("M150 222 Q200 196 250 222 L250 238 Q200 262 150 238 Z", c)}
{_p("M146 238 Q200 226 254 238 L276 276 L290 384 L262 392 L262 392 L262 404 L138 404 L138 392 L110 384 L124 276 Z", c)}
<path d="M192 258 L190 306 M208 258 L210 306" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
<path d="M160 350 Q200 340 240 350 L236 384 L164 384 Z" fill="none" stroke="{LINE}" stroke-width="3"/>
</g>'''
    return '<g id="top"></g>'

def hair_layer(opt):
    h = COL["black"] if "black" in opt else COL["brown"]
    if opt == "none":
        return '<g id="hair"></g>'
    if opt.startswith("side-swept"):
        return f'<g id="hair">{_p("M134 150 Q132 84 200 80 Q268 84 266 150 Q250 112 214 108 Q176 120 150 128 Z", h)}</g>'
    if opt.startswith("long"):
        return f'<g id="hair">{_p("M132 160 Q128 82 200 78 Q272 82 268 160 L276 310 L246 300 L246 150 Q200 118 154 150 L154 300 L124 310 Z", h)}</g>'
    if opt.startswith("bob"):
        return f'<g id="hair">{_p("M130 168 Q126 82 200 78 Q274 82 270 168 L274 214 L240 210 L244 150 Q200 118 156 150 L160 210 L126 214 Z", h)}</g>'
    if opt.startswith("curly"):
        return f'<g id="hair">' + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{h}" stroke="{LINE}" stroke-width="3"/>' for x, y, r in [(150,110,30),(200,84,34),(250,110,30),(132,150,24),(268,150,24)]) + '</g>'
    if opt.startswith("plaits"):
        return f'<g id="hair">{_p("M134 150 Q132 84 200 80 Q268 84 266 150 Q230 112 200 112 Q170 112 134 150 Z", h)}' + "".join(f'<circle cx="{x}" cy="{y}" r="13" fill="{h}" stroke="{LINE}" stroke-width="3"/>' for x, y in [(142,180),(140,214),(138,248),(258,180),(260,214),(262,248)]) + '</g>'
    if opt.startswith("short"):
        return f'<g id="hair">{_p("M136 140 Q136 86 200 84 Q264 86 264 140 Q240 118 200 116 Q160 118 136 140 Z", h)}</g>'
    return '<g id="hair"></g>'

def head_layer(opt):
    if opt == "none":
        return '<g id="headwear"></g>'
    if opt.startswith("kufi-cream"):
        return f'''<g id="headwear">{_p("M144 112 Q146 62 200 60 Q254 62 256 112 Z", "#FBF3DC")}
<rect x="144" y="100" width="112" height="14" rx="7" fill="{COL['gold']}" stroke="{LINE}" stroke-width="3"/>
<path d="M200 76 l5 9 10 1 -7 7 2 10 -10 -5 -10 5 2 -10 -7 -7 10 -1z" fill="{COL['gold']}" opacity=".9"/></g>'''
    if opt.startswith("kufi-white"):
        return f'''<g id="headwear">{_p("M144 114 Q146 62 200 60 Q254 62 256 114 Z", "#FFFFFF")}
<rect x="144" y="102" width="112" height="14" rx="7" fill="#9DB6E4" stroke="{LINE}" stroke-width="3"/>
<path d="M160 90 L240 90 M164 78 L236 78" stroke="#DADDEB" stroke-width="3" stroke-dasharray="6 6"/></g>'''
    if opt.startswith("hijab"):
        col = {"lilac": COL["lilac"], "indigo": "#8A93D6", "cream": "#FBF3DC"}[opt.split("-")[1]]
        outer = "M120 160 Q116 60 200 54 Q284 60 280 160 L292 300 Q252 322 200 320 Q148 322 108 300 Z"
        inner = "M200 96 Q150 100 148 154 Q150 208 200 214 Q250 208 252 154 Q250 100 200 96 Z"
        return f'<g id="headwear"><path d="{outer} {inner}" fill="{col}" fill-rule="evenodd" stroke="{LINE}" stroke-width="3" stroke-linejoin="round"/></g>'
    return '<g id="headwear"></g>'

def acc_layer(opt):
    if opt == "none":
        return '<g id="accessory"></g>'
    if opt.startswith("dupatta"):
        c = "#CDE6CF" if "green" in opt else "#8A93D6"
        t = COL["cream"] if "green" in opt else COL["gold"]
        return f'''<g id="accessory" opacity=".82">{_p("M138 236 Q200 262 262 236 L286 300 L282 440 L256 440 L250 300 Q200 280 150 300 L144 440 L118 440 L114 300 Z", c)}
<path d="M118 434 L144 434 M256 434 L282 434" stroke="{t}" stroke-width="7" stroke-linecap="round"/></g>'''
    if opt.startswith("glasses"):
        return f'''<g id="accessory"><circle cx="177" cy="152" r="21" fill="#fff" fill-opacity=".25" stroke="#242C79" stroke-width="4"/>
<circle cx="223" cy="152" r="21" fill="#fff" fill-opacity=".25" stroke="#242C79" stroke-width="4"/>
<path d="M198 152 L202 152 M156 150 L138 146 M244 150 L262 146" stroke="#242C79" stroke-width="4" stroke-linecap="round"/></g>'''
    if opt.startswith("prayer"):
        pts = "".join(f'<circle cx="{200+58*__import__("math").cos(a)}" cy="{300+40*__import__("math").sin(a)}" r="6" fill="{COL["gold"]}" stroke="{LINE}" stroke-width="2"/>' for a in [0.25+i*0.28 for i in range(10)])
        return f'<g id="accessory">{pts}<circle cx="200" cy="344" r="9" fill="{COL["indigo"]}" stroke="{LINE}" stroke-width="2"/></g>'
    if opt.startswith("star-brooch"):
        return f'<g id="accessory"><path d="M236 276 l7 14 15 2 -11 10 3 15 -14 -8 -14 8 3 -15 -11 -10 15 -2z" fill="{COL["gold"]}" stroke="{LINE}" stroke-width="2.5" stroke-linejoin="round"/></g>'
    return '<g id="accessory"></g>'

def hides_hair(headwear):
    return headwear.startswith("hijab")

def doll(cfg, vb="0 0 400 600", extra="", width=None, height=None, only=None):
    """cfg: dict skin(int), hair, headwear, top, bottom, accessory (ids)."""
    layers = {
        "skin": skin_layer(cfg.get("skin", DEFAULT_SKIN)),
        "body": body_layer(),
        "bottom": bottom_layer(cfg.get("bottom", "none")),
        "top": top_layer(cfg.get("top", "none")),
        "hair": "" if hides_hair(cfg.get("headwear", "none")) else hair_layer(cfg.get("hair", "none")),
        "headwear": head_layer(cfg.get("headwear", "none")),
        "accessory": acc_layer(cfg.get("accessory", "none")),
    }
    inner = "".join(layers[k] for k in Z_ORDER if only is None or k in only)
    wh = (f' width="{width}"' if width else "") + (f' height="{height}"' if height else "")
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"{wh} {extra}>{inner}</svg>'

# thumbnail crops per layer (x y w h on the 400x600 canvas)
CROPS = {
    "skin": "110 40 180 240", "hair": "100 40 200 200", "headwear": "100 30 200 250",
    "top": "100 210 200 240", "bottom": "100 350 200 220", "accessory": "100 90 200 300",
}

def thumb(layer, opt_id, base_cfg, tone=None):
    cfg = dict(base_cfg)
    if layer == "skin":
        cfg["skin"] = int(opt_id.split("-")[1]) - 1
        cfg.update(hair="none", headwear="none", top="none", bottom="none", accessory="none")
        return doll(cfg, vb=CROPS[layer], only=["skin"])
    # show the item on a plain base so the tile shows what it is
    cfg2 = {"skin": cfg.get("skin", DEFAULT_SKIN), "hair": "none", "headwear": "none", "top": "none", "bottom": "none", "accessory": "none"}
    cfg2[layer] = opt_id
    only = {"hair": ["skin", "hair"], "headwear": ["skin", "headwear"], "top": ["body", "top"], "bottom": ["body", "bottom"], "accessory": ["skin", "body", "accessory"]}[layer]
    if layer == "hair":
        cfg2["headwear"] = "none"
    return doll(cfg2, vb=CROPS[layer], only=only)
