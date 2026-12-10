#!/usr/bin/env python3
"""Builds the Noor home screen mockups (HTML -> PNG with headless Chrome).
Run from anywhere:  python3 build_mockups.py
Needs: google-chrome, and the Baloo Bhaijaan 2 font (OFL) at ./fonts/BalooBhaijaan2.ttf
(downloaded from a pinned google/fonts commit and checked with SHA-256). All art is original SVG. Avatar art is a PLACEHOLDER.
Sample numbers in the mockups (stars, progress) are SAMPLE DATA only.
"""
import hashlib, os, subprocess, urllib.request, pathlib

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent                      # docs/design/mockups
SRC = HERE                              # source folder
FONT = SRC / "fonts" / "BalooBhaijaan2.ttf"
FONT_COMMIT = "d3d979f3d55ff92d8c696a63f337defb5c84f64e"
FONT_URL = (
    "https://github.com/google/fonts/raw/"
    + FONT_COMMIT
    + "/ofl/baloobhaijaan2/BalooBhaijaan2%5Bwght%5D.ttf"
)
FONT_SHA256 = "3e9f07fbc796c0ddcb3e6e0aa26f9c86741d9f5b7f5cb72f4ed3c06e55a19336"

def require_font_sha256(path):
    """Stop if the font file is missing or is not the pinned file."""
    if not path.is_file():
        raise SystemExit(f"error: Baloo Bhaijaan 2 is missing: {path}")
    digest = hashlib.sha256()
    with open(path, "rb") as handle:
        for chunk in iter(lambda: handle.read(65536), b""):
            digest.update(chunk)
    got = digest.hexdigest()
    if got != FONT_SHA256:
        raise SystemExit(
            "error: Baloo Bhaijaan 2 SHA-256 mismatch\n"
            f"  file     {path}\n"
            f"  expected {FONT_SHA256}\n"
            f"  got      {got}\n"
            f"  source   {FONT_URL}"
        )

def ensure_font():
    FONT.parent.mkdir(exist_ok=True)
    if not FONT.exists():
        partial = FONT.with_name(FONT.name + ".partial")
        try:
            urllib.request.urlretrieve(FONT_URL, partial)
        except Exception as e:
            raise SystemExit(f"error: could not download Baloo Bhaijaan 2 from {FONT_URL}: {e}")
        require_font_sha256(partial)
        partial.replace(FONT)
    require_font_sha256(FONT)

C = dict(indigo="#242C79", pressed="#191F55", tint="#E5E6EF", mid="#D3D5E4",
         gold="#FED14B", deep="#F8B830", glow="#FEFAC2", bg="#FFFEF0", text="#101436",
         okbg="#CFEAF7", ok="#0E4F6E", errbg="#FBDCE4", err="#8E1E45", warn="#FFF1C9")

ICONS = {
 "avatar": '<circle cx="32" cy="25" r="16" fill="currentColor"/><ellipse cx="32" cy="27" rx="9" ry="10" fill="var(--cut)"/><path d="M8 58c0-14 10-20 24-20s24 6 24 20z" fill="currentColor"/>',
 "learn": '<path d="M32 18c-5-4-12-5-21-4v32c9-1 16 0 21 4 5-4 12-5 21-4V14c-9-1-16 0-21 4z" fill="currentColor"/><path d="M32 18v32" stroke="var(--cut)" stroke-width="3" stroke-linecap="round"/>',
 "play": '<rect x="9" y="33" width="22" height="22" rx="6" fill="currentColor"/><rect x="33" y="33" width="22" height="22" rx="6" fill="currentColor"/><rect x="21" y="9" width="22" height="22" rx="6" fill="currentColor"/>',
 "listen": '<path d="M10 24h10l14-11v38L20 40H10a3 3 0 0 1-3-3V27a3 3 0 0 1 3-3z" fill="currentColor"/><path d="M42 22c4 4 4 16 0 20M49 15c8 8 8 26 0 34" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
 "lock": '<rect x="12" y="28" width="40" height="28" rx="8" fill="currentColor"/><path d="M20 28v-7a12 12 0 0 1 24 0v7" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="42" r="4" fill="var(--cut)"/>',
 "star": '<path d="M32 5l7.4 15.6 17 2.2-12.5 11.7 3.2 16.9L32 43l-15.1 8.4 3.2-16.9L7.6 22.8l17-2.2z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>',
 "speaker": '<path d="M8 24h10l14-11v38L18 40H8a3 3 0 0 1-3-3V27a3 3 0 0 1 3-3z" fill="currentColor"/><path d="M41 22c4 4 4 16 0 20M48 15c8 8 8 26 0 34" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
 "tileaudio": '<path d="M12 8h40a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8H30L18 58v-10h-6a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8z" fill="currentColor"/><path d="M27 20l17 10-17 10z" fill="var(--cut)"/>',
 "readscreen": '<rect x="8" y="5" width="34" height="54" rx="6" fill="currentColor"/><path d="M15 17h20M15 27h20M15 37h13" stroke="var(--cut)" stroke-width="4.5" stroke-linecap="round"/><path d="M48 22c4 4 4 16 0 20M56 15c8 8 8 26 0 34" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
 "soundon": '<circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="4"/><path d="M14 25h8l11-9v32l-11-9h-8a2 2 0 0 1-2-2V27a2 2 0 0 1 2-2z" fill="currentColor"/><path d="M40 24c3 3 3 13 0 16M46 18c6 6 6 22 0 28" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
 "soundoff": '<circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="4"/><path d="M14 25h8l11-9v32l-11-9h-8a2 2 0 0 1-2-2V27a2 2 0 0 1 2-2z" fill="currentColor"/><path d="M40 25l12 14M52 25L40 39" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>',
 "tick": '<path d="M13 34l13 13 26-28" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
 "chev": '<path d="M24 12l20 20-20 20" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
 "retry": '<path d="M50 32a18 18 0 1 1-6-13.4M50 8v14H36" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
}
def icon(name, size, color="currentColor", cut="#fff", extra=""):
    return (f'<svg viewBox="0 0 64 64" width="{size}" height="{size}" style="color:{color};--cut:{cut};{extra}" '
            f'aria-hidden="true">{ICONS[name]}</svg>')

def avatar(size):
    """PLACEHOLDER paper-doll avatar: original, simple shapes. Final art comes from the avatar builder."""
    return f'''<svg viewBox="0 0 100 100" width="{size}" height="{size}" aria-hidden="true">
<circle cx="50" cy="50" r="50" fill="{C['glow']}"/>
<path d="M14 100c0-22 15-34 36-34s36 12 36 34z" fill="#B9BEE8"/>
<path d="M50 14c-18 0-30 12-30 30 0 14 6 24 10 32h40c4-8 10-18 10-32 0-18-12-30-30-30z" fill="#C9B8E8"/>
<ellipse cx="50" cy="48" rx="19" ry="21" fill="#EBC09B"/>
<path d="M30 44c0-14 9-22 20-22s20 8 20 22c-6-9-13-12-20-12s-14 3-20 12z" fill="#C9B8E8"/>
<circle cx="43" cy="50" r="2.4" fill="{C['text']}"/><circle cx="57" cy="50" r="2.4" fill="{C['text']}"/>
<path d="M43 58q7 6 14 0" fill="none" stroke="{C['text']}" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="38" cy="56" r="3.5" fill="#F4A6A6" opacity=".6"/><circle cx="62" cy="56" r="3.5" fill="#F4A6A6" opacity=".6"/>
</svg>'''

CSS = f'''
@font-face{{font-family:"Baloo Bhaijaan 2";src:url("fonts/BalooBhaijaan2.ttf");font-weight:400 800}}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{background:#fff}}
body{{font-family:"Nunito",sans-serif;color:{C['text']}}}
.h{{font-family:"Baloo Bhaijaan 2","Nunito",sans-serif;font-weight:700;line-height:1.05}}
.ar{{font-family:"Baloo Bhaijaan 2","Noto Naskh Arabic",sans-serif;direction:rtl}}
.phone{{position:relative;width:390px;height:844px;overflow:hidden;background:{C['bg']};}}
.status{{position:absolute;top:0;left:0;right:0;height:47px;display:flex;justify-content:space-between;align-items:flex-end;padding:0 28px 8px;font-weight:800;font-size:18px;color:{C['text']}}}
.status.dark{{color:#fff}}
.abs{{position:absolute}}
.tile{{position:absolute;border-radius:36px;display:flex;flex-direction:column;align-items:center;justify-content:center}}
.tile.indigo{{background:{C['indigo']};color:{C['gold']};box-shadow:0 7px 0 {C['pressed']}}}
.tile.indigo .lbl{{color:#fff}}
.tile.gold{{background:{C['gold']};color:{C['indigo']};border:4px solid {C['indigo']};box-shadow:0 7px 0 {C['indigo']}}}
.tile.gold .lbl{{color:{C['indigo']}}}
.round{{position:absolute;border-radius:50%;display:flex;align-items:center;justify-content:center}}
.round.indigo{{background:{C['indigo']};color:{C['gold']};box-shadow:0 5px 0 {C['pressed']}}}
.round.tint{{background:{C['mid']};color:{C['indigo']};border:2px solid {C['indigo']}}}
.pill{{position:absolute;border-radius:999px;display:flex;align-items:center;justify-content:center;gap:10px;font-weight:700}}
.pill.indigo{{background:{C['indigo']};color:#fff;box-shadow:0 5px 0 {C['pressed']}}}
.pill.gold{{background:{C['gold']};color:{C['indigo']};border:3px solid {C['indigo']}}}
.pill.sec{{background:{C['mid']};color:{C['indigo']};border:2px solid {C['indigo']}}}
.card{{position:absolute;border-radius:28px}}
.glow{{position:absolute;border-radius:50%;background:radial-gradient(circle,{C['glow']} 0%,rgba(254,250,194,0) 70%)}}
.cap{{font-family:"Nunito";font-weight:800;font-size:20px;color:{C['text']}}}
.pulse{{opacity:1}}
'''

def page(inner, title, dark_status=False, width=390):
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{title}</title>
<style>{CSS}</style></head><body>{inner}</body></html>'''

def status(dark=False):
    return f'<div class="status {"dark" if dark else ""}"><span>09:41</span><span>●●● 100%</span></div>'

# ---------------------------------------------------------------- 3-5

def top_controls(lock_size, read_size, lock_top, read_top, read_right):
    """Padlock in the top-trailing corner (plain, tint). 'Read this screen aloud' button to its left."""
    return f'''<div class="round tint" style="right:16px;top:{lock_top}px;width:{lock_size}px;height:{lock_size}px">{icon('lock',int(lock_size*0.55),cut=C['mid'])}</div>
<div class="round indigo" style="right:{read_right}px;top:{read_top}px;width:{read_size}px;height:{read_size}px">{icon('readscreen',int(read_size*0.58))}</div>'''

def badge(kind):
    fill = C['indigo'] if kind=='gold' else C['glow']
    ink = C['gold'] if kind=='gold' else C['indigo']
    return f'''<div class="abs" style="right:12px;top:12px;width:48px;height:48px;border-radius:50%;background:{fill};display:flex;align-items:center;justify-content:center">{icon('tileaudio',32,color=ink,cut=fill)}</div>'''

def tile_345(key, x, y, kind, label, ar):
    return f'''<div class="tile {kind}" style="left:{x}px;top:{y}px;width:167px;height:252px">
{icon(key,112,cut=(C['indigo'] if kind=='indigo' else C['gold']))}
<div class="h lbl" style="font-size:28px;margin-top:14px">{label}</div>
<div class="ar" style="font-size:24px;margin-top:2px;opacity:.95">{ar}</div>
{badge(kind)}
</div>'''

def home_345():
    return f'''<div class="phone">
<div class="glow" style="left:-60px;top:-80px;width:360px;height:360px"></div>
{status()}
<div class="round" style="left:20px;top:61px;width:88px;height:88px;border:4px solid {C['indigo']};overflow:hidden;background:{C['glow']}">{avatar(80)}</div>
<div class="abs h" style="left:118px;top:76px;font-size:32px;color:{C['indigo']}">Salaam!</div>
<div class="abs ar" style="left:118px;top:114px;font-size:24px;color:{C['indigo']};direction:ltr">السلام عليكم</div>
{top_controls(48,56,81,77,76)}
{tile_345('avatar',20,176,'gold','Me','أنا')}
{tile_345('learn',203,176,'indigo','Learn','تعلّم')}
{tile_345('play',20,444,'indigo','Play','العب')}
{tile_345('listen',203,444,'gold','Listen','استمع')}
</div>'''

# ---------------------------------------------------------------- 6-8
def tile_678(key, x, y, kind, label, short):
    return f'''<div class="tile {kind}" style="left:{x}px;top:{y}px;width:167px;height:176px;border-radius:32px">
{icon(key,72,cut=(C['indigo'] if kind=='indigo' else C['gold']))}
<div class="h lbl" style="font-size:24px;margin-top:8px">{label}</div>
<div style="font-size:20px;font-weight:700;margin-top:2px;color:{C['glow'] if kind=='indigo' else C['indigo']}">{short}</div>
</div>'''

def home_678():
    return f'''<div class="phone">
<div class="glow" style="left:-60px;top:-80px;width:340px;height:340px"></div>
{status()}
<div class="round" style="left:20px;top:61px;width:72px;height:72px;border:3px solid {C['indigo']};overflow:hidden">{avatar(66)}</div>
<div class="abs h" style="left:106px;top:68px;font-size:32px;color:{C['indigo']}">Salaam!</div>
<div class="abs" style="left:106px;top:104px;font-size:20px;font-weight:700">What shall we do?</div>
{top_controls(48,56,73,69,80)}

<div class="card" style="left:20px;top:152px;width:350px;height:88px;background:{C['indigo']};box-shadow:0 6px 0 {C['pressed']}">
 <div class="abs" style="left:18px;top:16px">{icon('star',56,color=C['gold'])}</div>
 <div class="abs h" style="left:88px;top:12px;font-size:32px;color:{C['gold']}">12 stars</div>
 <div class="abs" style="left:88px;top:50px;font-size:18px;font-weight:700;color:{C['glow']}">Stars you have earned</div>
</div>

{tile_678('avatar',20,262,'gold','My avatar','Dress up')}
{tile_678('learn',203,262,'indigo','Learn','New words')}
{tile_678('play',20,462,'indigo','Play','Fun games')}
{tile_678('listen',203,462,'gold','Listen','Hear it')}

</div>'''

# ---------------------------------------------------------------- 9-12
def row_912(key, y, title, desc, prog, tot, color_kind):
    pct = int(100*int(prog)/int(tot))
    return f'''<div class="card" style="left:20px;top:{y}px;width:350px;height:104px;background:{C['tint']};border:2px solid {C['mid']}">
 <div class="abs" style="left:14px;top:20px;width:64px;height:64px;border-radius:20px;background:{C['indigo']};display:flex;align-items:center;justify-content:center">{icon(key,38,color=C['gold'],cut=C['indigo'])}</div>
 <div class="abs h" style="left:92px;top:10px;font-size:22px;color:{C['indigo']}">{title}</div>
 <div class="abs" style="left:92px;top:34px;font-size:18px;font-weight:700;width:250px;line-height:1.15">{desc}</div>
 <div class="abs" style="left:92px;top:76px;width:190px;height:12px;border-radius:6px;background:{C['mid']};border:1.5px solid {C['indigo']}"><div style="width:{pct}%;height:100%;border-radius:5px;background:{C['indigo']}"></div></div>
 <div class="abs" style="left:290px;top:68px;font-size:18px;font-weight:800;color:{C['indigo']}">{prog} of {tot}</div>
 <div class="abs" style="right:10px;top:12px;color:{C['indigo']}">{icon('chev',24)}</div>
</div>'''

def home_912():
    return f'''<div class="phone">
{status()}
<div class="round" style="left:20px;top:59px;width:60px;height:60px;border:3px solid {C['indigo']};overflow:hidden">{avatar(54)}</div>
<div class="abs h" style="left:94px;top:62px;font-size:28px;color:{C['indigo']}">Salaam!</div>
<div class="abs" style="left:94px;top:92px;font-size:18px;font-weight:700;width:150px;line-height:1.1">Pick something to explore.</div>
{top_controls(48,48,65,65,80)}

<div class="card" style="left:20px;top:136px;width:350px;height:112px;background:{C['indigo']};box-shadow:0 6px 0 {C['pressed']}">
 <div class="abs" style="left:18px;top:18px">{icon('star',44,color=C['gold'])}</div>
 <div class="abs h" style="left:72px;top:14px;font-size:28px;color:{C['gold']}">48 stars</div>
 <div class="abs" style="left:72px;top:46px;font-size:18px;font-weight:700;color:{C['glow']}">12 more for your next badge</div>
 <div class="abs" style="left:18px;top:84px;width:314px;height:14px;border-radius:7px;background:{C['pressed']}"><div style="width:80%;height:100%;border-radius:7px;background:{C['gold']}"></div></div>
</div>

{row_912('avatar',264,'My avatar','Change your look','4','6','')}
{row_912('learn',380,'Learn','Short lessons to read','3','8','')}
{row_912('play',496,'Play','Games to test yourself','2','5','')}
{row_912('listen',612,'Listen','Audio to hear again','1','6','')}

<div class="card" style="left:20px;top:728px;width:350px;height:80px;background:{C['gold']};border:3px solid {C['indigo']}">
 <div class="abs h" style="left:16px;top:8px;font-size:22px;color:{C['indigo']}">Optional challenge</div>
 <div class="abs" style="left:16px;top:40px;font-size:18px;font-weight:700;color:{C['indigo']};width:230px;line-height:1.15">Placeholder idea. No timer.</div>
 <div class="pill indigo" style="right:12px;top:18px;width:84px;height:48px;font-size:20px;font-family:'Baloo Bhaijaan 2'">Try it</div>
</div>
</div>'''

# ---------------------------------------------------------------- states
def state_first_run():
    return f'''<div class="phone">
{status()}
<div class="glow" style="left:-40px;top:-60px;width:320px;height:320px"></div>
<div class="abs" style="left:0;right:0;top:80px;display:flex;justify-content:center"><div style="width:96px;height:96px;border-radius:24px;background:{C['indigo']};display:flex;align-items:center;justify-content:center">{icon('star',60,color=C['gold'])}</div></div>
<div class="abs h" style="left:20px;right:20px;top:200px;text-align:center;font-size:32px;color:{C['indigo']}">Welcome to Noor</div>
<div class="abs" style="left:30px;right:30px;top:248px;text-align:center;font-size:20px;font-weight:700">A grown-up sets this up once. Who is playing?</div>
<div class="pill indigo" style="left:20px;top:330px;width:350px;height:88px;font-size:28px;font-family:'Baloo Bhaijaan 2'">Ages 3 to 5</div>
<div class="pill indigo" style="left:20px;top:442px;width:350px;height:88px;font-size:28px;font-family:'Baloo Bhaijaan 2'">Ages 6 to 8</div>
<div class="pill indigo" style="left:20px;top:554px;width:350px;height:88px;font-size:28px;font-family:'Baloo Bhaijaan 2'">Ages 9 to 12</div>
<div class="abs" style="left:30px;right:30px;top:670px;text-align:center;font-size:18px;font-weight:700;line-height:1.25">We only keep this choice on this device. No birthday needed. You can change it later in Grown-ups.</div>
</div>'''

def state_loading():
    sk = lambda x,y: f'<div class="tile" style="left:{x}px;top:{y}px;width:167px;height:176px;background:{C["tint"]};border:3px dashed {C["mid"]}"></div>'
    return f'''<div class="phone">
{status()}
<div class="round" style="left:20px;top:61px;width:72px;height:72px;background:{C['tint']}"></div>
<div class="abs h" style="left:106px;top:68px;font-size:32px;color:{C['indigo']}">Salaam!</div>
{sk(20,262)}{sk(203,262)}{sk(20,462)}{sk(203,462)}
<div class="abs" style="left:0;right:0;top:170px;display:flex;justify-content:center;gap:14px">
 {icon('star',44,color=C['indigo'],extra='opacity:.35')}{icon('star',56,color=C['indigo'])}{icon('star',44,color=C['indigo'],extra='opacity:.35')}
</div>
<div class="abs" style="left:20px;right:20px;top:690px;text-align:center;font-size:20px;font-weight:700">Getting Noor ready…</div>
</div>'''

def state_error():
    return f'''<div class="phone">
<div class="glow" style="left:-60px;top:-80px;width:360px;height:360px"></div>
{status()}
<div class="round" style="left:20px;top:61px;width:88px;height:88px;border:4px solid {C['indigo']};background:{C['indigo']}">{icon('star',54,color=C['gold'])}</div>
<div class="abs h" style="left:122px;top:76px;font-size:36px;color:{C['indigo']}">Salaam!</div>
{top_controls(48,56,81,77,76)}
{tile_345('avatar',20,176,'gold','Me','أنا')}
{tile_345('learn',203,176,'indigo','Learn','تعلّم')}
{tile_345('play',20,444,'indigo','Play','العب')}
{tile_345('listen',203,444,'gold','Listen','استمع')}
<div class="card" style="left:20px;top:714px;width:350px;height:96px;background:{C['errbg']};border:3px solid {C['err']}">
 <div class="abs h" style="left:20px;top:8px;font-size:24px;color:{C['err']}">Oops! Noor lost something.</div>
 <div class="pill indigo" style="left:20px;top:40px;width:200px;height:48px;font-size:20px;font-family:'Baloo Bhaijaan 2'"><span style="display:flex">{icon('retry',26,color='#fff')}</span>Try again</div>
 <div class="abs" style="left:236px;top:44px;font-size:18px;font-weight:700;color:{C['err']};width:100px;line-height:1.1">You can still play.</div>
</div>
</div>'''

def state_empty():
    return f'''<div class="phone">
{status()}
<div class="round" style="left:20px;top:59px;width:60px;height:60px;border:3px solid {C['indigo']};overflow:hidden">{avatar(54)}</div>
<div class="abs h" style="left:94px;top:62px;font-size:28px;color:{C['indigo']}">Salaam!</div>
<div class="abs" style="left:94px;top:92px;font-size:18px;font-weight:700;width:150px;line-height:1.1">Pick something to explore.</div>
{top_controls(48,48,65,65,80)}
<div class="card" style="left:20px;top:136px;width:350px;height:112px;background:{C['indigo']};box-shadow:0 6px 0 {C['pressed']}">
 <div class="abs" style="left:18px;top:18px">{icon('star',44,color=C['gold'],extra='opacity:.45')}</div>
 <div class="abs h" style="left:72px;top:14px;font-size:28px;color:{C['gold']}">0 stars</div>
 <div class="abs" style="left:72px;top:46px;font-size:18px;font-weight:700;color:{C['glow']};width:260px;line-height:1.15">Your first star is waiting. Start any lesson.</div>
 <div class="abs" style="left:18px;top:90px;width:314px;height:14px;border-radius:7px;background:{C['pressed']}"></div>
</div>
{row_912('avatar',264,'My avatar','Change your look','0','6','')}
{row_912('learn',380,'Learn','Short lessons to read','0','8','')}
{row_912('play',496,'Play','Games to test yourself','0','5','')}
{row_912('listen',612,'Listen','Audio to hear again','0','6','')}
</div>'''

def state_success():
    return f'''<div class="phone">
<div class="glow" style="left:-60px;top:-80px;width:340px;height:340px"></div>
{status()}
<div class="round" style="left:20px;top:61px;width:72px;height:72px;border:3px solid {C['indigo']};overflow:hidden">{avatar(66)}</div>
<div class="abs h" style="left:106px;top:68px;font-size:32px;color:{C['indigo']}">Salaam!</div>
<div class="abs" style="left:106px;top:104px;font-size:20px;font-weight:700">What shall we do?</div>
{top_controls(48,56,73,69,80)}
<div class="card" style="left:20px;top:152px;width:350px;height:88px;background:{C['indigo']};box-shadow:0 0 0 6px {C['glow']},0 0 30px 10px {C['gold']}">
 <div class="abs" style="left:18px;top:16px">{icon('star',56,color=C['gold'])}</div>
 <div class="abs h" style="left:88px;top:12px;font-size:32px;color:{C['gold']}">13 stars</div>
 <div class="abs" style="left:88px;top:50px;font-size:18px;font-weight:700;color:{C['glow']}">Stars you have earned</div>
</div>
<div class="card" style="left:20px;top:262px;width:350px;height:92px;background:{C['okbg']};border:3px solid {C['ok']}">
 <div class="abs" style="left:16px;top:20px;width:48px;height:48px;border-radius:50%;background:{C['ok']};display:flex;align-items:center;justify-content:center">{icon('tick',30,color='#fff')}</div>
 <div class="abs h" style="left:80px;top:12px;font-size:24px;color:{C['ok']}">New star! Well done.</div>
 <div class="abs" style="left:80px;top:46px;font-size:18px;font-weight:700;color:{C['ok']}">It goes away by itself.</div>
</div>
{tile_678('avatar',20,376,'gold','My avatar','Dress up')}
{tile_678('learn',203,376,'indigo','Learn','New words')}
{tile_678('play',20,576,'indigo','Play','Fun games')}
{tile_678('listen',203,576,'gold','Listen','Hear it')}
</div>'''

def sheet(items):
    cells = "".join(f'<div style="width:390px"><div class="cap" style="margin-bottom:12px">{t}</div><div style="box-shadow:0 0 0 2px {C["mid"]};border-radius:6px;overflow:hidden">{h}</div></div>' for t,h in items)
    return f'<div style="display:flex;gap:28px;padding:28px;background:{C["tint"]};width:max-content">{cells}</div>'

def shoot(html_name, png_name, w, h):
    # --force-device-scale-factor=2 gives a sharp PNG (2x pixels of the 390x844 layout)
    subprocess.run(["google-chrome","--headless=new","--disable-gpu","--hide-scrollbars",
        "--force-device-scale-factor=2","--default-background-color=FFFFFFFF",f"--window-size={w},{h}",
        f"--screenshot={OUT/png_name}", f"file://{SRC/html_name}"], check=True,
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def wrap_svg(png_name, svg_name):
    """Wrap a PNG in a text-only SVG (same picture, 1x layout size). Used because some upload tools only send text files."""
    import base64, struct
    data = (OUT/png_name).read_bytes()
    w, h = struct.unpack(">II", data[16:24])
    b64 = base64.b64encode(data).decode()
    (OUT/svg_name).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w//2}" height="{h//2}" viewBox="0 0 {w//2} {h//2}">'
        f'<title>{png_name} (Noor home screen mockup, sample data)</title>'
        f'<image width="{w//2}" height="{h//2}" xlink:href="data:image/png;base64,{b64}"/></svg>')

def main():
    ensure_font()
    jobs = [("home-3-5", home_345(), 390, 844), ("home-6-8", home_678(), 390, 844), ("home-9-12", home_912(), 390, 844)]
    for name, inner, w, h in jobs:
        (SRC/f"{name}.html").write_text(page(inner, name))
        shoot(f"{name}.html", f"{name}.png", w, h)
    items = [("First run (grown-up)", state_first_run()), ("Loading (6-8)", state_loading()),
             ("Error (3-5)", state_error()), ("Empty (9-12)", state_empty()), ("Success (6-8)", state_success())]
    (SRC/"home-states.html").write_text(page(sheet(items), "home-states"))
    W = 28*2 + 390*5 + 28*4; H = 28*2 + 40 + 844
    shoot("home-states.html", "home-states.png", W, H)
    for n in ["home-3-5","home-6-8","home-9-12","home-states"]:
        wrap_svg(n+".png", n+".svg")
    print("done")
main()
