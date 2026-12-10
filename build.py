#!/usr/bin/env python3
"""Copy the shared blocks in partials/ into every page.

Each page marks the shared blocks like this:

    <!-- @include header -->
    ...generated, do not edit here...
    <!-- @end header -->

Edit partials/*.html, then run:  python3 build.py
To add a page: create it with the four markers (head, icons, header, footer) and add it to PAGES.
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent
SITE = 'https://bluntlycoded.github.io/jagdamba-group-site/'   # change when a custom domain is set

PAGES = {
    'index.html':         dict(home='', active='', wa='Jagdamba Group of Industries'),
    'construction.html':  dict(home='index.html', active='companies', wa='Shri Jagdamba Construction &amp; Co.'),
    'rice-mill.html':     dict(home='index.html', active='companies', wa='Shri Jagdamba Rice Mill'),
    'stone-crusher.html': dict(home='index.html', active='companies', wa='Shri Jagdamba Stone Crusher'),
    'kailash-kumar.html': dict(home='index.html', active='companies', wa='M/s Kailash Kumar'),
    '404.html':           dict(home='index.html', active='', wa='Jagdamba Group of Industries', contact='index.html#contact', enquiry='index.html#enquiry'),
}

partials = {p.stem: p.read_text() for p in (ROOT / 'partials').glob('*.html')}

def fill(text, name, cfg):
    vals = {
        'home': cfg['home'],
        'site': SITE,
        'canonical': SITE + ('' if name == 'index.html' else name),
        'active_companies': ' class="is-active" aria-current="true"' if cfg['active'] == 'companies' else '',
        'contact': cfg.get('contact', '#contact'),
        'enquiry': cfg.get('enquiry', '#enquiry'),
        'wa_msg': 'Hello, I would like to know more about %s.' % cfg['wa'].rstrip('.'),
        'division': name[:-5] if cfg['active'] == 'companies' else '',
    }
    out = re.sub(r'\{\{(\w+)\}\}', lambda m: vals[m.group(1)], text)
    if name == '404.html':  # not a real URL: no canonical / og:url
        out = re.sub(r'  <link rel="canonical"[^\n]*\n  <meta property="og:url"[^\n]*\n', '', out)
    return out

changed = 0
for name, cfg in PAGES.items():
    path = ROOT / name
    if not path.exists():
        print('missing', name); continue
    src = path.read_text()
    def repl(m):
        key = m.group(1)
        if key not in partials:
            sys.exit('%s: no partials/%s.html' % (name, key))
        return '<!-- @include %s -->\n%s<!-- @end %s -->' % (key, fill(partials[key], name, cfg), key)
    out = re.sub(r'<!-- @include (\w+) -->\n.*?<!-- @end \1 -->', repl, src, flags=re.S)
    if out != src:
        path.write_text(out); changed += 1
        print('updated', name)
print('%d page(s) updated' % changed)
