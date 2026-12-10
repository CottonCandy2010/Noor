#!/usr/bin/env python3
"""Sheet for the Security follow-up: Start again (6.6) and parent-only Delete all data (6.7).
Reuses the placeholder doll and styles from gen_avatar_mockups.py.
Run: python3 gen_reset_mockup.py [outdir]   -> avatar-reset-delete.png
"""
import os, sys, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import doll as D
import gen_avatar_mockups as G

OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), ".."))
BUILD = os.path.join(OUT, "_build"); os.makedirs(BUILD, exist_ok=True)
shutil.copy(os.path.join("/workspace/noor-avatar-builder/out/_build", "BalooBhaijaan2.ttf"), os.path.join(BUILD, "BalooBhaijaan2.ttf")) if os.path.exists("/workspace/noor-avatar-builder/out/_build/BalooBhaijaan2.ttf") else None

G.ICON["reset"] = '<path d="M5 12 A7 7 0 1 0 7.6 6.5"/><path d="M5 4 V9 H10"/>'
G.ICON["trash"] = '<path d="M5 7 H19 M9 7 V4.5 H15 V7 M7 7 L8 20 H16 L17 7"/>'
G.ICON["lock"] = '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8 10.5 V8 A4 4 0 0 1 16 8 V10.5"/>'
I, GOLD, BG, TEXT, TINT, MID = G.INDIGO, G.GOLD, G.BG, G.TEXT, G.TINT, G.MID
OKBG, OKFG, ERRBG, ERRFG = G.OKBG, G.OKFG, G.ERRBG, G.ERRFG
DANGER = "#8E1E45"
ic = G.ic

DRESSED = dict(skin=2, hair="long-brown", headwear="hijab-lilac", top="kurta-indigo-gold", bottom="shalwar-cream", accessory="none")
DEFAULT = dict(skin=2, hair="none", headwear="none", top="none", bottom="none", accessory="none")

def header(title="My avatar"):
    h = G.statusbar()
    h += '<div class="abs" style="left:16px;top:48px">' + G.round_btn("back", 56, "ind", "Back") + '</div>'
    h += f'<div class="abs h" style="left:0;right:0;top:56px;text-align:center;font-size:32px;font-weight:800">{title}</div>'
    h += '<div class="abs" style="right:16px;top:48px">' + G.round_btn("speaker", 56, "ind", "Hear instructions") + '</div>'
    return h

def pill_btn(text, left, top, w, hgt, kind, size=22, icon=None):
    if kind == "sec":
        st = f"background:{MID};border:2px solid {I};color:{I}"
    elif kind == "danger":
        st = f"background:{DANGER};color:#fff"
    else:
        st = f"background:{I};color:#fff"
    ico = ic(icon, int(size*1.2), "currentColor", 2.4) if icon else ""
    return f'<div class="abs btn" style="left:{left}px;top:{top}px;width:{w}px;height:{hgt}px;{st};font-family:\'Baloo Bhaijaan 2\';font-weight:700;font-size:{size}px;gap:8px">{ico}{text}</div>'

def dim():
    return '<div class="abs" style="left:0;top:0;right:0;bottom:0;background:rgba(16,20,54,.62);z-index:20"></div>'

def base_builder(show_reset=True):
    h = header()
    chip = f'<div class="abs pill" style="left:12px;top:12px;background:{TINT};color:{I};font-weight:800;font-size:20px;padding:8px 16px 8px 12px">{ic("hide",24,I,2.2)} Hair is under the hijab</div>'
    h += G.stage(DRESSED, 16, 112, 358, 272, 196, chip, doll_top=62)
    if show_reset:
        h += '<div class="abs" style="right:28px;top:124px">' + G.round_btn("reset", 56, "sec", "Start again") + '</div>'
    h += '<div class="abs" style="left:28px;top:318px">' + G.round_btn("undo", 56, "sec", "Undo") + '</div>'
    h += '<div class="abs" style="right:28px;top:318px">' + G.round_btn("dice", 56, "sec", "Surprise me") + '</div>'
    def tab68(t):
        sel = t == "headwear"
        return (f'<div style="width:56px;display:flex;flex-direction:column;align-items:center;gap:4px">'
                f'<div class="tab{" sel" if sel else ""}" style="width:56px;height:52px">{ic(t, 28, "currentColor", 2.2)}</div>'
                f'<div style="font-size:18px;line-height:22px;font-weight:800;color:{I};white-space:nowrap;{"text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:3px" if sel else ""}">{G.TAB_NAME[t]}</div></div>')
    tabs = "".join(tab68(t) for t in G.TABS)
    h += f'<div class="abs" style="left:7px;top:392px;display:flex;gap:8px">{tabs}</div>'
    h += f'<div class="abs" style="left:20px;top:476px;display:flex;align-items:baseline;gap:10px"><span class="h" style="font-size:26px;font-weight:800">Head</span><span style="font-size:20px;font-weight:800">Lilac hijab</span></div>'
    tiles = "".join(G.tile("headwear", o, o[0] == "hijab-lilac", 82, DRESSED) for o in D.HEAD)
    h += f'<div class="abs" style="left:16px;top:518px;width:358px;display:grid;grid-template-columns:repeat(4,82px);gap:10px;justify-content:space-between">{tiles}</div>'
    h += f'<div class="abs btn ind" style="left:16px;right:16px;top:712px;height:64px;color:#fff;font-family:\'Baloo Bhaijaan 2\';font-weight:700;font-size:24px;gap:10px">{ic("star",28,GOLD,1)} Save</div>'
    h += '<div class="home"></div>'
    return f'<div class="phone">{h}</div>'

def start_confirm():
    base = base_builder(False)[:-6]
    card = f'''<div class="abs" style="left:24px;right:24px;top:210px;background:{BG};border-radius:36px;border:4px solid {I};z-index:21;display:flex;flex-direction:column;align-items:center;padding:26px 18px 22px">
<div class="h" style="font-size:32px;font-weight:800">Start again?</div>
<div style="font-size:20px;font-weight:700;text-align:center;line-height:1.25;margin-top:8px">Your avatar will go back to the first one.<br>You can undo it.</div>
<div style="display:flex;gap:24px;margin-top:14px">
<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><div style="width:110px;height:150px;border-radius:22px;background:{TINT};display:flex;justify-content:center;align-items:center">{D.doll(DRESSED, extra='height="140"')}</div><span style="font-size:18px;font-weight:800;color:{I}">Now</span></div>
<div style="display:flex;align-items:center">{ic("chev_r",34,I,3)}</div>
<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><div style="width:110px;height:150px;border-radius:22px;background:{TINT};display:flex;justify-content:center;align-items:center">{D.doll(DEFAULT, extra='height="140"')}</div><span style="font-size:18px;font-weight:800;color:{I}">First one</span></div>
</div>
<div style="display:flex;flex-direction:column;gap:12px;width:290px;margin-top:18px">
<div class="btn sec" style="height:64px;font-family:'Baloo Bhaijaan 2';font-weight:700;font-size:24px;box-shadow:0 0 0 3px {GOLD},0 0 0 5px {I}">Keep my avatar</div>
<div class="btn ind" style="height:64px;color:#fff;font-family:'Baloo Bhaijaan 2';font-weight:700;font-size:24px;gap:10px">{ic("reset",28,"#fff",2.6)} Yes, start again</div></div>
<div style="font-size:18px;font-weight:700;color:{I};margin-top:10px">Ring = focus starts here (the default)</div>
</div>'''
    return base + dim() + card + '</div>'

def grownup_area():
    h = G.statusbar()
    h += '<div class="abs" style="left:16px;top:48px">' + G.round_btn("back", 56, "ind", "Back") + '</div>'
    h += f'<div class="abs h" style="left:0;right:0;top:56px;text-align:center;font-size:32px;font-weight:800">Grown-ups</div>'
    h += f'<div class="abs" style="left:24px;right:24px;top:170px;background:{TINT};border-radius:28px;padding:20px 20px 22px">'
    h += f'<div class="h" style="font-size:26px;font-weight:800">Your data</div>'
    h += f'<div style="font-size:18px;line-height:1.3;margin-top:6px">Noor keeps the avatar and settings on this device only. Nothing is uploaded.</div>'
    h += f'<div class="btn" style="height:56px;margin-top:18px;background:{DANGER};color:#fff;font-family:\'Baloo Bhaijaan 2\';font-weight:700;font-size:20px;gap:10px">{ic("trash",26,"#fff",2.4)} Delete all data</div></div>'
    h += f'<div class="abs" style="left:24px;right:24px;top:420px;font-size:18px;color:{I};font-weight:700;line-height:1.3">Other grown-up settings are not designed here.</div>'
    h += '<div class="home"></div>'
    return f'<div class="phone">{h}</div>'

def delete_confirm():
    base = grownup_area()[:-6]
    card = f'''<div class="abs" style="left:24px;right:24px;top:250px;background:{BG};border-radius:32px;border:4px solid {DANGER};z-index:21;padding:26px 22px 22px;display:flex;flex-direction:column;align-items:center">
<div style="width:64px;height:64px;border-radius:50%;background:{ERRBG};display:flex;align-items:center;justify-content:center">{ic("trash",36,DANGER,2.2)}</div>
<div class="h" style="font-size:30px;font-weight:800;margin-top:10px">Delete all data?</div>
<div style="font-size:18px;font-weight:800;color:{DANGER};margin-top:2px">Second confirm</div>
<div style="font-size:18px;line-height:1.3;text-align:center;margin-top:8px">This deletes everything on this device. It cannot be undone.</div>
<div style="display:flex;flex-direction:column;gap:12px;width:100%;margin-top:22px">
<div class="btn sec" style="height:56px;font-family:'Baloo Bhaijaan 2';font-weight:700;font-size:20px;box-shadow:0 0 0 3px {GOLD},0 0 0 5px {I}">Cancel</div>
<div class="btn" style="height:56px;background:{DANGER};color:#fff;font-family:'Baloo Bhaijaan 2';font-weight:700;font-size:20px;gap:10px">{ic("trash",24,"#fff",2.4)} Delete all data</div></div>
<div style="font-size:18px;font-weight:700;color:{I};margin-top:16px">Cancel is the default</div>
</div>'''
    return base + dim() + card + '</div>'

def delete_result(kind):
    base = grownup_area()[:-6]
    if kind == "ok":
        card = f'''<div class="abs" style="left:24px;right:24px;top:270px;background:{BG};border-radius:32px;border:4px solid {I};z-index:21;padding:28px 22px 24px;display:flex;flex-direction:column;align-items:center">
<div style="width:72px;height:72px;border-radius:50%;background:{OKBG};border:3px solid {OKFG};display:flex;align-items:center;justify-content:center">{ic("tick",42,OKFG,3.2)}</div>
<div class="h" style="font-size:28px;font-weight:800;margin-top:14px;text-align:center">All data on this device has been deleted.</div>
<div class="btn ind" style="width:100%;height:56px;color:#fff;font-family:'Baloo Bhaijaan 2';font-weight:700;font-size:20px;margin-top:22px">Done</div></div>'''
    else:
        card = f'''<div class="abs" style="left:24px;right:24px;top:270px;background:{BG};border-radius:32px;border:4px solid {I};z-index:21;padding:26px 22px 24px;display:flex;flex-direction:column;align-items:center">
<div style="width:100%;background:{ERRBG};color:{ERRFG};border-radius:20px;padding:14px 14px;display:flex;align-items:center;gap:10px;font-weight:800;font-size:22px;line-height:1.2">{ic("bang",32,ERRFG,2.6)}<span>Could not delete. Please try again.</span></div>
<div style="display:flex;gap:12px;width:100%;margin-top:22px">
<div class="btn sec" style="flex:1;height:56px;font-family:'Baloo Bhaijaan 2';font-weight:700;font-size:20px">Cancel</div>
<div class="btn ind" style="flex:1;height:56px;color:#fff;font-family:'Baloo Bhaijaan 2';font-weight:700;font-size:20px;gap:8px">{ic("retry",26,"#fff",2.4)} Try again</div></div></div>'''
    return base + dim() + card + '</div>'

def sheet():
    def sc(s, label):
        return f'<div style="display:flex;flex-direction:column;align-items:center;gap:8px"><div class="h" style="font-size:24px;font-weight:800;text-align:center">{label}</div><div style="width:312px;height:676px"><div style="transform:scale(.8);transform-origin:0 0">{s}</div></div></div>'
    return f'<div style="padding:20px 24px;background:{BG};width:1716px;height:790px"><div style="display:flex;gap:24px">' + \
        sc(base_builder(True), "1. Start again button (top right of stage)") + \
        sc(start_confirm(), "2. Start again: confirm (ages 6-8)") + \
        sc(delete_confirm(), "3. Delete all data: confirm (grown-ups)") + \
        sc(delete_result("ok"), "4. Deleted: success") + \
        sc(delete_result("err"), "5. Deleted: error") + '</div></div>'

if __name__ == "__main__":
    html = os.path.join(BUILD, "avatar-reset-delete.html")
    open(html, "w").write(G.wrap(sheet(), 1716, 790))
    png = os.path.join(OUT, "avatar-reset-delete.png")
    chrome = shutil.which("google-chrome") or shutil.which("chromium")
    G.require_font_sha256(os.path.join(BUILD, "BalooBhaijaan2.ttf"))
    subprocess.run([chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=2",
                    "--window-size=1716,790", f"--screenshot={png}", "file://" + html], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(png)
