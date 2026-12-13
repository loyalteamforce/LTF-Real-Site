#!/usr/bin/env python3
"""Ödül sahnesindeki mor renkleri tema tokenlarına bağlar (canvas, CSS ve three.js).
- CSS içinde: var(--altin-*) / color-mix.
- Canvas dizelerinde: ${TK.a0} gibi "r,g,b" yer tutucuları (TK çalışma anında tokenlardan okunur).
- three.js 0x.. sayılarında: TKN.a0 gibi sayılar.
Kullanım: python3 araclar/mor-altin.py dosya...
"""
import re, sys, colorsys


def sinif(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    hu = h * 360
    mor = (240 <= hu <= 320 and s > .2) or (l > .85 and b > g + 8 and r > g)
    if not mor:
        return None
    if l < .16: return 'g0' if l < .07 else ('g1' if l < .11 else 'g3')
    if l > .86: return 'a0'
    if l > .55: return 'a1'
    return 'a2'


CSSK = {'a0': '--altin-0', 'a1': '--altin-1', 'a2': '--altin-2', 'g0': '--gece-0', 'g1': '--gece-1', 'g3': '--gece-3'}
YARDIMCI = ("// Renkler tema tokenlarından okunur (canvas ve three.js var() okuyamaz)\n"
            "const TKV = n => (getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#D9BC82').replace('#', '');\n"
            "const TK = {}, TKN = {};\n"
            "[['a0', '--altin-0'], ['a1', '--altin-1'], ['a2', '--altin-2'], ['g0', '--gece-0'], ['g1', '--gece-1'], ['g3', '--gece-3']].forEach(([k, n]) => {\n"
            "  const h = TKV(n); TKN[k] = parseInt(h, 16); TK[k] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');\n"
            "});\n")

for f in sys.argv[1:]:
    s = open(f, encoding='utf8').read()
    out = []
    say = 0
    for ln in s.split('\n'):
        canvas = bool(re.search(r'addColorStop|fillStyle|strokeStyle|shadowColor|createLinear|createRadial', ln))
        if canvas:
            # tırnaklı dizeleri ters tırnağa çevir ki ${} çalışsın
            ln = re.sub(r"'((?:rgba?\(|#)[^']*)'", lambda m: '`' + m.group(1) + '`', ln)

            def rgb(m):
                global_say[0] += 1
                k = sinif(int(m.group(2)), int(m.group(3)), int(m.group(4)))
                if not k: global_say[0] -= 1; return m.group(0)
                return '%s(${TK.%s}%s' % (m.group(1), k, m.group(5))
            global_say = [0]
            ln = re.sub(r'(rgba?)\((\d+),\s*(\d+),\s*(\d+)(\s*[,)])', rgb, ln)

            def hx(m):
                h = m.group(1)
                r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
                k = sinif(r, g, b)
                if not k: return m.group(0)
                global_say[0] += 1
                return 'rgb(${TK.%s})' % k
            ln = re.sub(r'#([0-9a-fA-F]{6})\b', hx, ln)
            say += global_say[0]
        elif re.search(r'0x[0-9a-fA-F]{6}', ln):
            def hx3(m):
                h = m.group(1); r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
                k = sinif(r, g, b)
                if not k: return m.group(0)
                return 'TKN.%s' % k
            n0 = ln; ln = re.sub(r'0x([0-9a-fA-F]{6})\b', hx3, ln); say += n0 != ln
        else:
            def rgbc(m):
                k = sinif(int(m.group(1)), int(m.group(2)), int(m.group(3)))
                if not k: return m.group(0)
                a = m.group(4)
                if a is None or float(a) >= 1: return 'var(%s)' % CSSK[k]
                return 'color-mix(in srgb,var(%s) %g%%,transparent)' % (CSSK[k], float(a) * 100)
            def hxc(m):
                h = m.group(1); r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
                k = sinif(r, g, b)
                return 'var(%s)' % CSSK[k] if k else m.group(0)
            if not re.search(r'stop-color=|fill="|stroke="', ln):
                n0 = ln
                ln = re.sub(r'rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)', rgbc, ln)
                ln = re.sub(r'#([0-9a-fA-F]{6})\b', hxc, ln)
                say += n0 != ln
        out.append(ln)
    s = '\n'.join(out)
    if 'const TK = {}' not in s:
        # ilk "const " satırından önce yardımcıyı ekle (importlardan sonra)
        i = s.index('\nconst ') + 1
        s = s[:i] + YARDIMCI + s[i:]
    open(f, 'w', encoding='utf8').write(s)
    print(f, say)
