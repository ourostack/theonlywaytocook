# Subsets the page's fonts to the characters and weights it uses, into public/fonts/.
# They are cached for a year under fixed names, so give a changed font a new name.
# uv run --with fonttools --with brotli scripts/fonts.py
import glob, re
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.subset import Subsetter, Options

text = ''.join(open(f, encoding='utf-8').read() for f in ['index.html', *glob.glob('src/*.ts')])
chars = set(re.sub(r'<[^>]+>', '', text)) | {chr(c) for c in range(0x20, 0x7f)} | set('’‘“”–—…½¼¾⅓⅔→éèçàâêîôûëïüñ×·•')
# (source, output, axis limits): only the weights the CSS asks for.
fonts = [
  ('@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal', 'fraunces', {'wght': (330, 600)}),
  ('@fontsource-variable/fraunces/files/fraunces-latin-opsz-italic', 'fraunces-italic', {'wght': (330, 400)}),
  ('@fontsource-variable/source-serif-4/files/source-serif-4-latin-opsz-normal', 'source-serif', {'wght': (400, 700)}),
  ('@fontsource-variable/source-serif-4/files/source-serif-4-latin-opsz-italic', 'source-serif-italic', {'wght': 400}),
  *[(f'@fontsource/ibm-plex-sans-condensed/files/ibm-plex-sans-condensed-latin-{w}-normal', f'plex-{w}', {}) for w in (400, 500, 600)],
]
for src, out, limits in fonts:
  font = TTFont(f'node_modules/{src}.woff2')
  if limits: font = instantiateVariableFont(font, limits)
  opts = Options(); opts.flavor = 'woff2'; opts.layout_features = ['*']
  sub = Subsetter(opts); sub.populate(unicodes=[ord(c) for c in chars]); sub.subset(font)
  font.flavor = 'woff2'; font.save(f'public/fonts/{out}.woff2')
