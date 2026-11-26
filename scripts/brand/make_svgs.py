import json, os
d = json.load(open('logo.json'))
INK, PAPER = '#000000', '#FFFFFF'
out = 'svg'; os.makedirs(out, exist_ok=True)
pad = 8
wm_w = d['wm_w']
# Encabezado común: accesible y sin dependencias de fuentes
def svg(viewbox, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewbox}" role="img" aria-labelledby="t">'
            f'<title id="t">{title}</title>{body}</svg>\n')

def logo_body(color, dot_color=None):
    dot_color = dot_color or color
    return (f'<g fill="{color}"><path d="{d["ring"]}"/>{"".join(f"<path d=\"{p}\"/>" for p in d["letters"])}'
            f'<path d="{d["desc"]}"/></g><path fill="{dot_color}" d="{d["dot"]}"/>')

def wordmark_body(color):
    return f'<g fill="{color}"><path d="{d["ring"]}"/>{"".join(f"<path d=\"{p}\"/>" for p in d["letters"])}<path d="{d["dot"]}"/></g>'

def iso_body(color):
    return f'<g fill="{color}"><path d="{d["ring"]}"/><path d="{d["dot"]}"/></g>'

top = -27 - pad
logo_vb = f"{-pad} {top} {wm_w + 2*pad} {d['desc_baseline'] - top + pad}"
wm_vb = f"{-pad} {top} {wm_w + 2*pad} {100 - top + pad}"
iso_vb = "-12 -12 126 124"
files = {
  'celere-logo-negro.svg': svg(logo_vb, logo_body(INK), 'Célere Digital Studio'),
  'celere-logo-blanco.svg': svg(logo_vb, logo_body(PAPER), 'Célere Digital Studio'),
  'celere-wordmark-negro.svg': svg(wm_vb, wordmark_body(INK), 'Célere'),
  'celere-wordmark-blanco.svg': svg(wm_vb, wordmark_body(PAPER), 'Célere'),
  'celere-isotipo-negro.svg': svg(iso_vb, iso_body(INK), 'Célere'),
  'celere-isotipo-blanco.svg': svg(iso_vb, iso_body(PAPER), 'Célere'),
}
for name, content in files.items():
    open(os.path.join(out, name), 'w').write(content)
# Favicon adaptable a tema claro/oscuro del navegador
fav = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 126 124">'
       '<style>path{fill:#000}@media (prefers-color-scheme:dark){path{fill:#fff}}</style>'
       f'<path d="{d["ring"]}"/><path d="{d["dot"]}"/></svg>\n')
open(os.path.join(out, 'favicon.svg'), 'w').write(fav)
print("\n".join(f"{k}: {len(v)} bytes" for k, v in files.items()))
