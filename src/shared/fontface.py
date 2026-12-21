# K-048: bundled fonts (SIL Open Font License 1.1, from Fontsource; licences in fonts/OFL-*.txt), so no page loads fonts from Google.
import base64, os
_D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts')
def fontface(family, file, weight):
    b = base64.b64encode(open(os.path.join(_D, file), 'rb').read()).decode()
    return '@font-face{font-family:"%s";src:url(data:font/woff2;base64,%s) format("woff2");font-weight:%s;font-display:swap}' % (family, b, weight)
def style(*faces):
    return '<style>' + ''.join(fontface(*f) for f in faces) + '</style>'
