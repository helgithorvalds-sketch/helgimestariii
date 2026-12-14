"""3D plates for the SVIF homeowner film ("Nýi kaflinn"), built and rendered with Blender (bpy).

  python3 build_scene.py build                 -> out/scene.blend
  python3 build_scene.py still FRAME [FRAME..] -> out/still_####.jpg
  python3 build_scene.py render START END      -> frames/f_####.jpg (skips existing frames)

Env: RES=percent (default 100), SAMPLES (default 32).
Timing: the librosa beat grid in ../fyrirtaeki-2d/src/beats.json. Captions, the counter
and the end card are composited afterwards in Remotion (composition "Heimili3D").
"""
import json
import math
import os
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 24
R = math.radians

beats = json.load(open(os.path.join(HERE, "..", "fyrirtaeki-2d", "src", "beats.json")))
_b = beats["beats"]
PERIOD = (_b[-1] - _b[0]) / (len(_b) - 1)
_first = _b[beats["downbeatPhase"]]
ORIGIN = _first - math.floor(_first / (PERIOD * 4)) * PERIOD * 4


def B(k):
    return round((ORIGIN + k * PERIOD) * FPS)


def BAR(n):
    return B(n * 4)


def beat(scene, k):
    """Frame of beat k counted from the start of a scene."""
    return S[scene] + B(k) - B(0)


S = dict(intro=0, street=BAR(3), tasks=BAR(5), offers=BAR(7), category=BAR(9), system=BAR(11), send=BAR(13), outro=BAR(15))
END = S["outro"] + 6

# ------------------------------------------------------------------ materials

PAL = dict(
    cream="#f6f5ec", peach="#efe7da", chalk="#e1daca", sand="#c1b6a4", rose="#b29079", roseDeep="#9a7a64",
    stage="#4a4438", stageDeep="#2e2a24", ink="#2a2420", card="#fbf9f4", hint="#e2c4ae", cover="#3d372e",
    floor="#d3cbbe", wall="#f3efe6", roof="#b9a591", tile="#5b5346", kraft="#c9ad8c",
)


def lin(h):
    h = h.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i : i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1)


MATS = {}


def mat(name, rough=0.82, emit=0.0, alpha=1.0):
    k = (name, rough, emit, alpha)
    if k in MATS:
        return MATS[k]
    m = bpy.data.materials.new(f"{name}_{rough}_{emit}_{alpha}")
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(PAL[name])
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = lin(PAL[name])
        b.inputs["Emission Strength"].default_value = emit
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    MATS[k] = m
    return m


def img_mat(fname):
    if fname in MATS:
        return MATS[fname]
    m = bpy.data.materials.new(fname)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(os.path.join(HERE, "tex", fname))
    tex.extension = "EXTEND"
    nt.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.55
    MATS[fname] = m
    return m


# ------------------------------------------------------------------- helpers

FONTS = {}


def link(o, parent=None):
    if o.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(o)
    o.parent = parent
    return o


def empty(name, loc=(0, 0, 0), parent=None, rot=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    o.location = loc
    o.rotation_euler = rot
    return link(o, parent)


def box(name, loc, size, material, parent=None, bevel=0.03, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.location = loc
    o.rotation_euler = rot
    o.data.materials.append(material)
    if bevel:
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width = min(bevel, min(size) * 0.45)
        mod.segments = 3
        for p in o.data.polygons:
            p.use_smooth = True
    o.parent = parent
    return o


def cyl(name, loc, radius, depth, material, parent=None, rot=(0, 0, 0), verts=72):
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=depth, vertices=verts, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(material)
    o.parent = parent
    return o


def sphere(loc, radius, material, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, segments=40, ring_count=20, location=loc)
    o = bpy.context.object
    bpy.ops.object.shade_smooth()
    o.data.materials.append(material)
    o.parent = parent
    return o


def pill(name, w, h, t, material, parent):
    """Stadium-shaped tag lying in the local XY plane, as a single mesh."""
    n = 24
    ring = []
    for sx, a0 in ((1, -math.pi / 2), (-1, math.pi / 2)):
        for i in range(n + 1):
            a = a0 + math.pi * i / n
            ring.append((sx * (w - h) / 2 + math.cos(a) * h / 2, math.sin(a) * h / 2))
    m = len(ring)
    verts = [(x, y, t / 2) for x, y in ring] + [(x, y, -t / 2) for x, y in ring]
    faces = [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [(i, i + m, (i + 1) % m + m, (i + 1) % m) for i in range(m)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    o = link(bpy.data.objects.new(name, me), parent)
    o.data.materials.append(material)
    return o


def picture(fname, loc, w, h, parent, flip=False):
    """Textured plane in the local XY plane; flip=True faces -Z (reads right after a 180° page turn)."""
    bpy.ops.mesh.primitive_plane_add(size=1)
    o = bpy.context.object
    o.name = "pic_" + fname
    o.scale = (w, h, 1)
    bpy.ops.object.transform_apply(scale=True)
    o.location = loc
    if flip:
        o.rotation_euler = (0, math.pi, 0)
    o.data.materials.append(img_mat(fname))
    o.parent = parent
    return o


def text(body, loc, size, material, fnt="Jost-Light", parent=None, align="CENTER", spacing=1.0, rot=(0, 0, 0)):
    if fnt not in FONTS:
        FONTS[fnt] = bpy.data.fonts.load(os.path.join(HERE, "fonts", fnt + ".ttf"))
    cu = bpy.data.curves.new(body, "FONT")
    cu.body = body
    cu.font = FONTS[fnt]
    cu.size = size
    cu.align_x = align
    cu.align_y = "CENTER"
    cu.space_character = spacing
    cu.extrude = 0.006
    cu.resolution_u = 4
    o = bpy.data.objects.new("t_" + body, cu)
    o.location = loc
    o.rotation_euler = rot
    o.data.materials.append(material)
    return link(o, parent)


def key(o, path, frame, value):
    setattr(o, path, value)
    o.keyframe_insert(path, frame=frame)


def pop(o, at, scale=1.0, overshoot=1.08, dur=11):
    key(o, "scale", at - 1, (scale * 0.001,) * 3)
    key(o, "scale", at + round(dur * 0.55), (scale * overshoot,) * 3)
    key(o, "scale", at + dur, (scale,) * 3)


def tree(o):
    yield o
    for c in o.children:
        yield from tree(c)


def hide_before(root, at):
    for o in tree(root):
        o.hide_render = True
        o.keyframe_insert("hide_render", frame=0)
        o.hide_render = False
        o.keyframe_insert("hide_render", frame=at - 1)


def cyclorama(x0, x1, material, front=-70, back=16, radius=11, top=70):
    """Seamless studio backdrop: floor sweeping up into a wall."""
    prof = [(front, 0)]
    for i in range(0, 25):
        a = -math.pi / 2 + (math.pi / 2) * i / 24
        prof.append((back + radius * math.cos(a), radius + radius * math.sin(a)))
    prof.append((back + radius, top))
    verts, faces = [], []
    for y, z in prof:
        verts += [(x0, y, z), (x1, y, z)]
    for i in range(len(prof) - 1):
        faces.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    me = bpy.data.meshes.new("cyc")
    me.from_pydata(verts, [], faces)
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new("cyc", me)
    o.data.materials.append(material)
    return link(o)


# -------------------------------------------------------------------- houses


def sold_sign(parent, loc):
    sg = empty("sign", loc, parent)
    box("post", (0, 0, 1.25), (0.11, 0.11, 2.5), mat("wall"), sg, 0.02)
    box("arm", (0.62, 0, 2.36), (1.5, 0.09, 0.09), mat("wall"), sg, 0.02)
    cyl("foot", (0, 0, 0.04), 0.28, 0.08, mat("wall"), sg)
    for dx in (0.28, 1.08):
        box("link", (dx, 0, 2.22), (0.03, 0.03, 0.22), mat("roseDeep"), sg, 0)
    box("board", (0.68, 0, 1.84), (1.14, 0.07, 0.56), mat("wall"), sg, 0.03)
    box("rim", (0.68, -0.03, 1.84), (1.02, 0.02, 0.44), mat("peach"), sg, 0.02)
    text("SELT", (0.68, -0.05, 1.84), 0.27, mat("roseDeep"), "Jost-Medium", sg, spacing=1.35, rot=(R(90), 0, 0))
    return sg


def moving_boxes(parent, loc):
    g = empty("boxes", loc, parent)
    for (x, y, z, s, a) in [(0, 0, 0.36, 0.72, 8), (0.82, 0.1, 0.3, 0.6, -12), (0.3, 0.02, 1.0, 0.56, 22)]:
        b = box("carton", (x, y, z), (s, s, s), mat("kraft", 0.9), g, 0.02, rot=(0, 0, R(a)))
        box("tape", (0, 0, s / 2 + 0.002), (s * 1.0, s * 0.16, 0.012), mat("wall", 0.6), b, 0)
    return g


def house(x, y=0.0, w=4.2, h=2.9, d=3.6, roof=1.7, wall="wall", roofc="roof", door_x=0.9, wins=(-1.1,), lit=(), sign=False, boxes=False):
    root = empty(f"house_{x}", (x, y, 0))
    front = -d / 2
    box("walls", (0, 0, h / 2), (w, d, h), mat(wall), root, 0.05)
    box("plinth", (0, 0, 0.11), (w + 0.12, d + 0.12, 0.22), mat("chalk"), root, 0.03)
    # gable prism under the roof (ridge runs left-right)
    me = bpy.data.meshes.new("gable")
    a, b_ = w / 2 - 0.02, d / 2 - 0.02
    me.from_pydata([(-a, -b_, h), (-a, b_, h), (-a, 0, h + roof), (a, -b_, h), (a, b_, h), (a, 0, h + roof)], [],
                   [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)])
    g = link(bpy.data.objects.new("gable", me), root)
    g.data.materials.append(mat(wall))
    # two roof slabs with an overhang
    ov = 0.42
    run = d / 2 + ov
    ang = math.atan2(roof, d / 2)
    length = run / math.cos(ang)
    rise = run * math.tan(ang)
    for sgn in (-1, 1):
        box("roof", (0, sgn * run / 2, h + roof - rise / 2 + 0.09), (w + 0.7, length + 0.06, 0.16), mat(roofc, 0.9), root, 0.04, rot=(-sgn * ang, 0, 0))
    box("ridge", (0, 0, h + roof + 0.13), (w + 0.74, 0.2, 0.1), mat(roofc, 0.9), root, 0.04)
    box("chimney", (w * 0.26, d * 0.16, h + roof * 0.8), (0.52, 0.52, 1.1), mat(wall), root, 0.03)
    box("chimcap", (w * 0.26, d * 0.16, h + roof * 0.8 + 0.58), (0.66, 0.66, 0.1), mat("chalk"), root, 0.02)
    # door with a mail slot
    box("doorframe", (door_x, front - 0.02, 1.02), (1.0, 0.12, 2.04), mat("card"), root, 0.03)
    box("door", (door_x, front - 0.07, 0.97), (0.8, 0.08, 1.86), mat("rose", 0.7), root, 0.03)
    box("slot", (door_x, front - 0.12, 1.05), (0.4, 0.03, 0.09), mat("stageDeep", 0.4), root, 0.01)
    sphere((door_x + 0.28, front - 0.13, 0.95), 0.045, mat("hint", 0.3), root)
    cyl("step", (door_x, front - 0.75, 0.05), 0.62, 0.1, mat("wall"), root)
    cyl("stone", (door_x + 0.2, front - 1.85, 0.03), 0.4, 0.06, mat("wall"), root)
    # windows: frame, glass, mullions, sill
    for i, wx in enumerate(wins):
        box("frame", (wx, front - 0.02, 1.62), (1.02, 0.12, 1.22), mat("card"), root, 0.03)
        glass = mat("hint", 0.4, emit=0.35) if i in lit else mat("stage", 0.35)
        box("glass", (wx, front - 0.06, 1.62), (0.82, 0.06, 1.02), glass, root, 0.01)
        box("mullV", (wx, front - 0.09, 1.62), (0.05, 0.04, 1.02), mat("card"), root, 0)
        box("mullH", (wx, front - 0.09, 1.62), (0.82, 0.04, 0.05), mat("card"), root, 0)
        box("sill", (wx, front - 0.1, 0.98), (1.16, 0.2, 0.08), mat("card"), root, 0.02)
    sg = sold_sign(root, (w / 2 + 0.75, front - 1.5, 0)) if sign else None
    if boxes:
        moving_boxes(root, (-w / 2 + 0.2, front - 1.2, 0))
    return root, sg


# ------------------------------------------------------------------- booklet

P = 4.4


def flying_booklet(size=0.95):
    o = empty("fly")
    box("body", (0, 0, 0), (size, size, 0.05), mat("cover"), o, 0.01)
    picture("p00.jpg", (0, 0, 0.027), size, size, o)
    return o


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = 0, END
    sc.view_settings.view_transform = "Standard"

    world = bpy.data.worlds.new("w")
    sc.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (1.0, 0.985, 0.965, 1)
    bg.inputs[1].default_value = 0.62

    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 2.9
    sun.angle = R(22)
    sun.color = (1.0, 0.97, 0.93)
    so = link(bpy.data.objects.new("sun", sun))
    so.rotation_euler = (R(50), R(6), R(40))

    cyclorama(-90, 140, mat("floor", 0.95))

    # --- A: a neighbourhood fills up, one home per beat ----------------------
    A = [
        dict(x=-10.6, y=1.6, w=3.8, h=2.7, roofc="roof", door_x=-0.8, wins=(0.85,), sign=2.5),
        dict(x=-5.3, y=-0.2, w=4.4, h=3.0, roofc="rose", door_x=1.0, wins=(-1.0,), lit=(0,)),
        dict(x=0.0, y=1.9, w=4.0, h=3.3, roofc="roof", door_x=0.0, wins=(-1.3, 1.3), sign=4.5),
        dict(x=5.3, y=-0.1, w=4.2, h=2.8, roofc="rose", door_x=-0.9, wins=(0.95,), lit=(0,)),
        dict(x=10.6, y=1.5, w=3.8, h=3.1, roofc="roof", door_x=0.8, wins=(-0.9,), sign=6),
    ]
    for i, spec in enumerate(A):
        sb = spec.pop("sign", 0)
        root, sg = house(**spec, sign=bool(sb))
        pop(root, beat("street", i), dur=13, overshoot=1.06)
        if sg:
            pop(sg, beat("street", sb))

    # --- B: one new home and everything it needs -----------------------------
    BX = 34
    house(BX, 0, w=5.4, h=3.2, d=4.0, roof=2.0, roofc="rose", door_x=1.2, wins=(-1.5, -0.2), lit=(1,), sign=True, boxes=True)
    house(BX - 9.5, 3.5, w=3.8, h=2.7, roofc="roof", door_x=-0.8, wins=(0.9,))
    house(BX + 10.5, 3.2, w=3.8, h=2.9, roofc="roof", door_x=0.8, wins=(-0.9,))
    labels = ["MÁLNING", "GÓLFEFNI", "GLUGGAR", "RAFMAGN", "TRYGGINGAR", "NET", "ELDHÚS", "LÁSAR"]
    pos = [(-5.3, 4.9), (-6.6, 3.5), (-5.9, 2.0), (-3.4, 6.1), (3.6, 6.1), (5.6, 4.9), (6.8, 3.5), (6.1, 2.0)]
    for i, (lab, (dx, z)) in enumerate(zip(labels, pos)):
        home = (BX + dx, -3.6 - (i % 3) * 0.45, z)
        chip = empty("chip", home, rot=(R(80), 0, R(-dx * 1.6)))
        pill("pill", 3.0, 0.68, 0.12, mat("card", 0.7), chip)
        cyl("dot", (-1.12, 0, 0.07), 0.1, 0.04, mat("rose" if i % 2 else "stage"), chip)
        text(lab, (-0.86, 0, 0.068), 0.25, mat("ink"), "Jost-Medium", chip, "LEFT", 1.15)
        at = beat("tasks", 0.5 + i * 0.5)
        pop(chip, at)
        key(chip, "location", at - 1, (BX + dx * 0.35, -2.6, z * 0.6 + 1.2))
        key(chip, "location", at + 11, home)
        key(chip, "location", S["offers"] - 20, (home[0], home[1], home[2] + 0.3))

    # --- C: the booklet, with the real pages of Nýi kaflinn ------------------
    CX = 68
    for i, (dx, dy) in enumerate([(-10.5, 3.2), (-5.4, 4.8), (0.2, 3.6), (5.6, 4.9), (10.8, 3.3)]):
        house(CX + dx, dy, w=3.8 + (i % 2) * 0.5, h=2.7 + (i % 3) * 0.2, roofc="rose" if i % 2 else "roof", door_x=0.8 if i % 2 else -0.8, wins=(-0.9 if i % 2 else 0.9,), lit=(0,) if i == 2 else ())
    BY, BZ = -8.0, 4.25
    bk = empty("booklet", (CX - P / 2, BY, BZ), rot=(R(76), 0, 0))
    box("back", (P / 2, 0, -0.02), (P + 0.04, P + 0.04, 0.05), mat("cover"), bk, 0.012)
    box("block", (P / 2, 0, 0.022), (P - 0.06, P - 0.06, 0.05), mat("card"), bk, 0.01)
    box("page", (P / 2, 0, 0.046), (P - 0.08, P - 0.08, 0.008), mat("cover", 0.7), bk, 0)
    # the turning leaf: coupons page on the front, contents on the back
    leaf = empty("leaf", (0, 0, 0.1), bk)
    picture("p28.jpg", (P / 2, 0, -0.043), P - 0.08, P - 0.08, leaf)
    picture("p01.jpg", (P / 2, 0, -0.047), P - 0.08, P - 0.08, leaf, flip=True)
    # the cover
    cov = empty("cover", (0, 0, 0.1), bk)
    box("coverBody", (P / 2, 0, 0), (P + 0.04, P + 0.04, 0.05), mat("cover"), cov, 0.012)
    picture("p00.jpg", (P / 2, 0, 0.0262), P + 0.02, P + 0.02, cov)
    picture("p05.jpg", (P / 2, 0, -0.0262), P - 0.04, P - 0.04, cov, flip=True)

    key(bk, "location", S["offers"] - 12, (CX - P / 2, BY, -6))
    key(bk, "location", S["offers"] + 8, (CX - P / 2, BY, BZ))
    key(bk, "location", S["offers"] + 12, (CX - P / 2, BY, BZ))
    key(bk, "location", S["offers"] + 34, (CX, BY, BZ))
    key(bk, "location", S["system"] - 20, (CX, BY, BZ))
    key(bk, "location", S["system"] - 1, (CX, BY, -7))
    key(cov, "rotation_euler", S["offers"] + 12, (0, 0, 0))
    key(cov, "rotation_euler", S["offers"] + 34, (0, R(-179), 0))
    key(leaf, "rotation_euler", S["category"] - 12, (0, 0, 0))
    key(leaf, "rotation_euler", S["category"] + 6, (0, R(-177), 0))

    # coupons tear off the page, one per beat
    coup = [("c1.jpg", (0, 0), (-3.5, 0.95, 2.3), -7), ("c2.jpg", (1, 0), (3.5, 1.05, 2.4), 6),
            ("c3.jpg", (0, 1), (-3.3, -1.3, 2.9), 5), ("c4.jpg", (1, 1), (3.35, -1.2, 3.0), -6)]
    cw, ch = (P - 0.08) * 0.476, (P - 0.08) * 0.256
    for i, (fname, (cx_, cy_), to, rot) in enumerate(coup):
        src = (0.04 + (P - 0.08) * (0.049 + 0.476 * (cx_ + 0.5)), -(P - 0.08) * (-0.014 + 0.256 * (cy_ + 0.5)), 0.07)
        c = empty("coupon", src, bk)
        box("card", (0, 0, 0), (cw, ch, 0.03), mat("card"), c, 0.008)
        picture(fname, (0, 0, 0.017), cw, ch, c)
        at = beat("offers", 2 + i)
        hide_before(c, at)
        key(c, "location", at - 1, src); key(c, "rotation_euler", at - 1, (0, 0, 0)); key(c, "scale", at - 1, (1, 1, 1))
        key(c, "location", at + 14, to); key(c, "rotation_euler", at + 14, (R(-8), R(-rot * 0.8), R(rot))); key(c, "scale", at + 14, (1.12,) * 3)
        key(c, "location", S["category"] - 18, (to[0], to[1] + 0.12, to[2] + 0.1)); key(c, "scale", S["category"] - 18, (1.12,) * 3)
        key(c, "location", S["category"] - 4, (to[0] * 2.4, to[1] + 1.5, to[2] + 3)); key(c, "scale", S["category"] - 4, (0.9,) * 3)

    # the category page: one company per category, lit one per half beat
    cats = ["GÓLF & FLÍSAR", "GLUGGAR & GLER", "ELDHÚS & TÆKI", "RAFMAGN & NET", "ELDVARNIR", "MÚR & MÁLUN", "BAÐ & LAGNIR", "LÁSAR"]
    show = S["category"] - 3
    hide_before(text("FLOKKAR", (P / 2, 1.72, 0.052), 0.27, mat("cream", emit=0.25), "Jost-Light", bk, spacing=1.5), show)
    hide_before(box("rule", (P / 2, 1.44, 0.052), (0.5, 0.012, 0.006), mat("hint", emit=0.3), bk, 0), show)
    for i, lab in enumerate(cats):
        x = P / 2 - 0.98 + (i % 2) * 1.96
        y = 0.86 - (i // 2) * 0.76
        hide_before(box("tile", (x, y, 0.07), (1.8, 0.6, 0.05), mat("tile"), bk, 0.04), show)
        on = box("on", (x, y, 0.085), (1.8, 0.6, 0.08), mat("rose", 0.6), bk, 0.04)
        hide_before(text(lab, (x - 0.76, y, 0.132), 0.118, mat("cream", emit=0.3), "Jost-Medium", bk, "LEFT", 1.18), show)
        badge = empty("badge", (x + 0.66, y, 0.13), bk)
        cyl("disc", (0, 0, 0), 0.15, 0.03, mat("card"), badge)
        text("1", (0, -0.005, 0.02), 0.2, mat("roseDeep"), "InstrumentSerif", badge)
        at = beat("category", 1 + i * 0.5)
        hide_before(on, at)
        key(on, "scale", at - 1, (0.02, 1, 1)); key(on, "location", at - 1, (x - 0.88, y, 0.085))
        key(on, "scale", at + 6, (1, 1, 1.7)); key(on, "location", at + 6, (x, y, 0.085)); key(on, "scale", at + 12, (1, 1, 1))
        hide_before(badge, at + 3)
        pop(badge, at + 4)

    # --- D: the system finds new homeowners; the booklets go out -------------
    DX = 104
    row = [(2.5, False), (2.9, True), (2.4, False), (3.1, True), (2.6, False), (2.8, True), (2.4, False)]
    for i, (h, fresh) in enumerate(row):
        x = DX - 9.6 + i * 3.2
        y = 0.0 if i % 2 else 1.3
        root, sg = house(x, y, w=2.7, h=h, d=3.0, roof=1.35, roofc="rose" if fresh else "roof", wall="wall" if fresh else "peach",
                         door_x=0.55, wins=(-0.6,), lit=(0,) if fresh else (), sign=False)
        if not fresh:
            continue
        n = i // 2
        at = beat("system", 1 + n)
        top = h + 1.35 + 1.5
        pin = empty("pin", (x, y - 0.3, top))
        sphere((0, 0, 0), 0.34, mat("rose", 0.45), pin)
        bpy.ops.mesh.primitive_cone_add(radius1=0.24, depth=0.7, vertices=40, location=(0, 0, -0.52), rotation=(math.pi, 0, 0))
        co = bpy.context.object; bpy.ops.object.shade_smooth(); co.data.materials.append(mat("rose", 0.45)); co.parent = pin
        sphere((0, -0.3, 0.02), 0.12, mat("card", 0.4), pin)
        text("NÝTT HEIMILI", (0, 0, 0.78), 0.27, mat("roseDeep"), "Jost-Medium", pin, spacing=1.35, rot=(R(80), 0, 0))
        pop(pin, at)
        key(pin, "location", at - 1, (x, y - 0.3, top + 2.2)); key(pin, "location", at + 9, (x, y - 0.3, top))
        ring = link(bpy.data.objects.new("ring", None))
        bpy.ops.mesh.primitive_torus_add(major_radius=1.9, minor_radius=0.035, major_segments=64, location=(x, y - 0.4, 0.06))
        tor = bpy.context.object; bpy.ops.object.shade_smooth(); tor.data.materials.append(mat("rose", 0.5, emit=0.6))
        hide_before(tor, at)
        key(tor, "scale", at - 1, (0.05, 0.05, 1)); key(tor, "scale", at + 14, (1, 1, 1))
        bpy.data.objects.remove(ring)

        st = beat("send", 0.5 + n)
        fl = flying_booklet()
        hide_before(fl, st)
        p0 = Vector((DX - 15.5, -7.0, 0.5)); p1 = Vector((x + 0.55, y - 3.0 / 2 - 0.42, 0.62))
        for k in range(0, 10):
            t = k / 9
            e = t * t * (3 - 2 * t)
            key(fl, "location", st + k * 3, p0.lerp(p1, e) + Vector((0, 0, math.sin(e * math.pi) * 4.6)))
            key(fl, "rotation_euler", st + k * 3, (R(25 + 410 * e), R(28 * (1 - e)), R(-28 + 28 * e)))
        key(fl, "rotation_euler", st + 31, (R(76), 0, 0)); key(fl, "location", st + 31, p1)

    for i in range(6):
        b = flying_booklet(1.7)
        b.location = (DX - 15.5, -7.0, 0.04 + i * 0.062)
        b.rotation_euler = (0, 0, R(i * 5 - 14))
    for n in range(2):
        st = beat("send", 3.5 + n)
        fl = flying_booklet()
        hide_before(fl, st)
        for k in range(0, 10):
            t = k / 9
            key(fl, "location", st + k * 3, (DX - 15.5 + t * (38 + n * 4), -7.0 + t * 3, 0.5 + math.sin(t * 2.2) * (8 + n * 1.5)))
            key(fl, "rotation_euler", st + k * 3, (R(30 + 320 * t), R(20), R(-25)))

    beam = box("beam", (0, -3.4, 4.5), (0.07, 0.03, 9), mat("rose", emit=3.0), None, 0)
    glow = box("glow", (0, -3.39, 4.5), (2.0, 0.02, 9), mat("rose", emit=0.5, alpha=0.14), None, 0)
    for o, off in ((beam, 0), (glow, -1.05)):
        hide_before(o, S["system"] + 4)
        key(o, "location", S["system"] + 4, (DX - 14 + off, o.location.y, 4.5))
        key(o, "location", beat("system", 4), (DX + 14 + off, o.location.y, 4.5))
        key(o, "scale", beat("system", 4) - 6, (1, 1, 1)); key(o, "scale", beat("system", 4), (0.001, 1, 1))

    # --- intro: the booklet on a dark stage -----------------------------------
    IX = -200
    cyclorama(IX - 60, IX + 60, mat("stage", 0.9))
    ib = empty("introBook", (IX + 3.1, -4, 4.4))
    box("ibBlock", (0, 0, -0.045), (P - 0.06, P - 0.06, 0.07), mat("card"), ib, 0.01)
    box("ibBack", (0, 0, -0.09), (P + 0.04, P + 0.04, 0.03), mat("cover"), ib, 0.012)
    box("ibCover", (0, 0, 0.0), (P + 0.04, P + 0.04, 0.03), mat("cover"), ib, 0.012)
    picture("p00.jpg", (0, 0, 0.0162), P + 0.02, P + 0.02, ib)
    key(ib, "location", 0, (IX + 3.1, -4, 2.2)); key(ib, "location", 34, (IX + 3.1, -4, 4.4)); key(ib, "location", S["street"], (IX + 3.1, -4, 4.75))
    key(ib, "rotation_euler", 0, (R(52), R(-34), R(-16)))
    key(ib, "rotation_euler", 38, (R(72), R(-14), R(-8)))
    key(ib, "rotation_euler", S["street"], (R(77), R(12), R(-3)))
    for i in range(8):
        a = i / 8 * math.tau + 0.35
        loc = Vector((IX + 3.1 + math.cos(a) * (3.7 + (i % 2) * 0.5), -4.8 + (i % 3) * 0.9, 4.5 + math.sin(a) * 3.1))
        if i % 3 == 0:
            bpy.ops.mesh.primitive_torus_add(major_radius=0.3, minor_radius=0.035, major_segments=48, location=loc, rotation=(R(60 + i * 20), R(30), 0))
            s = bpy.context.object; bpy.ops.object.shade_smooth(); s.data.materials.append(mat("rose", 0.3))
        else:
            s = sphere(loc, 0.13 + (i % 3) * 0.08, mat("hint" if i % 2 else "wall", 0.5))
        pop(s, B(4 + i * 0.5))
        key(s, "location", B(4 + i * 0.5), loc); key(s, "location", S["street"], loc + Vector((0, 0, 0.55 if i % 2 else -0.45)))
    spot = bpy.data.lights.new("spot", "AREA"); spot.energy = 900; spot.size = 7; spot.color = (1.0, 0.92, 0.82)
    sp = link(bpy.data.objects.new("spot", spot)); sp.location = (IX - 2, -11, 11)
    tc = sp.constraints.new("TRACK_TO"); tc.target = ib; tc.track_axis = "TRACK_NEGATIVE_Z"; tc.up_axis = "UP_Y"

    # --- camera ----------------------------------------------------------------
    cam_d = bpy.data.cameras.new("cam"); cam_d.lens = 38
    cam = link(bpy.data.objects.new("cam", cam_d)); sc.camera = cam
    tgt = empty("target"); foc = empty("focus")
    con = cam.constraints.new("TRACK_TO"); con.target = tgt; con.track_axis = "TRACK_NEGATIVE_Z"; con.up_axis = "UP_Y"
    cam_d.dof.use_dof = True; cam_d.dof.focus_object = foc; cam_d.dof.aperture_fstop = 0.9; cam_d.dof.aperture_blades = 7

    def shot(frame, cx, dist, height, look_z, side=0.0, focus_y=-1.8, look_y=0.0):
        key(cam, "location", frame, (cx + side, -dist, height)); key(tgt, "location", frame, (cx, look_y, look_z)); key(foc, "location", frame, (cx, focus_y, 2.5))

    shot(0, IX, 18, 4.8, 4.5, focus_y=-4); shot(S["street"] - 1, IX, 16, 4.8, 4.5, side=0.8, focus_y=-4)
    shot(S["street"], 0, 31, 7.0, 3.5, side=-3.0, focus_y=0); shot(S["tasks"] - 20, 0.6, 28.5, 6.4, 3.4, side=1.0, focus_y=0)
    shot(S["tasks"] + 5, BX, 24, 6.0, 3.8, side=2.2, focus_y=-2.6); shot(S["offers"] - 20, BX, 22.5, 5.8, 3.8, side=-1.2, focus_y=-2.6)
    shot(S["offers"] + 5, CX, 22.6, 6.2, 5.15, side=-1.4, focus_y=BY, look_y=BY); shot(S["category"] - 6, CX, 22.0, 6.2, 5.15, side=0.6, focus_y=BY, look_y=BY)
    shot(S["category"] + 26, CX, 20.6, 6.0, 5.05, side=1.2, focus_y=BY, look_y=BY); shot(S["system"] - 20, CX, 20.3, 6.0, 5.05, side=1.6, focus_y=BY, look_y=BY)
    shot(S["system"] + 5, DX, 28, 7.8, 3.6, side=-3.0, focus_y=-0.5); shot(S["send"] - 4, DX, 26.5, 7.2, 3.5, side=1.6, focus_y=-0.5)
    shot(S["send"] + 20, DX - 1.6, 27, 6.4, 3.4, side=-1.2, focus_y=-1.5); shot(END, DX - 0.6, 25.5, 6.2, 3.4, side=1.2, focus_y=-1.5)
    for ob in (cam, tgt, foc):
        act = ob.animation_data.action
        for fc in act.layers[0].strips[0].channelbag(ob.animation_data.action_slot).fcurves:
            for kp in fc.keyframe_points:
                if int(kp.co.x) == S["street"] - 1:
                    kp.interpolation = "CONSTANT"

    # --- render ----------------------------------------------------------------
    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.device = "CPU"
    cy.samples = int(os.environ.get("SAMPLES", 32))
    cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03
    cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"
    cy.max_bounces = 5; cy.diffuse_bounces = 3; cy.glossy_bounces = 2; cy.transparent_max_bounces = 6
    cy.caustics_reflective = False; cy.caustics_refractive = False
    sc.render.use_persistent_data = True
    sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
    sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 95
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "out", "scene.blend"))
    print("built", S, "END", END)


def load():
    bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, "out", "scene.blend"))
    sc = bpy.context.scene
    sc.render.resolution_percentage = int(os.environ.get("RES", 100))
    sc.cycles.samples = int(os.environ.get("SAMPLES", sc.cycles.samples))
    sc.cycles.adaptive_threshold = float(os.environ.get("THRESH", sc.cycles.adaptive_threshold))
    sc.cycles.diffuse_bounces = int(os.environ.get("DIFFUSE", sc.cycles.diffuse_bounces))
    return sc


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "build":
        build()
    elif cmd == "still":
        sc = load()
        for f in map(int, sys.argv[2:]):
            sc.frame_set(f)
            sc.render.filepath = os.path.join(HERE, "out", f"still_{f:04d}.jpg")
            bpy.ops.render.render(write_still=True)
    elif cmd == "render":
        sc = load()
        a, b = int(sys.argv[2]), int(sys.argv[3])
        step = int(sys.argv[4]) if len(sys.argv) > 4 else 1
        os.makedirs(os.path.join(HERE, "frames"), exist_ok=True)
        for f in range(a, b + 1, step):
            out = os.path.join(HERE, "frames", f"f_{f:04d}.jpg")
            if os.path.exists(out):
                continue
            sc.frame_set(f)
            sc.render.filepath = out
            bpy.ops.render.render(write_still=True)
