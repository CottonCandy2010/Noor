#!/usr/bin/env python3
"""Builds Noor avatar builder mockups (HTML -> PNG with headless Chrome).
Layout is 390x844 (points). PNGs are rendered at 2x (780x1688) for sharpness.
Run:  python3 gen_avatar_mockups.py [outdir]
Needs: python3, google-chrome (or chromium). Placeholder shapes only: see doll.py.
"""
import hashlib, os, subprocess, sys, urllib.request, shutil
sys.path.insert(0, os.path.dirname(__file__))
import doll as D

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "mockups")
OUT = os.path.abspath(OUT)
BUILD = os.path.join(OUT, "_build")
os.makedirs(BUILD, exist_ok=True)

# --- font: Baloo Bhaijaan 2 (OFL). Pinned commit, not the main branch. ---
FONT_COMMIT = "d3d979f3d55ff92d8c696a63f337defb5c84f64e"
FONT_URL = (
    "https://github.com/google/fonts/raw/"
    + FONT_COMMIT
    + "/ofl/baloobhaijaan2/BalooBhaijaan2%5Bwght%5D.ttf"
)
FONT_SHA256 = "3e9f07fbc796c0ddcb3e6e0aa26f9c86741d9f5b7f5cb72f4ed3c06e55a19336"
FONT = os.path.join(BUILD, "BalooBhaijaan2.ttf")

def require_font_sha256(path):
    """Stop if the font file is missing or is not the pinned file."""
    if not os.path.isfile(path):
        sys.exit(f"error: Baloo Bhaijaan 2 is missing: {path}")
    digest = hashlib.sha256()
    with open(path, "rb") as handle:
        for chunk in iter(lambda: handle.read(65536), b""):
            digest.update(chunk)
    got = digest.hexdigest()
    if got != FONT_SHA256:
        sys.exit(
            "error: Baloo Bhaijaan 2 SHA-256 mismatch\n"
            f"  file     {path}\n"
            f"  expected {FONT_SHA256}\n"
            f"  got      {got}\n"
            f"  source   {FONT_URL}"
        )

if not os.path.exists(FONT):
    partial = FONT + ".partial"
    try:
        urllib.request.urlretrieve(FONT_URL, partial)
    except Exception as e:
        sys.exit(f"error: could not download Baloo Bhaijaan 2 from {FONT_URL}: {e}")
    require_font_sha256(partial)
    os.replace(partial, FONT)
require_font_sha256(FONT)

INDIGO, PRESSED, GOLD, DGOLD, GLOW, BG, TEXT = "#242C79", "#191F55", "#FED14B", "#F8B830", "#FEFAC2", "#FFFEF0", "#101436"
TINT, MID = "#E5E6EF", "#D3D5E4"
OKBG, OKFG, ERRBG, ERRFG, WARNBG = "#CFEAF7", "#0E4F6E", "#FBDCE4", "#8E1E45", "#FFF1C9"

ICON = {
 "back": '<path d="M15 5 L8 12 L15 19"/>',
 "speaker": '<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor"/><path d="M16 9 Q18.5 12 16 15 M18.5 6.5 Q23 12 18.5 17.5"/>',
 "undo": '<path d="M9 5 L4 10 L9 15"/><path d="M4 10 H14 A5 5 0 0 1 14 20 H8"/>',
 "redo": '<path d="M15 5 L20 10 L15 15"/><path d="M20 10 H10 A5 5 0 0 0 10 20 H16"/>',
 "dice": '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.5" fill="currentColor" stroke="none"/>',
 "star": '<path d="M12 3 L14.6 9 L21 9.6 L16.2 13.8 L17.6 20.2 L12 16.9 L6.4 20.2 L7.8 13.8 L3 9.6 L9.4 9 Z" fill="currentColor"/>',
 "tick": '<path d="M5 12.5 L10 17.5 L19 7"/>',
 "retry": '<path d="M19 12 A7 7 0 1 1 15 5.7"/><path d="M19 4 V9 H14"/>',
 "none": '<circle cx="12" cy="12" r="8"/><path d="M6.5 17.5 L17.5 6.5"/>',
 "bang": '<path d="M12 6 V13"/><circle cx="12" cy="17.5" r="1.2" fill="currentColor"/>',
 "chev_r": '<path d="M9 5 L16 12 L9 19"/>',
 "chev_l": '<path d="M15 5 L8 12 L15 19"/>',
 "bulb": '<path d="M9 18 H15 M10 21 H14 M12 3 A6 6 0 0 0 8 13.5 V15 H16 V13.5 A6 6 0 0 0 12 3Z"/>',
 "hide": '<path d="M3 12 Q12 4 21 12 Q12 20 3 12Z"/><path d="M5 5 L19 19"/>',
 # layer tabs
 "skin": '<path d="M12 3 C12 3 5 11 5 15 A7 7 0 0 0 19 15 C19 11 12 3 12 3Z"/>',
 "hair": '<path d="M5 20 V12 A7 7 0 0 1 19 12 V20"/><path d="M8 11 Q12 8 16 11"/>',
 "headwear": '<path d="M4 16 A8 8 0 0 1 20 16 Z"/><path d="M3 19.5 H21"/><path d="M12 5 V3"/>',
 "top": '<path d="M8 4 L3 8 L5.5 12 L8 11 V20 H16 V11 L18.5 12 L21 8 L16 4 Q12 8 8 4Z"/>',
 "bottom": '<path d="M7 3 H17 L18.5 21 H13.2 L12 10 L10.8 21 H5.5 Z"/>',
 "accessory": '<circle cx="7" cy="14" r="4"/><circle cx="17" cy="14" r="4"/><path d="M11 14 H13 M3 14 L4 8 M21 14 L20 8"/>',
}
def ic(name, size=28, color="currentColor", sw=2.4):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" style="color:{color}">{ICON[name]}</svg>'

TABS = ["skin", "hair", "headwear", "top", "bottom", "accessory"]
TAB_NAME = {"skin": "Skin", "hair": "Hair", "headwear": "Head", "top": "Top", "bottom": "Legs", "accessory": "Extras"}
TAB_NAME_912 = {"skin": "Skin tone", "hair": "Hair", "headwear": "Headwear", "top": "Top", "bottom": "Bottom", "accessory": "Accessories"}

CSS = f'''
@font-face {{ font-family:"Baloo Bhaijaan 2"; src:url("BalooBhaijaan2.ttf"); font-weight:400 800; }}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:#fff;font-family:"Nunito",sans-serif;color:{TEXT}}}
.phone{{width:390px;height:844px;position:relative;overflow:hidden;background:{BG};font-family:"Nunito",sans-serif}}
.h{{font-family:"Baloo Bhaijaan 2","Baloo 2",sans-serif;color:{INDIGO};line-height:1.05}}
.sb{{height:44px;display:flex;justify-content:space-between;align-items:center;padding:6px 28px 0;font-weight:800;font-size:16px;color:{TEXT}}}
.sb i{{display:inline-block;width:18px;height:10px;border:2px solid {TEXT};border-radius:3px;margin-left:6px}}
.abs{{position:absolute}}
.btn{{display:flex;align-items:center;justify-content:center;border-radius:999px;flex:none}}
.ind{{background:{INDIGO};color:{GOLD}}}
.sec{{background:{MID};border:2px solid {INDIGO};color:{INDIGO}}}
.stage{{position:absolute;border-radius:32px;overflow:hidden;background:radial-gradient(circle at 50% 38%,{GLOW} 0%,{BG} 48%,{TINT} 100%);border:2px solid {MID}}}
.stage svg.doll{{position:absolute;left:50%;transform:translateX(-50%)}}
.ground{{position:absolute;left:50%;transform:translateX(-50%);width:150px;height:16px;border-radius:50%;background:rgba(36,44,121,.12)}}
.tab{{width:56px;height:56px;border-radius:20px;background:{TINT};color:{INDIGO};display:flex;align-items:center;justify-content:center;position:relative;flex:none}}
.tab.sel{{background:{INDIGO};color:{GOLD}}}
.tab.sel.dot:after{{content:"";position:absolute;bottom:-9px;left:50%;margin-left:-5px;width:10px;height:10px;border-radius:5px;background:{INDIGO}}}
.tile{{background:{TINT};border-radius:22px;display:flex;align-items:center;justify-content:center;position:relative;border:4px solid transparent;overflow:visible}}
.tile.sel{{background:{GLOW};border-color:{INDIGO}}}
.tile .badge{{position:absolute;top:-10px;right:-10px;background:{INDIGO};color:{GOLD};border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid {BG}}}
.tile.err{{background:{ERRBG};border-color:{ERRFG};color:{ERRFG}}}
.tile.skel,.skel{{background:linear-gradient(100deg,{TINT} 30%,#F4F5FA 50%,{TINT} 70%)}}
.home{{position:absolute;bottom:8px;left:50%;margin-left:-67px;width:134px;height:5px;border-radius:3px;background:{TEXT}}}
.pill{{border-radius:999px;display:inline-flex;align-items:center;gap:8px}}
.tag{{position:absolute;left:6px;top:6px;font-size:13px}}
'''

def tile(layer, opt, sel, size, base, radius=22, err=False, skel=False, badge=26):
    oid, label, new = opt
    cls = "tile" + (" sel" if sel else "") + (" err" if err else "") + (" skel" if skel else "")
    if skel:
        inner = ""
    elif err:
        inner = ic("retry", int(size*0.4), ERRFG, 2.6)
    elif oid == "none":
        inner = ic("none", int(size*0.5), INDIGO, 2)
    else:
        inner = D.thumb(layer, oid, base).replace("<svg ", f'<svg width="{size-14}" height="{size-14}" ', 1)
    b = f'<div class="badge" style="width:{badge}px;height:{badge}px">{ic("tick", int(badge*0.7), GOLD, 3.4)}</div>' if sel and not skel else ""
    return f'<div class="{cls}" style="width:{size}px;height:{size}px;border-radius:{radius}px" role="radio" aria-checked="{str(sel).lower()}" aria-label="{label}">{inner}{b}</div>'

def statusbar():
    return '<div class="sb"><span>9:41</span><span><i></i></span></div>'

def stage(cfg, left, top, w, h, doll_h, extra="", doll_top=None):
    dt = int((h-doll_h)/2)-6 if doll_top is None else doll_top
    return f'<div class="stage" style="left:{left}px;top:{top}px;width:{w}px;height:{h}px"><div class="ground" style="bottom:{int(h*0.035)+0}px"></div>' \
           + D.doll(cfg, extra=f'class="doll" style="top:{dt}px;height:{doll_h}px"') + extra + '</div>'

def round_btn(icon, size, cls, label, style=""):
    return f'<div class="btn {cls}" style="width:{size}px;height:{size}px;{style}" role="button" aria-label="{label}">{ic(icon, int(size*0.5), "currentColor", 2.4)}</div>'

def bubble(text, left, top, w, arrow_left):
    return f'<div class="abs" style="left:{left}px;top:{top}px;width:{w}px;background:{INDIGO};color:#fff;border-radius:22px;padding:12px 16px;font-weight:800;font-size:20px;display:flex;gap:10px;align-items:center;z-index:5;box-shadow:0 6px 18px rgba(36,44,121,.35)">{ic("speaker",26,GOLD,2)}<span>{text}</span><div class="abs" style="left:{arrow_left}px;top:-9px;width:18px;height:18px;background:{INDIGO};transform:rotate(45deg);border-radius:3px"></div></div>'

# ---------------------------------------------------------------- 6-8
def screen_68(state="normal"):
    cfg = dict(skin=2, hair="long-brown", headwear="hijab-lilac", top="kurta-indigo-gold", bottom="shalwar-cream", accessory="none")
    layer = "headwear"; opts = D.HEAD
    sel_id = "hijab-lilac"
    if state == "firstrun":
        cfg = dict(skin=2, hair="none", headwear="none", top="none", bottom="none", accessory="none"); layer = "skin"; opts = D.SKIN_OPTS; sel_id = "skin-3"
    if state == "loading":
        layer = "skin"; opts = D.SKIN_OPTS; sel_id = "skin-3"
    sk = state == "loading"
    h = statusbar()
    h += '<div class="abs" style="left:16px;top:48px">' + round_btn("back", 56, "ind", "Back") + '</div>'
    h += '<div class="abs h" style="left:0;right:0;top:56px;text-align:center;font-size:32px;font-weight:800">My avatar</div>'
    h += '<div class="abs" style="right:16px;top:48px">' + round_btn("speaker", 56, "ind", "Hear instructions") + '</div>'
    extra = ""; dtop, dh = 52, 206
    if state == "normal":
        extra = f'<div class="abs pill" style="left:12px;top:12px;background:{TINT};color:{INDIGO};font-weight:800;font-size:20px;padding:8px 16px 8px 12px">{ic("hide",24,INDIGO,2.2)} Hair is under the hijab</div>'
    if state == "error":
        extra = f'<div class="abs" style="left:12px;right:12px;top:12px;background:{ERRBG};color:{ERRFG};border-radius:20px;padding:8px 12px;display:flex;align-items:center;gap:10px;font-weight:800;font-size:20px;line-height:1.1">{ic("bang",30,ERRFG,2.6)}<span>Could not load that one. Tap it to try again.</span></div>'
        dtop, dh = 62, 196
    if sk:
        h += f'<div class="stage" style="left:16px;top:112px;width:358px;height:272px"><div class="ground" style="bottom:10px"></div><div class="abs skel" style="left:127px;top:40px;width:104px;height:236px;border-radius:52px 52px 30px 30px"></div></div>'
    else:
        h += stage(cfg, 16, 112, 358, 272, dh, extra, doll_top=dtop)
    h += '<div class="abs" style="left:28px;top:318px">' + round_btn("undo", 56, "sec", "Undo") + '</div>'
    h += '<div class="abs" style="right:28px;top:318px">' + round_btn("dice", 56, "sec", "Surprise me") + '</div>'
    def tab68(t, sk=False):
        if sk:
            return '<div style="width:56px;display:flex;flex-direction:column;align-items:center;gap:4px"><div class="tab skel"></div><div class="skel" style="width:40px;height:18px;border-radius:9px"></div></div>'
        sel = t == layer
        return (f'<div style="width:56px;display:flex;flex-direction:column;align-items:center;gap:4px" role="tab" aria-selected="{str(sel).lower()}" aria-label="{TAB_NAME[t]}">'
                f'<div class="tab{" sel" if sel else ""}" style="width:56px;height:52px">{ic(t, 28, "currentColor", 2.2)}</div>'
                f'<div style="font-size:18px;line-height:22px;font-weight:800;color:{INDIGO};white-space:nowrap;{"text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:3px" if sel else ""}">{TAB_NAME[t]}</div></div>')
    tabs = "".join(tab68(t, sk) for t in TABS)
    h += f'<div class="abs" style="left:7px;top:392px;display:flex;gap:8px">{tabs}</div>'
    names = {"skin": "Skin", "hair": "Hair", "headwear": "Head", "top": "Top", "bottom": "Legs", "accessory": "Extras"}
    sel_label = dict((o[0], o[1]) for o in opts).get(sel_id, "")
    if sk:
        h += '<div class="abs skel" style="left:20px;top:482px;width:200px;height:30px;border-radius:15px"></div>'
    else:
        h += f'<div class="abs" style="left:20px;top:476px;right:20px;display:flex;align-items:baseline;gap:10px"><span class="h" style="font-size:26px;font-weight:800">{names[layer]}</span><span style="font-size:20px;font-weight:800;color:{TEXT}">{sel_label}</span></div>'
    tiles = ""
    for o in opts:
        tiles += tile(layer, o, (o[0] == sel_id) and not sk, 82, cfg, skel=sk, err=(state == "error" and o[0] == "hijab-indigo"))
    h += f'<div class="abs" style="left:16px;top:518px;width:358px;display:grid;grid-template-columns:repeat(4,82px);gap:10px 10px;justify-content:space-between">{tiles}</div>'
    if state == "loading":
        h += f'<div class="abs btn" style="left:16px;right:16px;top:712px;height:64px;background:#C9CAD3;color:{TEXT};font-family:\'Baloo Bhaijaan 2\';font-weight:700;font-size:24px">Loading…</div>'
        h += f'<div class="abs pill" style="left:92px;top:236px;background:{INDIGO};color:{GOLD};padding:10px 18px;font-weight:800;font-size:20px;z-index:4">{ic("star",22,GOLD,1)}{ic("star",26,GOLD,1)}{ic("star",22,GOLD,1)}&nbsp;Getting ready</div>'
    else:
        h += f'<div class="abs btn ind" style="left:16px;right:16px;top:712px;height:64px;color:#fff;font-family:\'Baloo Bhaijaan 2\';font-weight:700;font-size:24px;gap:10px">{ic("star",28,GOLD,1)} Save</div>'
    if state == "firstrun":
        h += f'<div class="abs" style="left:34px;top:488px;width:270px;background:{INDIGO};color:#fff;border-radius:22px;padding:10px 14px;font-weight:800;font-size:20px;display:flex;gap:10px;align-items:center;z-index:6;box-shadow:0 6px 18px rgba(36,44,121,.35)">{ic("speaker",26,GOLD,2)}<span>Pick your skin tone</span><div class="abs" style="left:34px;top:-8px;width:16px;height:16px;background:{INDIGO};transform:rotate(45deg)"></div></div>'
    h += '<div class="home"></div>'
    return f'<div class="phone">{h}</div>'

# ---------------------------------------------------------------- 3-5
def screen_35():
    cfg = dict(skin=2, hair="side-swept-brown", headwear="none", top="kurta-indigo-gold", bottom="shalwar-cream", accessory="none")
    layer = "skin"; opts = D.SKIN_OPTS; sel = "skin-3"
    h = statusbar()
    h += '<div class="abs" style="left:14px;top:48px">' + round_btn("back", 80, "ind", "Back") + '</div>'
    h += '<div class="abs" style="right:14px;top:48px">' + round_btn("speaker", 80, "ind", "Hear instructions") + '</div>'
    # logo star between
    h += f'<div class="abs btn" style="left:155px;top:56px;width:80px;height:64px;color:{GOLD};background:{INDIGO};border-radius:22px">{ic("star",44,GOLD,1)}</div>'
    h += stage(cfg, 14, 136, 362, 262, 244)
    h += '<div class="abs" style="left:26px;top:318px">' + round_btn("undo", 72, "sec", "Undo") + '</div>'
    h += '<div class="abs" style="right:26px;top:318px">' + round_btn("dice", 72, "sec", "Surprise me") + '</div>'
    # stepper
    dots = "".join(f'<div style="width:{14 if i==0 else 10}px;height:{14 if i==0 else 10}px;border-radius:50%;background:{INDIGO if i==0 else MID}"></div>' for i in range(6))
    h += f'<div class="abs" style="left:14px;top:408px;width:362px;height:80px;display:flex;align-items:center;justify-content:space-between">' \
         + round_btn("chev_l", 80, "sec", "Previous part", f"opacity:.45") \
         + f'<div style="display:flex;flex-direction:column;align-items:center;gap:8px"><div class="btn ind" style="width:84px;height:62px;border-radius:24px">{ic("skin",40,GOLD,2.2)}</div><div style="display:flex;gap:6px;align-items:center">{dots}</div></div>' \
         + round_btn("chev_r", 80, "ind", "Next part") + '</div>'
    tiles = "".join(tile(layer, o, o[0] == sel, 100, cfg, radius=28, badge=34) for o in opts)
    h += f'<div class="abs" style="left:14px;top:508px;width:362px;display:grid;grid-template-columns:repeat(3,100px);gap:10px 0;justify-content:space-between">{tiles}</div>'
    h += f'<div class="abs btn" style="left:14px;right:14px;top:736px;height:88px;background:{GOLD};color:{INDIGO}">{ic("tick",56,INDIGO,3.4)}</div>'
    h += '<div class="home"></div>'
    return f'<div class="phone">{h}</div>'

# ---------------------------------------------------------------- 9-12
def screen_912():
    cfg = dict(skin=3, hair="long-brown", headwear="none", top="hoodie-indigo", bottom="shalwar-cream", accessory="glasses-round")
    layer = "top"; opts = D.TOP; sel = "hoodie-indigo"
    h = statusbar()
    h += '<div class="abs" style="left:16px;top:48px">' + round_btn("back", 48, "ind", "Back") + '</div>'
    h += f'<div class="abs h" style="left:0;right:0;top:50px;text-align:center;font-size:28px;font-weight:800">Build your avatar</div>'
    h += '<div class="abs" style="right:16px;top:48px">' + round_btn("speaker", 48, "ind", "Hear instructions") + '</div>'
    summ_rows = [("Skin", "Tone 4"), ("Hair", "Long brown"), ("Head", "None"), ("Top", "Indigo hoodie"), ("Legs", "Cream shalwar"), ("Extras", "Round glasses")]
    rows = "".join(f'<div style="font-size:18px;line-height:1.1;margin-bottom:6px;color:{TEXT}"><b style="color:{INDIGO}">{a}:</b> {b}</div>' for a, b in summ_rows)
    btns = "".join(f'<div class="btn sec" style="width:48px;height:48px;{st}">{ic(i,24,"currentColor",2.4)}</div>' for i, st in [("undo", ""), ("redo", "opacity:.45"), ("dice", "")])
    st = f'<div class="stage" style="left:16px;top:104px;width:358px;height:276px"><div class="ground" style="bottom:10px;left:80px;width:120px"></div>' \
         + D.doll(cfg, extra='class="doll" style="top:14px;left:80px;height:248px;transform:translateX(-50%)"') \
         + f'<div class="abs" style="left:158px;top:12px;right:6px"><div class="h" style="font-size:22px;font-weight:800;margin-bottom:6px">Your look</div>{rows}</div>' \
         + f'<div class="abs" style="left:158px;bottom:10px;display:flex;gap:8px">{btns}</div></div>'
    h += st
    # tabs 52
    tabs = "".join(f'<div class="tab{" sel dot" if t==layer else ""}" style="width:52px;height:52px;border-radius:18px" role="tab" aria-label="{TAB_NAME_912[t]}">{ic(t,28,"currentColor",2.2)}</div>' for t in TABS)
    h += f'<div class="abs" style="left:16px;top:392px;width:358px;display:flex;justify-content:space-between">{tabs}</div>'
    h += f'<div class="abs" style="left:20px;top:458px;right:20px;display:flex;align-items:baseline;justify-content:space-between"><span class="h" style="font-size:26px;font-weight:800">Top</span><span style="font-size:18px;font-weight:700;color:{TEXT}">Choose 1 of 6</span></div>'
    cells = ""
    for o in opts:
        cells += f'<div style="width:104px;display:flex;flex-direction:column;align-items:center;gap:4px">{tile(layer, o, o[0]==sel, 92, cfg, radius=20, badge=26)}<span style="font-size:18px;line-height:1.1;font-weight:{800 if o[0]==sel else 600};text-align:center;color:{TEXT}">{o[1]}</span></div>'
    h += f'<div class="abs" style="left:16px;top:496px;width:358px;height:236px;overflow:hidden;display:grid;grid-template-columns:repeat(3,104px);gap:14px 0;justify-content:space-between;align-content:start">{cells}</div>'
    h += f'<div class="abs" style="left:0;right:0;top:696px;height:40px;background:linear-gradient(rgba(255,254,240,0),{BG})"></div>'
    h += f'<div class="abs pill" style="left:16px;top:728px;background:{WARNBG};color:{INDIGO};font-size:18px;font-weight:700;padding:6px 12px">{ic("bulb",22,INDIGO,2)} Idea: a look for Jumu\'ah. Just for fun.</div>'
    h += f'<div class="abs btn ind" style="left:16px;right:16px;top:770px;height:56px;color:#fff;font-family:\'Baloo Bhaijaan 2\';font-weight:700;font-size:20px;gap:10px">{ic("star",24,GOLD,1)} Save avatar</div>'
    h += '<div class="home" style="bottom:6px"></div>'
    return f'<div class="phone">{h}</div>'

# ---------------------------------------------------------------- success overlay (on 6-8)
def screen_saved():
    base = screen_68("normal")[:-6]  # drop closing div
    cfg = dict(skin=2, hair="long-brown", headwear="hijab-lilac", top="kurta-indigo-gold", bottom="shalwar-cream", accessory="none")
    ov = f'<div class="abs" style="left:0;top:0;right:0;bottom:0;background:rgba(16,20,54,.62);z-index:20"></div>'
    card = f'''<div class="abs" style="left:30px;right:30px;top:130px;height:540px;background:{BG};border-radius:36px;z-index:21;display:flex;flex-direction:column;align-items:center;padding-top:22px;border:4px solid {INDIGO}">
<div style="width:230px;height:240px;border-radius:50%;background:radial-gradient(circle,{GLOW} 0%,{BG} 70%);display:flex;justify-content:center;align-items:center">{D.doll(cfg, extra='height="226"')}</div>
<div class="btn" style="width:64px;height:64px;background:{OKBG};color:{OKFG};margin-top:-14px;border:3px solid {OKFG}">{ic("tick",38,OKFG,3.4)}</div>
<div class="h" style="font-size:32px;font-weight:800;margin-top:6px">Saved!</div>
<div style="font-size:20px;font-weight:700;margin-top:2px">Your avatar is ready.</div>
<div style="display:flex;flex-direction:column;gap:10px;width:280px;margin-top:14px">
<div class="btn ind" style="height:64px;color:#fff;font-family:'Baloo Bhaijaan 2';font-weight:700;font-size:24px">Done</div>
<div class="btn sec" style="height:56px;font-family:'Baloo Bhaijaan 2';font-weight:700;font-size:22px">Keep editing</div></div></div>'''
    return base + ov + card + '</div>'

# ---------------------------------------------------------------- options sheet
def wf_box(l, t, w, h, label="", fill=TINT, color=INDIGO, extra=""):
    return f'<div class="abs" style="left:{l}px;top:{t}px;width:{w}px;height:{h}px;background:{fill};border-radius:14px;color:{color};font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center;text-align:center;{extra}">{label}</div>'

def wf_phone(inner, title, sub, rec=False):
    ring = f"box-shadow:0 0 0 6px {INDIGO};" if rec else ""
    return f'<div style="display:flex;flex-direction:column;align-items:center;gap:10px"><div class="h" style="font-size:26px;font-weight:800">{title}</div><div class="phone" style="width:300px;height:560px;border-radius:30px;border:3px solid {INDIGO};{ring}">{inner}</div><div style="width:300px;font-size:15px;line-height:1.3;color:{TEXT}">{sub}</div></div>'

def options_sheet():
    dollc = lambda l, t, w, hh: f'<div class="abs" style="left:{l}px;top:{t}px;width:{w}px;height:{hh}px">' + D.doll(dict(skin=2, hair="long-brown", headwear="none", top="kurta-indigo-gold", bottom="shalwar-cream", accessory="none"), extra=f'height="{hh}"').replace("<svg ", f'<svg style="display:block;margin:auto" ', 1) + '</div>'
    # A
    a = wf_box(14, 14, 36, 36, "←", INDIGO, GOLD) + wf_box(70, 14, 160, 36, "My avatar", BG) + dollc(70, 56, 160, 232)
    a += wf_box(14, 300, 272, 40, "Tabs: skin · hair · head · top · legs · extras", MID)
    a += "".join(wf_box(14 + (i % 4) * 69, 350 + (i // 4) * 69, 62, 62, "", TINT) for i in range(8))
    a += wf_box(14, 500, 272, 44, "Save", INDIGO, "#fff")
    # B
    b = wf_box(14, 14, 36, 36, "←", INDIGO, GOLD) + dollc(75, 150, 150, 225)
    pos = [(116, 70), (216, 120), (226, 230), (216, 340), (116, 400), (18, 230)]
    pos = [(118, 50), (216, 110), (226, 230), (216, 350), (118, 410), (8, 230)]
    for i, (x, y) in enumerate(pos):
        b += wf_box(x, y, 64, 64, ["Skin", "Hair", "Head", "Top", "Legs", "Extras"][i], MID, extra="border-radius:50%;")
    b += wf_box(90, 500, 120, 44, "Pick…", INDIGO, "#fff")
    b += wf_box(8, 300, 66, 24, "options pop up", BG, extra="font-size:12px")
    # C
    c = wf_box(14, 14, 36, 36, "←", INDIGO, GOLD) + wf_box(230, 14, 56, 36, "1 / 6", BG) + dollc(70, 58, 160, 220)
    c += wf_box(14, 292, 272, 30, "Step: Skin tone", MID)
    c += "".join(wf_box(14 + i * 92, 334, 84, 84, "", TINT) for i in range(3))
    c += "".join(wf_box(14 + i * 92, 426, 84, 56, "", TINT) for i in range(3))
    c += wf_box(14, 496, 100, 44, "Back", MID) + wf_box(186, 496, 100, 44, "Next →", INDIGO, "#fff")
    html = f'''<div style="width:1080px;padding:26px 30px;background:{BG};font-family:Nunito">
<div class="h" style="font-size:34px;font-weight:800;margin-bottom:4px">Avatar builder: layout options</div>
<div style="font-size:17px;margin-bottom:18px;color:{TEXT}">Sketches only. The thick indigo ring marks the recommended option.</div>
<div style="display:flex;gap:30px;align-items:flex-start">
{wf_phone(a, "A. Avatar on top, tabs below", "Big avatar. Part tabs, then a grid of choices. Easy to find any part.", rec=True)}
{wf_phone(b, "B. Avatar in the middle", "Part buttons sit round the avatar. Choices pop up. Fun, but it is crowded on small phones.")}
{wf_phone(c, "C. Step by step", "One part at a time with Back and Next. Very calm. Slow for older children.")}
</div></div>'''
    return html

# ---------------------------------------------------------------- render
def wrap(body, w, h):
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body style="width:{w}px;height:{h}px">{body}</body></html>'

def render(name, body, w, h, scale=2):
    html = os.path.join(BUILD, name + ".html")
    open(html, "w").write(wrap(body, w, h))
    png = os.path.join(OUT, name + ".png")
    chrome = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chromium-browser")
    subprocess.run([chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--default-background-color=FFFFFFFF",
                    f"--force-device-scale-factor={scale}", f"--window-size={w},{h}", f"--screenshot={png}", "file://" + html],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("wrote", png)

if __name__ == "__main__":
    render("avatar-6-8", screen_68("normal"), 390, 844)
    render("avatar-3-5", screen_35(), 390, 844)
    render("avatar-9-12", screen_912(), 390, 844)
    # states sheet: 4 phones at 0.8 scale
    def sc(s, label):
        return f'<div style="display:flex;flex-direction:column;align-items:center;gap:8px"><div class="h" style="font-size:24px;font-weight:800">{label}</div><div style="width:312px;height:676px"><div style="transform:scale(.8);transform-origin:0 0">{s}</div></div></div>'
    sheet = f'<div style="padding:20px 24px;background:{BG};width:1380px;height:790px"><div style="display:flex;gap:24px">' + \
        sc(screen_68("firstrun"), "1. First time") + sc(screen_68("loading"), "2. Loading") + sc(screen_68("error"), "3. Layer error") + sc(screen_saved(), "4. Saved") + '</div></div>'
    render("avatar-states", sheet, 1380, 790, scale=2)
    render("avatar-options", options_sheet(), 1080, 800, scale=2)
