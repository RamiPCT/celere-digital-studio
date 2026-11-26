"""Genera el sistema de logo de Célere como SVG de trazos rellenos (sin fuentes)."""
import math, json, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

W = 11.0          # grosor de trazo (monolínea)
H = 100.0         # altura de mayúscula

def f(v): return f"{v:.2f}".rstrip('0').rstrip('.')

def rect(x0, y0, x1, y1):
    return f"M{f(x0)} {f(y0)}H{f(x1)}V{f(y1)}H{f(x0)}Z"

def poly(pts):
    return "M" + "L".join(f"{f(x)} {f(y)}" for x, y in pts) + "Z"

def pt(cx, cy, r, deg):
    a = math.radians(deg)
    return cx + r * math.cos(a), cy - r * math.sin(a)

def annular(cx, cy, ro, ri, a_start, a_end):
    """Sector anular recorrido en sentido antihorario (matemático) de a_start a a_end."""
    sweep = (a_end - a_start) % 360
    large = 1 if sweep > 180 else 0
    o1, o2 = pt(cx, cy, ro, a_start), pt(cx, cy, ro, a_end)
    i1, i2 = pt(cx, cy, ri, a_start), pt(cx, cy, ri, a_end)
    # en SVG (y hacia abajo) el giro antihorario matemático es sweep-flag 0
    return (f"M{f(o1[0])} {f(o1[1])}A{f(ro)} {f(ro)} 0 {large} 0 {f(o2[0])} {f(o2[1])}"
            f"L{f(i2[0])} {f(i2[1])}A{f(ri)} {f(ri)} 0 {large} 1 {f(i1[0])} {f(i1[1])}Z")

def circle(cx, cy, r):
    return (f"M{f(cx - r)} {f(cy)}A{f(r)} {f(r)} 0 1 0 {f(cx + r)} {f(cy)}"
            f"A{f(r)} {f(r)} 0 1 0 {f(cx - r)} {f(cy)}Z")

# --- La C: anillo de eclipse con su punto de luz -------------------------------
RO = 51.0; RI = RO - W; RM = (RO + RI) / 2
GAP_TOP, GAP_BOT = 46.0, -40.0        # el anillo se abre a la derecha
DOT_ANGLE = 30.0                       # el destello, separado del final del trazo
DOT_R = 7.2

def glyph_C(x):
    cx, cy = x + RO, H / 2
    ring = annular(cx, cy, RO, RI, GAP_TOP, 360 + GAP_BOT)
    dx, dy = pt(cx, cy, RM, DOT_ANGLE)
    return ring, circle(dx, dy, DOT_R), 2 * RO

def glyph_E(x, accent=False, arm=66.0):
    d = [rect(x, 0, x + W, H), rect(x, 0, x + arm, W),
         rect(x, H / 2 - W / 2, x + arm * 0.86, H / 2 + W / 2), rect(x, H - W, x + arm, H)]
    if accent:
        x0 = x + arm * 0.36
        d.append(poly([(x0, -9), (x0 + W * 1.05, -9), (x0 + W * 1.05 + 13, -27), (x0 + 13, -27)]))
    return d, arm

def glyph_L(x, arm=60.0):
    return [rect(x, 0, x + W, H), rect(x, H - W, x + arm, H)], arm

def glyph_R(x):
    bx, rb = 36.0, 29.5
    bowl_bottom = 2 * rb
    d = [rect(x, 0, x + W, H), rect(x, 0, x + bx + 0.6, W), rect(x, bowl_bottom - W, x + bx + 0.6, bowl_bottom),
         annular(x + bx, rb, rb, rb - W, -90, 90)]
    t = W * 1.32
    top_y = bowl_bottom - W
    d.append(poly([(x + bx - 8, top_y), (x + bx - 8 + t, top_y), (x + 74, H), (x + 74 - t, H)]))
    return d, 74.0

def wordmark():
    paths, x = [], 0.0
    ring, dot, wC = glyph_C(x); x += wC + 28
    d, w = glyph_E(x, accent=True); paths += d; x += w + 33
    d, w = glyph_L(x); paths += d; x += w + 22
    d, w = glyph_E(x); paths += d; x += w + 33
    d, w = glyph_R(x); paths += d; x += w + 31
    d, w = glyph_E(x); paths += d; x += w
    return ring, dot, paths, x

# --- Descriptor DIGITAL STUDIO con contornos reales de TeX Gyre Adventor ----------
ADV = "/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyreadventor-regular.otf"

def text_path(text, cap_height, tracking_em, x0, baseline):
    font = TTFont(ADV)
    gs = font.getGlyphSet(); cmap = font.getBestCmap(); upm = font['head'].unitsPerEm
    cap = font['OS/2'].sCapHeight or 740
    s = cap_height / cap
    x = x0; out = []
    for ch in text:
        gname = cmap[ord(ch)]; g = gs[gname]
        pen = SVGPathPen(gs)
        tpen = TransformPen(pen, (s, 0, 0, -s, x, baseline))
        g.draw(tpen); out.append(pen.getCommands())
        x += g.width * s + tracking_em * upm * s
    width = x - x0 - tracking_em * upm * s
    return " ".join(out), width

def build():
    ring, dot, letters, wm_w = wordmark()
    letters_d = letters
    # descriptor justificado al ancho del wordmark
    cap_h = 15.0
    probe, w0 = text_path("DIGITAL STUDIO", cap_h, 0.0, 0, 0)
    n_gaps = len("DIGITAL STUDIO") - 1
    font = TTFont(ADV); upm = font['head'].unitsPerEm; s = cap_h / (font['OS/2'].sCapHeight or 740)
    track = (wm_w - 4 - w0) / n_gaps / (upm * s)
    desc_d, desc_w = text_path("DIGITAL STUDIO", cap_h, track, 2, H + 34 + cap_h)
    return dict(ring=ring, dot=dot, letters=letters_d, desc=desc_d, wm_w=wm_w, desc_baseline=H + 34 + cap_h)

if __name__ == "__main__":
    print(json.dumps(build()))
