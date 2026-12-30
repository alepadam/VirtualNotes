"""notewithliqi build: composes the deployable site from site-src/.

  python3 src/build.py            -> repository root (what Netlify publishes; src/ itself is left alone)
  python3 src/build.py --preview  -> ../preview next to the repository (no service worker, links point at index.html)

Source layout
  subjects.json               registry: every subject on the home page, page titles, manifest shortcuts
  hub.html                    the home page (root index.html), a pixel desk where every subject is a book; "book" in subjects.json is
                              the look and text of each book (name, spine colours, ink for light and dusk, about, remember)
  home/                       the home page's styles, pixel art and game (game.css, art.js, game.js)
  shared/core.css|core.js     engine used by every subject (layout, router, quiz, flashcards, exam, drill, 3D toolkit)
  shared/shell.html           header, search box, toast and sidebar markup, filled in per subject
  subjects/<id>/main.html     the subject's chapters and practice page
  subjects/<id>/data.js       SUBJ settings + quiz bank, glossary, concept map, drill
  subjects/<id>/labs.js       the subject's own visuals; ends with NL.start([...labs])

A subject with "kind": "notes" in subjects.json uses the notes design, with one page per chapter ("find" there gives example words for its search box):
  shared/notes/               its design and behaviour (notes.css|js, scenes.js) and what joins the pages (site.css|js)
  subjects/<id>/main.html     the subject's home page, with home.css and home.js
  subjects/<id>/<page>/       main.html plus the page's own styles, scripts and data; "pages" in subjects.json lists them in order
  subjects/<id>/common/       files that several of its pages use
  subjects/<id>/tools/        scripts that made the data; not published
"""
import os, re, sys, json, shutil, hashlib, html

HERE = os.path.dirname(os.path.abspath(__file__))
PREVIEW = '--preview' in sys.argv
ROOT = os.path.abspath(os.path.join(HERE, '..'))
OUT = os.path.abspath(os.path.join(ROOT, '..', 'preview')) if PREVIEW else ROOT
# vendor libraries are committed in vendor/; the build only copies them when building somewhere else
VENDOR = {
    'three': ('vendor/three-r128.min.js', os.path.join(ROOT, 'vendor/three-r128.min.js')),
    'alasql': ('vendor/alasql-4.4.0.min.js', os.path.join(ROOT, 'vendor/alasql-4.4.0.min.js')),
}
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800'
         '&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;600&display=swap">')

def rd(p): return open(os.path.join(HERE, p), encoding='utf-8').read()
def wr(p, s):
    p = os.path.join(OUT, p); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(s)
def cp(src, dst):
    d = os.path.join(OUT, dst); os.makedirs(os.path.dirname(d), exist_ok=True)
    if os.path.abspath(src) != os.path.abspath(d): shutil.copy(src, d)
E = html.escape

subjects = json.loads(rd('subjects.json'))
def subject_files(s):
    if s.get('kind') == 'notes': return notes_files(s)
    return ['data.js'] + s.get('css', []) + s.get('scripts', ['labs.js']) + s.get('files', [])
live = [s for s in subjects if s['status'] == 'live']
link = lambda folder: folder + ('/index.html' if PREVIEW else '/')
HUB_FROM_SUBJECT = '../index.html' if PREVIEW else '../'

# service worker registration (deploy build only). New workers take over at once:
# pages, engine and subject files are fetched network-first, so there is never a stale mix.
def sw_reg(path):
    if PREVIEW: return ''
    return '''<script>
(function(){if(!("serviceWorker" in navigator))return;var h=location.hostname;if(location.protocol!=="https:"&&h!=="localhost"&&h!=="127.0.0.1")return;
 window.addEventListener("load",function(){var first=!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("%s").then(function(reg){
   reg.addEventListener("updatefound",function(){var w=reg.installing;if(!w)return;w.addEventListener("statechange",function(){
    if(w.state==="activated"&&first){first=false;window.bdlToast&&bdlToast("Saved for offline use. This site now works without internet.")}})});
   setInterval(function(){reg.update().catch(function(){})},60*60*1000);
  }).catch(function(){});
 });
})();
</script>''' % path

# clear only what this script generates (never src/ or .git)
if PREVIEW and os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT, exist_ok=True)
for f in ['index.html', 'sw.js', 'manifest.webmanifest', '_headers', 'README.md']:
    if os.path.exists(os.path.join(OUT, f)): os.remove(os.path.join(OUT, f))
for d in ['shared'] + [s['id'] for s in subjects]:
    if os.path.isdir(os.path.join(OUT, d)): shutil.rmtree(os.path.join(OUT, d))

# ---------- shared ----------
cp(os.path.join(HERE, 'shared/core.css'), 'shared/core.css')
cp(os.path.join(HERE, 'shared/core.js'), 'shared/core.js')
for name, (dst, src) in VENDOR.items(): cp(src, dst)
NOTES = ['notes.css', 'site.css', 'scenes.js', 'notes.js', 'site.js']
HOME = ['game.css', 'art.js', 'game.js']  # and cat.json, written with the home page
for f in HOME: cp(os.path.join(HERE, 'home', f), 'shared/home/' + f)
for f in NOTES: cp(os.path.join(HERE, 'shared/notes', f), 'shared/notes/' + f)

# ---------- subjects in the notes design: a home page and one page per chapter ----------
NOTE_FONTS = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Literata:opsz,wght@7..72,500;7..72,600&display=swap'
INDEX = 'index.html' if PREVIEW else ''
FIND = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5 14 14"/></svg>'

def notes_files(s):
    """Everything the subject publishes, home page first. Folders end with / and stand for their index.html."""
    base = os.path.join(HERE, 'subjects', s['id']); out = ['home.css', 'home.js', 'search.json']
    out += ['common/' + f for f in sorted(os.listdir(base + '/common'))]
    for p in s['pages']:
        out += [p['dir'] + '/'] + [p['dir'] + '/' + f for f in sorted(os.listdir(base + '/' + p['dir'])) if f != 'main.html']
    return out

def text(h): return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', h)).split())
def sections(body):
    """(id, number, short name, heading, sub-headings, key words and short table cells) of every section with a data-name"""
    out = []
    for m in re.finditer(r'<section class="n-sheet[^>]*>', body):
        tag = m.group(0); at = lambda k: html.unescape((re.search(k + r'="([^"]*)"', tag) or [0, ''])[1])
        if not at('data-name'): continue
        end = body.find('<section class="n-sheet', m.end()); part = body[m.end():end if end > 0 else None]
        head = re.search(r'<h2[^>]*>(.*?)</h2>', part, re.S)
        title = re.sub(r'^[\d.]+ ', '', text(head[1])) if head else at('data-name')
        more = [text(x[1]) for x in re.findall(r'<(h3|dt|b|td)(?: class="name")?>(.*?)</\1>', part, re.S) if x[0] != 'td' or len(text(x[1])) < 30]
        more = [x for x in dict.fromkeys(more) if x and len(x) < 90 and not x.startswith('Summary of')]
        out.append((at('id'), at('data-no'), at('data-name'), title, ' · '.join(more)))
    return out
def js_list(src, start):
    """An array of plain strings and numbers from a data file, read as JSON"""
    a = src.index(start) + len(start) - 1; return json.loads(re.sub(r',\s*\]$', ']', src[a:src.index('\n];', a)] + '\n]'))

def notes_page(s, site, body, up, page=None):
    """One page: head, top bar, the body from main.html, scripts. up is the way back to the site root."""
    kit = up + 'shared/notes/'; name = page['title'] if page else s['title']; sub = up + s['id'] + '/' + INDEX
    desc = page['about'] if page else s['description']
    css = ([] if page else ['home.css']) if not page else page.get('css', [])
    js = page['scripts'] if page else ['home.js']
    # practice pages also have links to each other in the top bar, so a long subject name gives way to its short one
    called = s['short'] if page and not page.get('ch') and len(s['title']) > 22 else s['title']
    where = f'<a href="{sub}">{E(called)}</a>' + (f'Chapter {page["ch"]} of {len(s["chapters"])}' if page and page.get('ch') else '')
    labs = ''
    if page and not page.get('ch'):
        labs = f'<nav class="l-pages" aria-label="{E(s["title"])} practice pages">' + ''.join(f'<a href="../{p["dir"]}/{INDEX}"{" aria-current=" + chr(34) + "page" + chr(34) if p is page else ""}>{E(p["name"])}</a>' for p in s['pages'] if not p.get('ch')) + '</nav>'
    if not page: where = E(s['code'])+' '+E(s['title'])
    if PREVIEW: body = re.sub(r'href="((?:\.\./)?(?:' + '|'.join(p['dir'] for p in s['pages']) + r')/)(?=[#?"])', r'href="\1index.html', body)
    data = json.dumps({**site, 'page': page['dir'] if page else '', 'root': '../' if page else '', 'hub': up}, ensure_ascii=False).replace('</', '<\\/')
    three = f'{up}{VENDOR["three"][0]}'
    return f'''<!doctype html>
<html lang="en" data-subject="{s["kit"]}" data-ch="{page.get("ch") or page["dir"].split("-")[0] if page else "home"}">
<head>
<meta charset="utf-8">
<script>try{{if(localStorage.getItem("nl2-mode")==="dim")document.documentElement.dataset.mode="dim"}}catch(e){{}}</script>{"" if page else forward(s)}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(name)}: notewithliqi</title>
<meta name="description" content="{E(desc)}">
<meta name="theme-color" content="#fdfcfe">
<meta property="og:type" content="website">
<meta property="og:title" content="{E(name)} · notewithliqi">
<meta property="og:description" content="{E(desc)}">
<link rel="icon" href="{up}icons/icon-192.png" type="image/png">
<link rel="apple-touch-icon" href="{up}icons/apple-touch-icon.png">
<link rel="manifest" href="{up}manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="notewithliqi">
<link rel="preload" href="{three}" as="script">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{E(NOTE_FONTS)}">
{f'<link rel="stylesheet" href="{E(page["fonts"])}">' + chr(10) if page and page.get("fonts") else ""}<link rel="stylesheet" href="{kit}notes.css">
<link rel="stylesheet" href="{kit}site.css">
{"".join(f'<link rel="stylesheet" href="{c}">' + chr(10) for c in css)}</head>
<body>
<a class="s-skip" href="#main">Skip to the notes</a>
<noscript><p style="padding:16px">The notes below work without JavaScript. The pictures, games and quizzes need it.</p></noscript>
<header class="n-top"><div><a class="s-brand" href="{up}{INDEX}" title="All subjects"><strong>notewithliqi</strong></a><span class="where">{where}</span>{labs}<span class="s-off" hidden>Offline</span><button class="n-btn s-find" type="button" title="Ctrl+K">{FIND}Find a topic</button><span id="n-tools"></span></div></header>
{body.rstrip()}
<script>window.NLSITE={data}</script>
<script src="{three}"></script>
<script src="{kit}scenes.js"></script>
<script src="{kit}notes.js"></script>
<script src="{kit}site.js"></script>
{chr(10).join(f'<script src="{j}"></script>' for j in js)}
{sw_reg(up + "sw.js")}
</body>
</html>
'''

def forward(s):
    """Links and bookmarks to the old one-page version, such as /data-viz/#ch2 or /data-viz/#excel, go to the new page."""
    to = {k: (v if isinstance(v, str) else v[0]) for k, v in s.get('old', {}).items()}
    if PREVIEW: to = {k: v.replace('/', '/index.html', 1) for k, v in to.items()}
    return f'''
<script>(function(){{var to={json.dumps(to)},go=function(){{var t=to[location.hash.slice(1)];if(t)location.replace(t)}};go();addEventListener("hashchange",go)}})()</script>'''

def step(p, word, cls):
    return f'<a class="{cls}" href="../{p["dir"]}/{INDEX}"><small>{word}</small><b>{"Chapter " + str(p["ch"]) + ": " if p.get("ch") else ""}{E(p["name"])}</b></a>'
def build_notes(s):
    base = 'subjects/' + s['id'] + '/'; pages = s['pages']; bodies = {p['dir']: rd(base + p['dir'] + '/main.html') for p in pages}
    found = {p['dir']: sections(bodies[p['dir']]) for p in pages}
    data = rd(base + 'practice/data.js'); terms = js_list(data, 'const GL=[')
    s['quiz'] = len(re.findall(r'^ \[".*\],?$', data[data.index('const QADD='):data.index('const GL=[')], re.M))
    s['chapters'] = [p['name'] for p in pages if p.get('ch')]
    # every old address must lead to a section that exists
    for k, v in s.get('old', {}).items():
        for t in ([v] if isinstance(v, str) else v):
            d, h = t.split('/'); assert d in found and (not h or h[1:] in [x[0] for x in found[d]]), (k, t)
    site = {'id': s['id'], 'title': s['title'], 'prefix': s['prefix'], 'kit': s['kit'], 'index': INDEX, 'cards': len(terms), 'find': s.get('find', ''), 'old': s.get('old', {}),
            'pages': [{'d': p['dir'], 'ch': p.get('ch', 0), 'name': p['name'], 'about': p['about'], 's': [x[:3] for x in found[p['dir']]]} for p in pages]}
    for i, p in enumerate(pages):
        nav = ''
        if i: nav += step(pages[i - 1], 'Previous', 'back')
        if i + 1 < len(pages): nav += step(pages[i + 1], 'Next', 'fwd')
        if p.get('ch'): nav += f'<a class="quiz" href="../practice/{INDEX}?ch={p["ch"]}#quiz"><small>Ready to test yourself?</small><b>Take the Chapter {p["ch"]} quiz</b></a>'
        body = bodies[p['dir']]; assert body.count('{{NEXT}}') == 1 and body.count('<main ') == 1, p['dir']
        body = body.replace('{{NEXT}}', f'<nav class="s-next" aria-label="More pages">{nav}</nav>').replace('<main ', '<main id="main" ')
        wr(f'{s["id"]}/{p["dir"]}/index.html', notes_page(s, site, body, '../../', p))
    home = rd(base + 'main.html')
    for k, v in {'SECTIONS': sum(1 for x in found.values() for y in x if y[1]), 'QUIZ': s['quiz'], 'CARDS': len(terms)}.items(): home = home.replace('{{' + k + '}}', str(v))
    assert '{{' not in home
    wr(s['id'] + '/index.html', notes_page(s, site, home, '../'))
    wr(s['id'] + '/search.json', json.dumps({'s': [[d, x[0], x[1], x[3], x[4]] for d, v in found.items() for x in v], 't': terms}, ensure_ascii=False, separators=(',', ':')))
    for f in notes_files(s):
        if not f.endswith('/') and f != 'search.json': cp(os.path.join(HERE, base + f), s['id'] + '/' + f)

# ---------- subject pages ----------
shell_t = rd('shared/shell.html')
for s in live:
    if s.get('kind') == 'notes': build_notes(s); continue
    sid = s['id']
    base = 'subjects/' + sid + '/'
    shell = (shell_t.replace('{{HUB}}', HUB_FROM_SUBJECT)
             .replace('{{CODE_HTML}}', f'<span class="code">{E(s["code"])} · </span>' if s.get('code') else '')
             .replace('{{TITLE}}', E(s['title'])))
    css = ''.join(f'<link rel="stylesheet" href="{c}">\n' for c in s.get('css', []))
    scripts = '\n'.join(f'<script src="{j}"></script>' for j in s.get('scripts', ['labs.js']))
    vend = ''.join(f'<script src="../{VENDOR[v][0]}"></script>\n' for v in s.get('vendor', []))
    pre = ''.join(f'<link rel="preload" href="../{VENDOR[v][0]}" as="script">\n' for v in s.get('vendor', []))
    page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(s["title"])}</title>
<meta name="description" content="{E(s["description"])}">
<meta name="theme-color" content="#0D131E">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="website">
<meta property="og:title" content="{E(s["title"])} · notewithliqi">
<meta property="og:description" content="{E(s["description"])}">
<link rel="icon" href="../icons/icon-192.png" type="image/png">
<link rel="apple-touch-icon" href="../icons/apple-touch-icon.png">
<link rel="manifest" href="../manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="notewithliqi">
{pre}{FONTS}
<link rel="stylesheet" href="../shared/core.css">
{css}</head>
<body>
<noscript><p style="padding:16px;color:#E7EBF3">This site needs JavaScript for its labs, flashcards and quiz. The notes still display without it.</p></noscript>
{shell.rstrip()}
{rd(base + "main.html").rstrip()}
</div>

{vend}<script src="data.js"></script>
<script src="../shared/core.js"></script>
{scripts}
{sw_reg("../sw.js")}
</body>
</html>
'''
    wr(sid + '/index.html', page)
    for f in subject_files(s):
        cp(os.path.join(HERE, base + f), sid + '/' + f)

# ---------- home page ----------
def home_entry(s):
    """What the home page needs to know about a subject: its book, its chapters with their numbered sections, its practice pages"""
    k = s['book']; pages = s.get('pages', []); has = {p['dir']: sections(rd('subjects/' + s['id'] + '/' + p['dir'] + '/main.html')) for p in pages}
    return {'k': s['kit'], 'id': s['id'], 'prefix': s['prefix'], 'href': s['id'] + '/', 'code': s['code'], 'name': k['name'], 'title': s['title'],
            'col': k['spine'], 'ink': k['ink'], 'about': k['about'], 'key': k['remember'], 'drill': bool(s.get('drill')), 'old': s.get('old', {}),
            'cards': '#cards' if any(x[0] == 'cards' for x in has['practice']) else '#glossary',
            'c': [{'d': p['dir'], 'name': p['name'], 's': [[x[0], x[1]] for x in has[p['dir']] if x[1]]} for p in pages if p.get('ch')],
            'p': [{'d': p['dir'], 'name': p['name'], 'about': p['about']} for p in pages if not p.get('ch')]}
for s in live: assert s.get('kind') == 'notes' and 'book' in s, s['id'] + ': the home page needs the notes design and "book" in subjects.json'
data = json.dumps({'index': 'index.html' if PREVIEW else '', 'subjects': [home_entry(s) for s in live]}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
# the cat on the home page asks from every subject's quiz: [chapter, question, answers, right one, why]
def quiz_bank(s):
    src = rd('subjects/' + s['id'] + '/practice/data.js'); src = src[src.index('const QADD='):src.index('const GL=[')]; out = []; ch = 0
    for l in src.splitlines():
        m = re.match(r'(?:const QADD=\{|\s*\]?,?\s*)"?(\d+)"?:\s*\[', l)
        if m: ch = int(m[1])
        if re.match(r'^ \[".*\],?$', l): out.append([ch] + json.loads(l.strip().rstrip(',')))
    # Data Visualization turns straight quotes into curly ones when its page opens; the others hold code, so theirs stay as written
    if '“$1”' in rd('subjects/' + s['id'] + '/practice/data.js'):
        curl = lambda x: [curl(y) for y in x] if isinstance(x, list) else re.sub(r'"([^"]*)"', r'“\1”', x).replace("'", '’') if isinstance(x, str) else x
        out = curl(out)
    assert len(out) == s['quiz'] and all(0 < q[0] <= len(s['chapters']) and 0 <= q[3] < len(q[2]) for q in out), s['id'] + ': quiz bank not read'
    return out
wr('shared/home/cat.json', json.dumps({s['kit']: quiz_bank(s) for s in live}, ensure_ascii=False, separators=(',', ':')))
hub = (rd('hub.html').replace('{{HOME_JSON}}', data)
       .replace('{{LINKS}}', ''.join(f'<li><a href="{link(s["id"])}">{E(s["title"])}</a></li>' for s in live))
       .replace('{{IDS}}', json.dumps([s['id'] for s in subjects]))
       .replace('{{LEGACY}}', link(live[0]['id']))
       .replace('{{SW}}', sw_reg('sw.js')))
assert '{{' not in hub
wr('index.html', hub)

# ---------- icons ----------
BG, AMBER, TEAL = (13, 19, 30), (245, 184, 61), (79, 209, 197)
def icon(size, maskable=False, path=None):
    p = os.path.join(OUT, path); os.makedirs(os.path.dirname(p), exist_ok=True)
    if os.path.exists(p): return  # already drawn; delete the file to draw it again
    from PIL import Image, ImageDraw
    S = size * 4
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if maskable: d.rectangle([0, 0, S, S], fill=BG); scale = 0.58
    else: d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * .22), fill=BG); scale = 0.78
    box = S * scale; ox = (S - box) / 2; bw, gap, bh = box * .40, box * .12, box * .62; top = (S - bh) / 2
    d.rounded_rectangle([ox + box * .04, top, ox + box * .04 + bw, top + bh], radius=int(bw * .18), fill=AMBER)
    x2 = ox + box * .04 + bw + gap
    d.rounded_rectangle([x2, top, x2 + bw, top + bh], radius=int(bw * .18), fill=TEAL)
    im.resize((size, size), Image.LANCZOS).save(p)
icon(192, path='icons/icon-192.png'); icon(512, path='icons/icon-512.png')
icon(512, maskable=True, path='icons/maskable-512.png'); icon(180, maskable=True, path='icons/apple-touch-icon.png')
ICONS = ['icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png']

# ---------- manifest ----------
shortcuts = [{"name": s['title'], "short_name": s['short'], "url": './' + s['id'] + '/'} for s in live]
extra = [[{"name": n, "url": './' + s['id'] + '/' + h} for n, h in s.get('shortcuts', [])] for s in live]
while any(extra):  # round-robin so every subject gets a shortcut before any gets two
    for lst in extra:
        if lst: shortcuts.append(lst.pop(0))
manifest = {
    "name": "notewithliqi", "short_name": "notewithliqi",
    "description": "Interactive revision notes for university subjects: 3D labs, flashcards, quizzes and timed exams. Works offline.",
    "start_url": "./", "scope": "./", "display": "standalone",
    "background_color": "#2e2546", "theme_color": "#2e2546",
    "icons": [{"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
              {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
              {"src": "icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}],
    "shortcuts": shortcuts[:4],
}
wr('manifest.webmanifest', json.dumps(manifest, indent=2, ensure_ascii=False))

if PREVIEW:
    print('preview built ->', OUT); sys.exit()

# ---------- service worker ----------
STATIC = [VENDOR[v][0] for v in VENDOR] + ICONS
PAGES = ['./', 'shared/core.css', 'shared/core.js', 'manifest.webmanifest'] + ['shared/home/' + f for f in HOME + ['cat.json']] + ['shared/notes/' + f for f in NOTES]
for s in live: PAGES += [s['id'] + '/'] + [s['id'] + '/' + f for f in subject_files(s)]
def digest(files, n=10):
    h = hashlib.sha256()
    for f in files: h.update(open(os.path.join(OUT, 'index.html' if f == './' else (f + 'index.html' if f.endswith('/') else f)), 'rb').read())
    return h.hexdigest()[:n]
sv, pv = digest(STATIC), digest(PAGES)
sw = r'''/* notewithliqi service worker
   - vendor libraries and icons: cache first (their file names change when their content does)
   - pages, shared engine and subject files: network first, cached copy when offline
   - Google Fonts: cached, refreshed in the background
   A new worker takes over immediately; because everything that changes is fetched network-first,
   a page never mixes an old engine with new content. */
const STATIC = "nlq-static-%SV%";
const PAGES = "nlq-pages-%PV%";
const FONTS = "nlq-fonts";
const STATIC_FILES = %STATIC%;
const PAGE_FILES = %PAGES%;
const SUBJECT_DIRS = %DIRS%;

self.addEventListener("install", e => {
  e.waitUntil(Promise.all([
    caches.open(STATIC).then(c => c.addAll(STATIC_FILES)),
    caches.open(PAGES).then(c => c.addAll(PAGE_FILES.map(u => new Request(u, { cache: "no-cache" }))))
  ]).then(() => self.skipWaiting()));
});
self.addEventListener("message", e => { if (e.data === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== STATIC && k !== PAGES && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const scope = new URL(self.registration.scope);
// one cache key per page: /big-data/index.html and /big-data/ are the same page; query and hash ignored
function keyOf(url) {
  const u = new URL(url); u.hash = ""; u.search = "";
  if (u.pathname.endsWith("/index.html")) u.pathname = u.pathname.slice(0, -10);
  return u.href;
}
async function fromNetwork(req, ms) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(req, { signal: ctl.signal }); } finally { clearTimeout(t); }
}
async function networkFirst(req, isPage) {
  const cache = await caches.open(PAGES), key = keyOf(req.url);
  try {
    const res = await fromNetwork(req, isPage ? 4000 : 6000);
    if (res.ok && res.type === "basic" && !res.redirected) cache.put(key, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(key) || await caches.match(key);
    if (hit) return hit;
    if (isPage) {  // offline and never opened: fall back to that subject's home, then the hub
      const p = new URL(key).pathname, dir = SUBJECT_DIRS.find(d => p.startsWith(new URL(d, scope).pathname));
      return (dir && await cache.match(new URL(dir, scope).href)) || await cache.match(scope.href) || Response.error();
    }
    return Response.error();
  }
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    const rel = url.pathname.slice(scope.pathname.length);
    if (rel.startsWith("vendor/") || rel.startsWith("icons/")) {
      e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(STATIC).then(c => c.put(req, copy)); }
        return res;
      })));
      return;
    }
    if (rel === "sw.js") return;
    e.respondWith(networkFirst(req, req.mode === "navigate"));
    return;
  }
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
  }
});
'''
sw = (sw.replace('%SV%', sv).replace('%PV%', pv).replace('%STATIC%', json.dumps(STATIC))
      .replace('%PAGES%', json.dumps(PAGES)).replace('%DIRS%', json.dumps([s['id'] + '/' for s in live])))
wr('sw.js', sw)

# ---------- Netlify headers ----------
wr('_headers', '''# Netlify headers: caching + security
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; worker-src 'self'; manifest-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'

# everything else uses Netlify's default (public, max-age=0, must-revalidate): browsers re-check on every visit

# the service worker must never be cached by the browser
/sw.js
  Cache-Control: no-cache, no-store, must-revalidate

/manifest.webmanifest
  Content-Type: application/manifest+json

# versioned file names: safe to cache for a year
/vendor/*
  Cache-Control: public, max-age=31536000, immutable

/icons/*
  Cache-Control: public, max-age=604800

# source files are public in the repo anyway; just keep them out of search results
/src/*
  X-Robots-Tag: noindex
''')

# ---------- README ----------
rows = '\n'.join(f"| `{s['id']}/` | {s['title']}{' (' + s['code'] + ')' if s.get('code') else ''} |" for s in live)
wr('README.md', f"""# notewithliqi

Interactive revision notes. The home page lists every subject; each subject has its own chapters,
3D/2D labs, flashcards, quizzes and timed exams. Summarised from lecture slides; not official course material.

## Folders
| Path | What it is |
| --- | --- |
| `index.html` | Home page: a pixel game where every subject is a book; shows progress and continues where you left off |
{rows}
| `shared/core.css`, `shared/core.js` | Engine for one-page subjects (layout, navigation, search, quiz, flashcards, exam, drill, 3D toolkit); no subject uses it now |
| `shared/home/` | The home page: a pixel desk on a balcony, with a book for every subject, levels and quests |
| `shared/notes/` | The notes design, used by {' and '.join(s['title'] for s in live if s.get('kind') == 'notes')}: light and dim themes, 3D openings, one page per chapter, search |
| `vendor/` | Self-hosted three.js r128 (3D) and AlaSQL 4.4.0 (HiveQL and SQL practice) |
| `sw.js` | Service worker: offline support and caching |
| `manifest.webmanifest` | App name, icons and shortcuts for installing |
| `_headers` | Netlify caching and security headers |
| `icons/` | App and home-screen icons |
| `src/` | Source: `python3 src/build.py` regenerates everything above from it |

To add a subject: create `src/subjects/<folder>/`, add it to `src/subjects.json` with `"kind": "notes"`, its pages, and its book
under `"book"` (name, colours and text on the home page), then run the build. `src/build.py` explains the folders at the top.

Old links such as `/#ch2` or `/#quiz` still work: the home page forwards them to `/big-data/`.

## Deploy on Netlify from GitHub
1. Push this folder to a GitHub repository (these files at the repository root).
2. Netlify: **Add new site → Import an existing project → GitHub**, pick the repository.
3. Build command: *leave empty*. Publish directory: `.`
4. Every push to the main branch redeploys automatically. Deploys → any older deploy → **Publish deploy** rolls back.
""")
print('built', OUT, 'static', sv, 'pages', pv)
