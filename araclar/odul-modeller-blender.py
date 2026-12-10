# Kullanım: pip install bpy==5.3.1 ; python araclar/odul-modeller-blender.py odul-modeller.json
# Blender (bpy) ile ödül sahnesinin 3D modelleri -> site için sade JSON (Y yukarı)
import bpy, bmesh, json, math, sys
from mathutils import Vector, Matrix

OUT = sys.argv[-1]

def temizle():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(ad, renk, metal=0.0, puruz=0.5, isik=(0, 0, 0), isik_g=0.0, tur='std'):
    return {'ad': ad, 'c': list(renk), 'm': metal, 'r': puruz, 'e': list(isik), 'ei': isik_g, 't': tur}

def obje(ad, bm):
    me = bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(ad, me); bpy.context.scene.collection.objects.link(ob)
    return ob

def bevel(ob, w, seg=3, aci=40):
    m = ob.modifiers.new('bv', 'BEVEL'); m.width = w; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(aci); m.harden_normals = False
    return ob

def yumusak(ob, aci=35):
    for p in ob.data.polygons: p.use_smooth = True
    m = ob.modifiers.new('sm', 'SMOOTH_BY_ANGLE') if hasattr(bpy.types, 'NodesModifier') and False else None
    ob['aci'] = aci
    return ob

def disa(ob, malz, pivot=None):
    """modifiers uygulanmış, üçgenlenmiş, açıya göre bölünmüş normallerle dışa aktar"""
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg); me = ev.to_mesh()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces[:])
    aci = math.radians(ob.get('aci', 0)) if ob.get('aci') else None
    bm.normal_update()
    P, N, I, sozluk = [], [], [], {}
    mw = ob.matrix_world
    for f in bm.faces:
        for lp in f.loops:
            v = lp.vert
            if aci is not None and f.smooth:
                # komşu yüzlerden açısı küçük olanların ortalaması (sert kenarlar korunur)
                n = Vector((0, 0, 0))
                for f2 in v.link_faces:
                    if f2.normal.angle(f.normal, 0) <= aci: n += f2.normal * f2.calc_area()
                n = n.normalized() if n.length > 0 else f.normal
            else:
                n = f.normal
            w = mw @ v.co; nw = (mw.to_3x3() @ n).normalized()
            if pivot: w = w - Vector(pivot)
            p = (round(w.x, 4), round(w.z, 4), round(-w.y, 4)); nn = (round(nw.x, 3), round(nw.z, 3), round(-nw.y, 3))
            k = p + nn
            if k not in sozluk:
                sozluk[k] = len(P) // 3; P.extend(p); N.extend(nn)
            I.append(sozluk[k])
    bm.free(); ev.to_mesh_clear()
    d = dict(malz); d.update({'p': P, 'n': N, 'i': I})
    return d

def silindir(r, h, seg=64, z=0):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=r, depth=h, matrix=Matrix.Translation((0, 0, z)))
    return bm

def yildiz_bm(r1, r2, h, n=5, z=0):
    bm = bmesh.new(); vs = []
    for i in range(n * 2):
        a = math.pi / 2 + i * math.pi / n; r = r1 if i % 2 == 0 else r2
        vs.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r, z - h / 2)))
    f = bm.faces.new(vs)
    ex = bmesh.ops.extrude_face_region(bm, geom=[f]); top = [e for e in ex['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=top, vec=(0, 0, h))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm

ALTIN = mat('altin', (1.0, 0.74, 0.32), 1.0, 0.24)
ALTIN_A = mat('altin2', (1.0, 0.86, 0.55), 1.0, 0.14)
MODEL = {}

# ---------- puan sikkesi ----------
temizle()
bm = silindir(1.0, 0.2, 96)
# iki yüzde içe basamak: kenar halkası yükselir
for z in (0.1, -0.1):
    cap = [f for f in bm.faces if abs(f.calc_center_median().z - z) < 1e-4 and len(f.verts) > 8][0]
    r = bmesh.ops.inset_region(bm, faces=[cap], thickness=0.14, depth=0)
    r2 = bmesh.ops.inset_region(bm, faces=[cap], thickness=0.02, depth=-0.05)
ob = obje('sikke', bm); bevel(ob, 0.018, 2, 30); yumusak(ob, 30)
st1 = obje('sikke_y1', yildiz_bm(0.5, 0.21, 0.12, z=0.06)); bevel(st1, 0.02, 2, 50)
st2 = obje('sikke_y2', yildiz_bm(0.5, 0.21, 0.12, z=-0.06)); bevel(st2, 0.02, 2, 50)
MODEL['sikke'] = {'parca': [disa(ob, ALTIN), disa(st1, ALTIN_A), disa(st2, ALTIN_A)], 'boy': 2.0}

# ---------- kristal ----------
temizle()
bm = bmesh.new(); n = 8
ust = bm.verts.new((0, 0, 1.35)); alt = bm.verts.new((0, 0, -1.05))
h1 = [bm.verts.new((math.cos(i * 2 * math.pi / n) * .62, math.sin(i * 2 * math.pi / n) * .62, .25)) for i in range(n)]
h2 = [bm.verts.new((math.cos((i + .5) * 2 * math.pi / n) * .5, math.sin((i + .5) * 2 * math.pi / n) * .5, .62)) for i in range(n)]
for i in range(n):
    j = (i + 1) % n
    bm.faces.new((h1[i], h1[j], h2[i])); bm.faces.new((h2[i], h1[j], h2[j])); bm.faces.new((h2[i], h2[j], ust)); bm.faces.new((alt, h1[j], h1[i]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
ob = obje('kristal', bm)
MODEL['kristal'] = {'parca': [disa(ob, mat('kristal', (0.62, 0.42, 1.0), 0.0, 0.03, (0.45, 0.2, 1.0), 0.35, 'cam'))], 'boy': 2.4}

# ---------- yıldız ----------
temizle()
bm = yildiz_bm(1.0, 0.42, 0.34)
ob = obje('yildiz', bm); bevel(ob, 0.08, 3, 40)
# ortası kabarık: üst ve alt yüzü tepe noktasına çek
MODEL['yildiz'] = {'parca': [disa(ob, mat('yildiz', (1.0, 0.82, 0.45), 1.0, 0.18))], 'boy': 2.0}

# ---------- parşömen ----------
temizle()
kag = obje('kagit', silindir(0.28, 1.5, 48)); kag.rotation_euler = (0, math.pi / 2, 0); bevel(kag, 0.02, 2, 30); yumusak(kag, 40)
sap1 = obje('sap1', silindir(0.12, 0.3, 32, 0)); sap1.location = (0.88, 0, 0); sap1.rotation_euler = (0, math.pi / 2, 0); bevel(sap1, 0.04, 3, 30); yumusak(sap1)
sap2 = obje('sap2', silindir(0.12, 0.3, 32, 0)); sap2.location = (-0.88, 0, 0); sap2.rotation_euler = (0, math.pi / 2, 0); bevel(sap2, 0.04, 3, 30); yumusak(sap2)
bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=.3, radius2=.3, depth=.12)
kur = obje('kurdele', bm); kur.rotation_euler = (0, math.pi / 2, 0); yumusak(kur)
bpy.context.view_layer.update()
MODEL['parsomen'] = {'parca': [disa(kag, mat('kagit', (0.93, 0.84, 0.62), 0, 0.7)), disa(sap1, ALTIN), disa(sap2, ALTIN), disa(kur, mat('kurdele', (0.65, 0.08, 0.16), 0.1, 0.45))], 'boy': 2.2}

# ---------- sandık (kapak ayrı parça, menteşe arkada üstte) ----------
temizle()
gov = obje('govde', bmesh.new()); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(1.6, 1.0, 0.8), verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, .4), verts=bm.verts)
bm.to_mesh(gov.data); bm.free(); bevel(gov, .04, 2, 40)
bantlar = []
for x in (-.5, .5):
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=(.14, 1.04, .82), verts=b.verts); bmesh.ops.translate(b, vec=(x, 0, .41), verts=b.verts)
    o = obje('bant', b); bevel(o, .015, 2, 40); bantlar.append(o)
kl = bmesh.new(); bmesh.ops.create_cube(kl, size=1); bmesh.ops.scale(kl, vec=(.3, .06, .36), verts=kl.verts); bmesh.ops.translate(kl, vec=(0, -.52, .62), verts=kl.verts)
kilit = obje('kilit', kl); bevel(kilit, .03, 3, 40)
# kapak: yarım silindir
kb = bmesh.new(); bmesh.ops.create_cone(kb, cap_ends=True, segments=48, radius1=.5, radius2=.5, depth=1.6)
for v in kb.verts:
    if v.co.y < -1e-5: pass
bmesh.ops.bisect_plane(kb, geom=kb.verts[:] + kb.edges[:] + kb.faces[:], plane_co=(0, 0, 0), plane_no=(0, 1, 0), clear_inner=True)
bmesh.ops.contextual_create(kb, geom=[e for e in kb.edges if e.is_boundary])
kap = obje('kapak', kb); kap.rotation_euler = (0, math.pi / 2, 0); kap.rotation_euler = (math.pi / 2, 0, math.pi / 2)
kap.location = (0, 0, .8); bevel(kap, .03, 2, 40); yumusak(kap, 40)
kband = []
for x in (-.5, .5):
    b = bmesh.new(); bmesh.ops.create_cone(b, cap_ends=True, segments=48, radius1=.53, radius2=.53, depth=.15)
    bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, 0), plane_no=(0, 1, 0), clear_inner=True)
    bmesh.ops.contextual_create(b, geom=[e for e in b.edges if e.is_boundary])
    o = obje('kband', b); o.rotation_euler = (math.pi / 2, 0, math.pi / 2); o.location = (x, 0, .8); yumusak(o, 40); kband.append(o)
bpy.context.view_layer.update()
mente = (0, .5, .8)   # Blender koordinatı (arka üst kenar)
piv = (mente[0], mente[2], -mente[1])
AH = mat('ahsap', (0.36, 0.17, 0.07), 0.0, 0.55)
MODEL['sandik'] = {'parca': [disa(gov, AH)] + [disa(b, ALTIN) for b in bantlar] + [disa(kilit, ALTIN_A)],
                   'kapak': {'pivot': list(piv), 'parca': [disa(kap, AH, pivot=(0, 0, 0))] + [disa(b, ALTIN) for b in kband]}, 'boy': 1.9}
# kapak parçalarını menteşeye göre kaydır (JS: grup menteşede durur)
for prc in MODEL['sandik']['kapak']['parca']:
    p = prc['p']
    for k in range(0, len(p), 3): p[k] = round(p[k] - piv[0], 4); p[k + 1] = round(p[k + 1] - piv[1], 4); p[k + 2] = round(p[k + 2] - piv[2], 4)

# ---------- sunak ----------
temizle()
parca = []
TAS = mat('tas', (0.09, 0.06, 0.16), 0.3, 0.42)
for i, (r, h, z) in enumerate([(2.2, .28, .14), (1.8, .24, .4), (1.45, .2, .62)]):
    bm = silindir(r, h, 8, z); o = obje('kat%d' % i, bm); o.rotation_euler = (0, 0, math.pi / 8); bevel(o, .035, 2, 30)
    parca.append((o, TAS))
    t = bmesh.new(); bmesh.ops.create_cone(t, cap_ends=False, segments=8, radius1=r + .015, radius2=r + .015, depth=.035, matrix=Matrix.Translation((0, 0, z + h / 2 - .02)))
    to = obje('serit%d' % i, t); to.rotation_euler = (0, 0, math.pi / 8); parca.append((to, ALTIN))
rb = bmesh.new(); bmesh.ops.create_circle(rb, segments=96, radius=1.05)
e = bmesh.ops.extrude_edge_only(rb, edges=rb.edges[:]); vs = [v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)]
bmesh.ops.scale(rb, vec=(1.12, 1.12, 1), verts=vs); bmesh.ops.translate(rb, vec=(0, 0, .725), verts=rb.verts)
runik = obje('runik', rb)
bpy.context.view_layer.update()
MODEL['sunak'] = {'parca': [disa(o, m) for o, m in parca] + [disa(runik, mat('runik', (0.7, 0.4, 1.0), 0, .4, (0.65, 0.3, 1.0), 3.0, 'isik'))], 'boy': 0}

json.dump(MODEL, open(OUT, 'w'), separators=(',', ':'))
print('ok', {k: sum(len(p['i']) // 3 for p in v['parca']) for k, v in MODEL.items()})
