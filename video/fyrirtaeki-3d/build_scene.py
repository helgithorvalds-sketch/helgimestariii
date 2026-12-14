"""Builds the 3D plates for the SVIF company film in Blender (bpy) and renders them.

  python3 build_scene.py build                 -> out/scene.blend
  python3 build_scene.py render START END      -> frames/f_####.jpg (skips existing)
  python3 build_scene.py still FRAME [FRAME..] -> out/still_####.jpg (half size)

Timing comes from the same librosa beat grid as the 2D film (../fyrirtaeki-2d/src/beats.json).
Captions, counters and the end card are composited afterwards in Remotion.
"""
import json
import math
import os
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 24

beats = json.load(open(os.path.join(HERE, "..", "fyrirtaeki-2d", "src", "beats.json")))
_b = beats["beats"]
PERIOD = (_b[-1] - _b[0]) / (len(_b) - 1)
_first = _b[beats["downbeatPhase"]]
ORIGIN = _first - math.floor(_first / (PERIOD * 4)) * PERIOD * 4


def B(k):
    """Frame of beat k."""
    return round((ORIGIN + k * PERIOD) * FPS)


def BAR(n):
    return B(n * 4)


S = dict(intro=0, street=BAR(3), tasks=BAR(5), offers=BAR(7), category=BAR(9), system=BAR(11), send=BAR(13), outro=BAR(15))
END = S["outro"] + 6

# ------------------------------------------------------------------ materials


def lin(h):
    h = h.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i : i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1)


PAL = dict(
    cream="#f6f5ec", peach="#efe7da", chalk="#e1daca", sand="#c1b6a4", rose="#b29079", roseDeep="#9a7a64",
    stage="#4a4438", stageDeep="#2e2a24", ink="#2a2420", card="#fbf9f4", hint="#e2c4ae", cover="#3d372e",
)
MATS = {}


def mat(name, rough=0.85, emit=0.0, alpha=1.0):
    key = (name, emit, alpha)
    if key in MATS:
        return MATS[key]
    m = bpy.data.materials.new(f"{name}_{emit}_{alpha}")
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = lin(PAL[name])
    bsdf.inputs["Roughness"].default_value = rough
    if emit:
        bsdf.inputs["Emission Color"].default_value = lin(PAL[name])
        bsdf.inputs["Emission Strength"].default_value = emit
    if alpha < 1:
        bsdf.inputs["Alpha"].default_value = alpha
    MATS[key] = m
    return m


# ------------------------------------------------------------------- helpers

FONTS = {}


def font(name):
    if name not in FONTS:
        FONTS[name] = bpy.data.fonts.load(os.path.join(HERE, "fonts", name + ".ttf"))
    return FONTS[name]


def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.parent = parent
    return o


def box(name, loc, size, material, parent=None, bevel=0.03):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.location = loc
    o.data.materials.append(material)
    if bevel:
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width = min(bevel, min(size) * 0.45)
        mod.segments = 2
    o.parent = parent
    return o


def text(body, loc, size, material, fnt="Jost-Light", parent=None, align="CENTER", spacing=1.0, rot=(0, 0, 0)):
    cu = bpy.data.curves.new(body, "FONT")
    cu.body = body
    cu.font = font(fnt)
    cu.size = size
    cu.align_x = align
    cu.align_y = "CENTER"
    cu.space_character = spacing
    cu.extrude = 0.004
    o = bpy.data.objects.new("t_" + body, cu)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = rot
    o.data.materials.append(material)
    o.parent = parent
    return o


def key(o, path, frame, value, index=-1):
    setattr(o, path, value) if index < 0 else getattr(o, path).__setitem__(index, value)
    o.keyframe_insert(path, frame=frame, index=index)


def pop(o, at, scale=(1, 1, 1), overshoot=1.08, dur=11, axis=None):
    """Spring-like scale-in landing on frame `at` + a little settle."""
    s = Vector(scale)
    small = Vector((s.x, s.y, 0.001)) if axis == "z" else s * 0.001
    big = Vector((s.x, s.y, s.z * overshoot)) if axis == "z" else s * overshoot
    key(o, "scale", at - 1, small)
    key(o, "scale", at + round(dur * 0.55), big)
    key(o, "scale", at + dur, s)


def tree(o):
    yield o
    for c in o.children:
        yield from tree(c)


def hide_before(root, at):
    """Keep an object and its children out of the render before `at`."""
    for o in tree(root):
        o.hide_render = True
        o.keyframe_insert("hide_render", frame=0)
        o.hide_render = False
        o.keyframe_insert("hide_render", frame=at - 1)


def hide_after(root, at):
    for o in tree(root):
        o.hide_render = False
        o.keyframe_insert("hide_render", frame=at - 1)
        o.hide_render = True
        o.keyframe_insert("hide_render", frame=at)
        o.hide_render = False


def arch(loc, w, h, material, parent, thick=0.03):
    """Round-topped window: a box with a disc on top, lying in the local XY plane."""
    x, y, z = loc
    box("archBody", (x, y - w / 4, z), (w, h - w / 2, thick), material, parent, 0)
    bpy.ops.mesh.primitive_cylinder_add(radius=w / 2, depth=thick, vertices=48, location=(x, y - w / 4 + (h - w / 2) / 2, z + 0.004))
    o = bpy.context.object
    o.data.materials.append(material)
    o.parent = parent


# ----------------------------------------------------------------- buildings

DEPTH = 3.0


def building(x, w, h, floors, cols, awning="rose", body="card", sign=False, y=0.0):
    root = empty(f"bld_{x}", (x, y, 0))
    box("body", (0, 0, h / 2), (w, DEPTH, h), mat(body), root, 0.05)
    box("cornice", (0, 0, h + 0.08), (w + 0.25, DEPTH + 0.25, 0.16), mat("sand"), root, 0.03)
    shop = 1.5
    front = -DEPTH / 2
    fh = (h - shop - 0.3) / floors
    cw = (w - 0.4) / cols
    for r in range(floors):
        for c in range(cols):
            lit = (math.sin((x + 1) * 12.9 + r * 7.1 + c * 3.3) * 43758.5) % 1 > 0.72
            box("win", (-w / 2 + 0.2 + (c + 0.5) * cw, front - 0.01, shop + 0.3 + (r + 0.5) * fh), (cw * 0.62, 0.08, fh * 0.6),
                mat("hint", emit=0.15) if lit else mat("stage", 0.4), root, 0.02)
    box("shopwin", (-w * 0.16, front - 0.01, 0.62), (w * 0.52, 0.08, 0.9), mat("stage", 0.4), root, 0.02)
    box("door", (w * 0.33, front - 0.01, 0.58), (w * 0.2, 0.1, 1.16), mat("roseDeep"), root, 0.02)
    aw = box("awning", (0, front - 0.42, shop - 0.05), (w + 0.1, 0.95, 0.07), mat(awning), root, 0.02)
    aw.rotation_euler = (math.radians(-22), 0, 0)
    sg = None
    if sign:
        sg = empty("sign", (w / 2 + 0.55, front - 0.3, 0), root)
        box("post", (0, 0, 1.0), (0.07, 0.07, 2.0), mat("sand"), sg, 0.01)
        box("arm", (0.45, 0, 1.92), (0.95, 0.06, 0.06), mat("sand"), sg, 0.01)
        box("board", (0.52, 0, 1.5), (0.86, 0.06, 0.5), mat("card"), sg, 0.02)
        text("NÝTT", (0.52, -0.045, 1.5), 0.2, mat("roseDeep"), "Jost-Medium", sg, spacing=1.25, rot=(math.radians(90), 0, 0))
    return root, sg


# --------------------------------------------------------------------- scene


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = 0, END

    # world: soft warm fill, colours stay true to the brand palette
    world = bpy.data.worlds.new("w")
    sc.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes["Background"]
    bg.inputs[0].default_value = lin(PAL["cream"])
    bg.inputs[1].default_value = 0.8
    # the camera sees the exact page colour; lighting uses the softer fill above
    seen = nt.nodes.new("ShaderNodeBackground"); seen.inputs[0].default_value = lin(PAL["cream"]); seen.inputs[1].default_value = 1.0
    lp = nt.nodes.new("ShaderNodeLightPath"); mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0]); nt.links.new(bg.outputs[0], mix.inputs[1]); nt.links.new(seen.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], nt.nodes["World Output"].inputs[0])
    sc.view_settings.view_transform = "Standard"

    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 2.7
    sun.angle = math.radians(14)
    sun.color = (1.0, 0.97, 0.93)
    so = bpy.data.objects.new("sun", sun)
    sc.collection.objects.link(so)
    so.rotation_euler = (math.radians(52), math.radians(8), math.radians(38))

    # ground + far skyline
    bpy.ops.mesh.primitive_plane_add(size=1, location=(40, 20, 0))
    g = bpy.context.object
    g.scale = (400, 200, 1)
    g.data.materials.append(mat("chalk", 0.95))
    for i in range(70):
        r = lambda n: (math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1
        box("sky", (-25 + i * 2.6 + r(1), 9 + r(4) * 5, (2 + r(3) * 4) / 2), (1.6 + r(2) * 1.4, 2.5, 2 + r(3) * 4), mat("chalk", 0.95), None, 0)

    # --- A: street fills up, one building per beat (bar 3)
    A = [(-6.6, 3.0, 4.3, 2, 3, "rose", True, 2.5), (-3.2, 2.6, 5.7, 3, 3, "sand", False, 0),
         (0.5, 3.9, 4.8, 2, 4, "rose", True, 4.5), (4.4, 2.7, 6.3, 4, 3, "sand", False, 0), (7.6, 3.0, 4.5, 2, 3, "rose", True, 6)]
    for i, (x, w, h, fl, co, aw, sg, sb) in enumerate(A):
        root, sign = building(x, w, h, fl, co, aw, sign=sg)
        pop(root, S["street"] + B(i) - B(0), axis="z", overshoot=1.07, dur=12)
        if sign:
            pop(sign, S["street"] + B(sb) - B(0))

    # --- B: one new business and its to-do list (bar 5)
    BX = 30
    building(BX, 4.4, 5.2, 2, 4, "rose", sign=True)
    labels = ["BÓKHALD", "TRYGGINGAR", "VEFSÍÐA", "BANKI", "TÖLVUR", "HÖNNUN", "LÖGFRÆÐI", "PRENTUN"]
    pos = [(-5.4, 4.6), (-6.3, 3.3), (-5.8, 2.0), (-3.6, 5.8), (3.6, 5.8), (5.6, 4.6), (6.4, 3.3), (5.8, 2.0)]
    for i, (lab, (dx, z)) in enumerate(zip(labels, pos)):
        chip = empty("chip", (BX + dx, -2.6 - (i % 3) * 0.5, z))
        chip.rotation_euler = (math.radians(78), 0, math.radians(-dx * 1.5))
        box("pill", (0, 0, 0), (2.5, 0.62, 0.1), mat("card"), chip, 0.3)
        box("dot", (-0.95, 0, 0.06), (0.16, 0.16, 0.06), mat("rose" if i % 2 else "stage"), chip, 0.08)
        text(lab, (0.12, 0, 0.065), 0.24, mat("ink"), "Jost-Medium", chip, spacing=1.15)
        at = S["tasks"] + B(0.5 + i * 0.5) - B(0)
        pop(chip, at)
        key(chip, "location", at - 1, (BX + dx * 0.4, -2.2, z * 0.6 + 1))
        key(chip, "location", at + 10, (BX + dx, -2.6 - (i % 3) * 0.5, z))
        key(chip, "location", S["offers"] - 22, (BX + dx, -2.6 - (i % 3) * 0.5, z + 0.25))

    # --- C: the booklet (bars 7-10)
    CX = 60
    for i, x in enumerate([-9.5, -6.2, -2.4, 1.8, 5.6, 9.4]):
        building(CX + x, 2.6 + (i % 2) * 0.7, 3.4 + (i * 0.97) % 1.7, 2, 3, "sand" if i % 2 else "rose", y=2.0)
    P = 4.0
    bk = empty("booklet", (CX - P / 2, -7.5, 4.7))
    bk.rotation_euler = (math.radians(74), 0, 0)
    box("back", (P / 2, 0, -0.07), (P, P, 0.06), mat("cover"), bk, 0.015)
    box("pages", (P / 2, 0, 0), (P - 0.08, P - 0.08, 0.1), mat("card"), bk, 0.015)
    hinge = empty("hinge", (0, 0, 0.09), bk)
    box("coverOut", (P / 2, 0, 0.02), (P, P, 0.03), mat("cover"), hinge, 0.012)
    box("coverIn", (P / 2, 0, -0.012), (P - 0.06, P - 0.06, 0.03), mat("card"), hinge, 0.012)
    text("NÝR REKSTUR", (P / 2, 1.05, 0.04), 0.36, mat("cream", emit=0.4), "Jost-Light", hinge, spacing=1.35)
    text("SÉRKJÖR FYRIR NÝ FYRIRTÆKI", (P / 2, 0.6, 0.04), 0.105, mat("hint", emit=0.3), "Jost-Medium", hinge, spacing=1.6)
    arch((P / 2, -0.5, 0.045), 1.1, 1.7, mat("hint"), hinge)
    box("desk", (P / 2, -1.25, 0.07), (2.3, 0.12, 0.05), mat("rose"), hinge, 0.02)
    # inside of the cover = left page: a mock advert
    inner = empty("inner", (0, 0, -0.03), hinge)
    inner.rotation_euler = (0, math.pi, 0)
    box("adimg", (-P / 2, 0.75, 0.01), (P - 0.8, 1.9, 0.02), mat("stage"), inner, 0.03)
    arch((-P / 2, 0.6, 0.025), 0.9, 1.4, mat("hint"), inner, 0.02)
    box("l1", (-P / 2 - 0.55, -0.6, 0.01), (2.1, 0.12, 0.02), mat("ink"), inner, 0.03)
    box("l2", (-P / 2 - 0.1, -0.95, 0.01), (3.0, 0.07, 0.02), mat("sand"), inner, 0.02)
    box("l3", (-P / 2 - 0.3, -1.2, 0.01), (2.6, 0.07, 0.02), mat("sand"), inner, 0.02)
    box("cta", (-P / 2 - 1.0, -1.6, 0.012), (1.2, 0.34, 0.03), mat("rose"), inner, 0.16)

    # rise, open, settle
    key(bk, "location", S["offers"] - 12, (CX - P / 2, -7.5, -5))
    key(bk, "location", S["offers"] + 8, (CX - P / 2, -7.5, 4.7))
    key(bk, "location", S["offers"] + 14, (CX - P / 2, -7.5, 4.7))
    key(bk, "location", S["offers"] + 36, (CX, -7.5, 4.7))
    key(bk, "location", S["system"] - 20, (CX, -7.5, 4.7))
    key(bk, "location", S["system"] - 2, (CX, -7.5, -6))
    key(hinge, "rotation_euler", S["offers"] + 14, (0, 0, 0))
    key(hinge, "rotation_euler", S["offers"] + 36, (0, math.radians(-178), 0))

    # right page, offers
    offers = empty("offers", (0, 0, 0.055), bk)
    text("SÉRKJÖR", (0.45, 1.55, 0), 0.13, mat("rose"), "Jost-Medium", offers, "LEFT", 1.5)
    text("fyrir nýjan rekstur", (0.45, 1.18, 0), 0.34, mat("ink"), "InstrumentSerif-Italic", offers, "LEFT")
    for i in range(3):
        box("slot", (P / 2, 0.45 - i * 0.82, 0), (3.1, 0.66, 0.012), mat("peach"), offers, 0.05)
    key(offers, "scale", S["category"] - 8, (1, 1, 1))
    key(offers, "scale", S["category"] - 2, (1, 1, 0.001))
    hide_after(offers, S["category"] - 2)

    coup = [("20%", "BÓKHALD", (-3.1, 2.6, 2.2), -9), ("15%", "TRYGGINGAR", (4.9, 2.6, 2.0), 8), ("25%", "VEFSÍÐA", (5.2, 0.3, 2.6), -5)]
    for i, (pct, lab, to, rot) in enumerate(coup):
        c = empty("coupon", (P / 2, 0.45 - i * 0.82, 0.08), bk)
        box("card", (0, 0, 0), (3.0, 1.45, 0.035), mat("card"), c, 0.06)
        box("rule", (1.0, -0.42, 0.02), (0.6, 0.03, 0.01), mat("rose"), c, 0)
        text(pct, (-0.62, -0.02, 0.025), 0.86, mat("roseDeep"), "InstrumentSerif", c)
        text("AFSLÁTTUR", (1.3, 0.3, 0.025), 0.105, mat("stage"), "Jost-Medium", c, "RIGHT", 1.5)
        text(lab, (1.3, -0.05, 0.025), 0.155, mat("ink"), "Jost-Medium", c, "RIGHT", 1.2)
        at = S["offers"] + B(2 + i) - B(0)
        hide_before(c, at)
        key(c, "scale", at - 1, (0.3, 0.3, 0.3)); key(c, "location", at - 1, (P / 2, 0.45 - i * 0.82, 0.08)); key(c, "rotation_euler", at - 1, (0, 0, 0))
        key(c, "scale", at + 12, (1, 1, 1)); key(c, "location", at + 12, to); key(c, "rotation_euler", at + 12, (math.radians(-6), math.radians(-rot * 0.6), math.radians(rot)))
        key(c, "location", S["category"] - 16, (to[0], to[1] + 0.15, to[2])); key(c, "scale", S["category"] - 16, (1, 1, 1))
        key(c, "location", S["category"] - 2, (to[0] * 1.6 - 1.2, to[1] + 6, to[2] + 2)); key(c, "scale", S["category"] - 2, (0.4, 0.4, 0.4))

    # right page, categories: one tile lights up per half beat
    cats = empty("cats", (0, 0, 0.055), bk)
    key(cats, "scale", S["category"] - 3, (1, 1, 0.001)); key(cats, "scale", S["category"] + 5, (1, 1, 1))
    hide_before(text("FLOKKAR", (P / 2, 1.5, 0), 0.25, mat("ink"), "Jost-Light", cats, spacing=1.5), S["category"] - 2)
    for i, lab in enumerate(labels):
        x = 1.12 + (i % 2) * 1.76
        y = 0.72 - (i // 2) * 0.72
        hide_before(box("tile", (x, y, 0.02), (1.62, 0.58, 0.04), mat("peach"), cats, 0.05), S["category"] - 2)
        hide_before(text(lab, (x - 0.66, y, 0.105), 0.125, mat("ink"), "Jost-Medium", cats, "LEFT", 1.2), S["category"] - 2)
        on = box("on", (x, y, 0.05), (1.62, 0.58, 0.07), mat("rose"), cats, 0.05)
        badge = box("badge", (x + 0.58, y, 0.1), (0.24, 0.24, 0.04), mat("card"), cats, 0.12)
        at = S["category"] + B(0.5 + i * 0.5) - B(0)
        hide_before(on, at); hide_before(badge, at)
        key(on, "scale", at - 1, (0.02, 1, 1)); key(on, "scale", at + 7, (1, 1, 1.5)); key(on, "scale", at + 12, (1, 1, 1))
        on.location.x = x
        key(on, "location", at - 1, (x - 0.8, y, 0.05)); key(on, "location", at + 7, (x, y, 0.05))
        pop(badge, at + 4)

    # --- D: the registry scan and the delivery (bars 11-14)
    DX = 90
    row = [(2.9, False), (3.4, True), (2.6, False), (3.6, True), (3.0, False), (3.3, True), (2.7, False)]
    for i, (h, fresh) in enumerate(row):
        x = DX - 7.5 + i * 2.5
        building(x, 2.0, h, 2 if h > 3.2 else 1, 2, "rose" if fresh else "sand", "card" if fresh else "peach")
        if not fresh:
            continue
        n = i // 2
        at = S["system"] + B(1 + n) - B(0)
        pin = empty("pin", (x, -1.2, h + 1.35))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.3, segments=24, ring_count=12)
        sp = bpy.context.object; sp.data.materials.append(mat("rose", 0.5)); sp.parent = pin
        bpy.ops.object.shade_smooth()
        bpy.ops.mesh.primitive_cone_add(radius1=0.2, depth=0.6, location=(0, 0, -0.48), rotation=(math.pi, 0, 0))
        co = bpy.context.object; co.data.materials.append(mat("rose", 0.5)); co.parent = pin
        text("NÝSKRÁÐ", (0, 0, 0.62), 0.17, mat("roseDeep"), "Jost-Medium", pin, spacing=1.4, rot=(math.radians(82), 0, 0))
        pop(pin, at)
        key(pin, "location", at - 1, (x, -1.2, h + 3.2)); key(pin, "location", at + 9, (x, -1.2, h + 1.35))

        # a booklet lands on this doorstep, one per beat
        st = S["send"] + B(0.5 + n) - B(0)
        fl = box("fly", (0, 0, 0), (0.85, 0.85, 0.06), mat("cover"), None, 0.01)
        hide_before(fl, st)
        p0 = Vector((DX - 13.5, -6.5, 0.4)); p1 = Vector((x + 0.65, -2.1, 0.75))
        for k in range(0, 9):
            t = k / 8
            e = t * t * (3 - 2 * t)
            p = p0.lerp(p1, e) + Vector((0, 0, math.sin(e * math.pi) * 4.2))
            key(fl, "location", st + k * 3, p)
            key(fl, "rotation_euler", st + k * 3, (math.radians(20 + 340 * e), math.radians(30 * (1 - e)), math.radians(-25 + 25 * e)))
        key(fl, "rotation_euler", st + 28, (math.radians(74), 0, 0)); key(fl, "location", st + 28, p1)

    # the stack the booklets leave from
    for i in range(5):
        box("stack", (DX - 13.5, -6.5, 0.05 + i * 0.075), (1.5, 1.5, 0.06), mat("cover"), None, 0.01).rotation_euler = (0, 0, math.radians(i * 4 - 8))
    # two more fly off-screen: "um allt land"
    for n in range(2):
        st = S["send"] + B(3.5 + n) - B(0)
        fl = box("fly", (0, 0, 0), (0.85, 0.85, 0.06), mat("cover"), None, 0.01)
        hide_before(fl, st)
        for k in range(0, 9):
            t = k / 8
            key(fl, "location", st + k * 3, (DX - 13.5 + t * (34 + n * 4), -6.5 + t * 2, 0.4 + math.sin(t * 2.2) * (7 + n * 1.5)))
            key(fl, "rotation_euler", st + k * 3, (math.radians(30 + 300 * t), math.radians(20), math.radians(-25)))

    beam = box("beam", (0, -1.75, 4), (0.07, 0.03, 8), mat("rose", emit=2.5), None, 0)
    glow = box("glow", (0, -1.74, 4), (1.6, 0.02, 8), mat("rose", emit=0.6, alpha=0.16), None, 0)
    for o, off in ((beam, 0), (glow, -0.85)):
        hide_before(o, S["system"] + 4)
        key(o, "location", S["system"] + 4, (DX - 11 + off, o.location.y, 4))
        key(o, "location", S["system"] + B(4) - B(0), (DX + 11 + off, o.location.y, 4))
        key(o, "scale", S["system"] + B(4) - B(0) - 6, (1, 1, 1)); key(o, "scale", S["system"] + B(4) - B(0), (0.001, 1, 1))

    # --- intro stage (bars 0-2): a dark set far from the street
    IX = -60
    bpy.ops.mesh.primitive_plane_add(size=1, location=(IX, 0, 0.02)); fl = bpy.context.object; fl.scale = (46, 60, 1); fl.data.materials.append(mat("stage", 0.9))
    bpy.ops.mesh.primitive_plane_add(size=1, location=(IX, 9, 14), rotation=(math.radians(90), 0, 0)); wl = bpy.context.object; wl.scale = (46, 30, 1); wl.data.materials.append(mat("stage", 0.95))
    ib = empty("introBook", (IX + 3.6, -4, 4.2))
    box("ibBack", (0, 0, -0.06), (P, P, 0.12), mat("card"), ib, 0.015)
    box("ibCover", (0, 0, 0.02), (P + 0.04, P + 0.04, 0.04), mat("cover"), ib, 0.012)
    text("NÝR REKSTUR", (0, 1.05, 0.045), 0.36, mat("cream", emit=0.5), "Jost-Light", ib, spacing=1.35)
    text("SÉRKJÖR FYRIR NÝ FYRIRTÆKI", (0, 0.6, 0.045), 0.105, mat("hint", emit=0.4), "Jost-Medium", ib, spacing=1.6)
    arch((0, -0.5, 0.05), 1.1, 1.7, mat("hint"), ib)
    box("ibDesk", (0, -1.25, 0.075), (2.3, 0.12, 0.05), mat("rose"), ib, 0.02)
    key(ib, "location", 0, (IX + 3.6, -4, 1.5)); key(ib, "location", 30, (IX + 3.6, -4, 4.2)); key(ib, "location", S["street"], (IX + 3.6, -4, 4.6))
    key(ib, "rotation_euler", 0, (math.radians(58), math.radians(-30), math.radians(-14)))
    key(ib, "rotation_euler", 34, (math.radians(72), math.radians(-12), math.radians(-7)))
    key(ib, "rotation_euler", S["street"], (math.radians(76), math.radians(14), math.radians(-3)))
    for i in range(7):
        a = i / 7 * math.tau + 0.4
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.14 + (i % 3) * 0.09, segments=24, ring_count=12, location=(IX + 3.6 + math.cos(a) * 3.6, -4.6 + (i % 2), 4.3 + math.sin(a) * 3.0))
        s = bpy.context.object; bpy.ops.object.shade_smooth(); s.data.materials.append(mat("rose" if i % 2 else "hint", 0.5))
        pop(s, B(4 + i * 0.5))
        key(s, "location", B(4 + i * 0.5), s.location.copy()); key(s, "location", S["street"], s.location + Vector((0, 0, 0.5 if i % 2 else -0.4)))

    # --- camera: one glide per scene change, landing on the downbeat
    cam_d = bpy.data.cameras.new("cam"); cam_d.lens = 33; cam_d.dof.use_dof = False
    cam = bpy.data.objects.new("cam", cam_d); sc.collection.objects.link(cam); sc.camera = cam
    tgt = empty("target"); con = cam.constraints.new("TRACK_TO"); con.target = tgt; con.track_axis = "TRACK_NEGATIVE_Z"; con.up_axis = "UP_Y"

    def shot(frame, cx, dist, height, look_z, look_x=0.0, side=0.0):
        key(cam, "location", frame, (cx + side, -dist, height)); key(tgt, "location", frame, (cx + look_x, 0, look_z))

    shot(0, IX, 17, 4.6, 4.4); shot(S["street"] - 1, IX, 15.5, 4.6, 4.4)
    shot(S["street"], 0, 24, 6.0, 5.6, side=-2.5); shot(S["tasks"] - 20, 0.6, 22, 5.6, 5.5, side=0.5)
    shot(S["tasks"] + 5, BX, 21.5, 5.4, 5.6, side=2.0); shot(S["offers"] - 20, BX, 20, 5.2, 5.6, side=-1.0)
    shot(S["offers"] + 5, CX, 22, 6.6, 5.9, side=-1.5); shot(S["category"] - 6, CX, 21, 6.6, 5.9, side=0.5)
    shot(S["category"] + 26, CX + 0.6, 20, 6.4, 5.7, side=1.6); shot(S["system"] - 20, CX + 0.6, 19.5, 6.4, 5.7, side=2.0)
    shot(S["system"] + 5, DX, 23, 7.2, 5.4, side=-2.5); shot(S["send"] - 4, DX, 21.5, 6.6, 5.2, side=1.5)
    shot(S["send"] + 20, DX - 1.5, 22.5, 5.6, 5.2, side=-1.0); shot(END, DX - 0.5, 21, 5.4, 5.2, side=1.0)
    # hard cut out of the intro set (Remotion's curtain covers it)
    for ob in (cam, tgt):
        for fc in ob.animation_data.action.layers[0].strips[0].channelbag(ob.animation_data.action_slot).fcurves:
            for kp in fc.keyframe_points:
                if int(kp.co.x) == S["street"] - 1:
                    kp.interpolation = "CONSTANT"

    # render settings: CPU Cycles, few samples + denoise
    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.device = "CPU"; cy.samples = int(os.environ.get("SAMPLES", 14)); cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.05
    cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"
    cy.max_bounces = 4; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.transparent_max_bounces = 6; cy.caustics_reflective = False; cy.caustics_refractive = False
    sc.render.use_persistent_data = True
    sc.render.resolution_x, sc.render.resolution_y = 1280, 720
    sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 95
    sc.render.threads_mode = "AUTO"
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "out", "scene.blend"))
    print("built", S, "END", END)


def load():
    bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, "out", "scene.blend"))
    return bpy.context.scene


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "build":
        build()
    elif cmd == "still":
        sc = load()
        sc.render.resolution_percentage = 100
        for f in map(int, sys.argv[2:]):
            sc.frame_set(f)
            sc.render.filepath = os.path.join(HERE, "out", f"still_{f:04d}.jpg")
            bpy.ops.render.render(write_still=True)
    elif cmd == "render":
        sc = load()
        a, b = int(sys.argv[2]), int(sys.argv[3])
        os.makedirs(os.path.join(HERE, "frames"), exist_ok=True)
        for f in range(a, b + 1):
            out = os.path.join(HERE, "frames", f"f_{f:04d}.jpg")
            if os.path.exists(out):
                continue
            sc.frame_set(f)
            sc.render.filepath = out
            bpy.ops.render.render(write_still=True)
