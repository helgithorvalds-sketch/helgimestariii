# -*- coding: utf-8 -*-
"""„Hvað er afleiða?“ – kennslumyndband á íslensku gert með Manim.

Keyrsla (eftir að hljóðið hefur verið búið til með bua_til_hljod.py):
    manim -qh --frame_rate 30 --disable_caching myndband.py Afleida

Senan athugar sjálf hvort textar skarist eða lendi á skjátextasvæðinu
og prentar „SKÖRUN“ ef svo er, og „SEINKANIR“ ef hreyfing dregst aftur
úr talinu.
"""
import json
from pathlib import Path

import numpy as np
from manim import *

MAPPA = Path(__file__).parent
HLJOD = MAPPA / "hljod"
LETUR = "DejaVu Sans"
SKJATEXTI_Y = -2.95  # ekkert efni fyrir neðan þetta (skjátextinn er þar)

GULUR = "#FFD54F"
BLAR = "#4FC3F7"
GRAENN = "#81C784"
RAUDUR = "#E57373"
FJOLUBLAR = "#CE93D8"
APPELSINA = "#FFB74D"
GRAR = "#B0BEC5"

ISL_TEX = TexTemplate()
ISL_TEX.add_to_preamble(r"\usepackage[T1]{fontenc}\usepackage[utf8]{inputenc}")

X_MAX, Y_MAX = 4.3, 17.0
HAEGRI_X = 3.75  # miðja hægri dálksins


def T(texti, staerd=34, litur=WHITE, **kw):
    return Text(texti, font=LETUR, font_size=staerd, color=litur, **kw)


def M(*hlutar, staerd=44, litur=WHITE, **kw):
    return MathTex(*hlutar, font_size=staerd, color=litur, tex_template=ISL_TEX, **kw)


def f(x):
    return x ** 2


class Afleida(Scene):
    # ==================================================================
    # Samstilling við talið
    # ==================================================================
    def setup(self):
        self.butatimar = {}
        self.seinkanir = []
        self.skaranir = []
        self.merki_mob = None
        self.lykill = None

    def butur(self, lykill):
        gogn = json.loads((HLJOD / f"{lykill}.json").read_text())
        self.texti = gogn["texti"]
        self.rodun = gogn["rodun"]
        self.lengd = self.rodun["character_end_times_seconds"][-1]
        self.lykill = lykill
        self.upphaf = self.renderer.time
        self.butatimar[lykill] = self.upphaf
        self.add_sound(str(HLJOD / f"{lykill}.mp3"))

    def bida(self, ord_, seinna=0.0):
        """Bíður þar til röddin segir `ord_` (fyrsta tilvik í bútnum)."""
        i = self.texti.find(ord_)
        if i < 0:
            raise ValueError(f"Fann ekki „{ord_}“ í bútnum {self.lykill}")
        self.athuga_skorun(ord_)
        eftir = self.upphaf + self.rodun["character_start_times_seconds"][i] + seinna - self.renderer.time
        if eftir > 0.05:
            self.wait(eftir)
        elif eftir < -0.4:
            self.seinkanir.append((self.lykill, ord_, round(-eftir, 2)))

    def ljuka(self, bil=0.5):
        self.athuga_skorun("<lok>")
        eftir = self.upphaf + self.lengd + bil - self.renderer.time
        if eftir > 0.05:
            self.wait(eftir)

    def hreinsa(self, timi=0.7):
        self.athuga_skorun("<hreinsa>")
        if self.mobjects:
            self.play(*[FadeOut(m) for m in self.mobjects], run_time=timi)
        self.clear()
        self.merki_mob = None

    # ==================================================================
    # Sjálfvirk skörunarathugun
    # ==================================================================
    def _textar(self):
        nidurst = []

        def safna(m):
            if isinstance(m, (Text, MarkupText, SingleStringMathTex, DecimalNumber)):
                nidurst.append(m)
                return
            for s in m.submobjects:
                safna(s)

        for m in self.mobjects:
            safna(m)
        synilegir = []
        for m in nidurst:
            punktar = m.family_members_with_points()
            if punktar and max(p.get_fill_opacity() for p in punktar) > 0.5:
                synilegir.append(m)
        return synilegir

    @staticmethod
    def _nafn(m):
        if isinstance(m, Text):
            return m.text[:32]
        if isinstance(m, SingleStringMathTex):
            return m.tex_string[:32]
        return type(m).__name__

    def athuga_skorun(self, hvar):
        textar = self._textar()
        e = 0.03
        for i, a in enumerate(textar):
            if a.get_bottom()[1] < SKJATEXTI_Y:
                self.skaranir.append((self.lykill, hvar, self._nafn(a), "skjátextasvæði"))
            if abs(a.get_center()[0]) + a.width / 2 > 7.05 or a.get_top()[1] > 4.0:
                self.skaranir.append((self.lykill, hvar, self._nafn(a), "utan ramma"))
            for b in textar[i + 1:]:
                if (a.get_left()[0] + e < b.get_right()[0] and b.get_left()[0] + e < a.get_right()[0]
                        and a.get_bottom()[1] + e < b.get_top()[1] and b.get_bottom()[1] + e < a.get_top()[1]):
                    self.skaranir.append((self.lykill, hvar, self._nafn(a), self._nafn(b)))

    # ==================================================================
    # Hjálparföll
    # ==================================================================
    def merki(self, texti, litur=GRAR):
        """Lítið merki efst í hægra horni, t.d. „Dæmi 3“."""
        nytt = T(texti, 22, litur).to_corner(UR, buff=0.3)
        if self.merki_mob is not None and self.merki_mob in self.mobjects:
            self.play(FadeOut(self.merki_mob), FadeIn(nytt), run_time=0.4)
        else:
            self.play(FadeIn(nytt), run_time=0.4)
        self.merki_mob = nytt

    def hugsa(self, sek=4.5, stadur=(5.9, -2.2, 0)):
        """Sýnir „Hugsaðu þig um…“ og klukku sem tæmist, í þögn."""
        stadur = np.array(stadur, dtype=float)
        hringur = Circle(radius=0.36, color=GRAR, stroke_width=4).move_to(stadur)
        eftir = ValueTracker(1.0)
        bogi = always_redraw(lambda: Arc(
            radius=0.36, start_angle=PI / 2, angle=-TAU * max(eftir.get_value(), 0.001),
            color=GULUR, stroke_width=7, arc_center=stadur))
        texti = T("Hugsaðu þig um…", 26, GULUR).next_to(hringur, LEFT, buff=0.25)
        self.play(FadeIn(hringur), FadeIn(texti), run_time=0.4)
        self.add(bogi)
        self.athuga_skorun("<hugsa>")
        self.play(eftir.animate.set_value(0), run_time=sek, rate_func=linear)
        self.remove(bogi)
        self.play(FadeOut(hringur), FadeOut(texti), run_time=0.3)

    def spurningabox(self, texti, staerd=32):
        t = T(texti, staerd, WHITE, line_spacing=1.25)
        rammi = SurroundingRectangle(t, color=GULUR, buff=0.3, corner_radius=0.15)
        haus = T("Spurning til þín", 22, GULUR).next_to(rammi, UP, buff=0.12).align_to(rammi, LEFT)
        return VGroup(rammi, t, haus)

    def hlid(self, hlutur, y):
        return hlutur.move_to([HAEGRI_X, y, 0])

    def hradamaelir(self, midja, R=2.0, gildi=0):
        midja = np.array(midja, dtype=float)
        bogi = Arc(radius=R, start_angle=210 * DEGREES, angle=-240 * DEGREES,
                   arc_center=midja, color=GRAR, stroke_width=8)
        merki = VGroup()
        for i, v in enumerate(range(0, 121, 20)):
            horn = (210 - 40 * i) * DEGREES
            att = np.array([np.cos(horn), np.sin(horn), 0])
            merki.add(Line(midja + att * (R - 0.25), midja + att * R, color=GRAR, stroke_width=4))
            merki.add(T(str(v), 22, GRAR).move_to(midja + att * (R - 0.58)))
        eining = T("km/klst", 22, GRAR).move_to(midja + DOWN * 0.85)
        horn = ValueTracker(210 - 2 * gildi)
        nal = always_redraw(lambda: Line(
            midja, midja + (R - 0.85) * np.array([np.cos(horn.get_value() * DEGREES),
                                                  np.sin(horn.get_value() * DEGREES), 0]),
            color=RAUDUR, stroke_width=7))
        midpunktur = Dot(midja, radius=0.11, color=WHITE)
        return VGroup(bogi, merki, eining), horn, nal, midpunktur

    def bua_til_hnit(self):
        hnit = Axes(
            x_range=[0, X_MAX, 1], y_range=[0, Y_MAX, 4],
            x_length=6.3, y_length=5.0,
            axis_config={"color": GRAR, "include_numbers": True, "font_size": 26, "include_tip": True},
        ).to_edge(LEFT, buff=0.75).shift(UP * 0.45)
        x_heiti = T("tími (sek)", 22, GRAR).next_to(hnit.x_axis, UP, buff=0.18).align_to(hnit.x_axis, RIGHT)
        y_heiti = T("vegalengd (m)", 22, GRAR).next_to(hnit.y_axis, UP, buff=0.12).shift(RIGHT * 0.9)
        return hnit, VGroup(x_heiti, y_heiti)

    def lina_gegnum(self, x0, y0, halli, litur, breidd=5):
        """Bein lína í gegnum (x0, y0) með gefna hallatölu, klippt við grafið."""
        hnit = self.hnit
        xs = [0.0, X_MAX]
        if halli != 0:
            xs += [x0 + (y - y0) / halli for y in (0.0, Y_MAX)]
        e = 1e-6
        gild = sorted(x for x in xs if -e <= x <= X_MAX + e and -e <= y0 + halli * (x - x0) <= Y_MAX + e)
        a, b = gild[0], gild[-1]
        return Line(hnit.c2p(a, y0 + halli * (a - x0)), hnit.c2p(b, y0 + halli * (b - x0)),
                    color=litur, stroke_width=breidd)

    def tafla_rod(self, i, vinstri, haegri, y0, bil=0.58, litur=GULUR, dalkar=(2.6, 4.9), staerd=36):
        a = M(vinstri, staerd=staerd).move_to([dalkar[0], y0 - bil * i, 0])
        b = M(haegri, staerd=staerd, litur=litur).move_to([dalkar[1], y0 - bil * i, 0])
        return VGroup(a, b)

    def tofluhaus(self, vinstri, haegri, breidd=6.1):
        haus = VGroup(M(vinstri, staerd=32, litur=GRAR).move_to([2.6, 2.05, 0]),
                      M(haegri, staerd=32, litur=GRAR).move_to([4.9, 2.05, 0]))
        strik = Line([1.4, 1.75, 0], [breidd + 0.3, 1.75, 0], color=GRAR, stroke_width=2)
        return haus, strik

    # ==================================================================
    def construct(self):
        for hluti in [self.krokur, self.leid, self.hradi, self.graf_og_halli, self.ferill,
                      self.vandi_og_snidill, self.t3_og_regla, self.sonnun, self.nota, self.bolti,
                      self.samantekt]:
            hluti()
        (MAPPA / "butatimar.json").write_text(json.dumps(self.butatimar))
        print("SEINKANIR:", self.seinkanir or "engar")
        print("SKÖRUN:", sorted(set(self.skaranir)) or "engin")

    # ------------------------------------------------------------------
    def krokur(self):
        self.butur("krokur")
        maelir, horn, nal, midpunktur = self.hradamaelir(LEFT * 3.5 + UP * 0.3)
        self.play(Create(maelir[0]), FadeIn(maelir[1:]), run_time=1.0)
        self.add(nal, midpunktur)
        self.bida("sextíu")
        self.play(horn.animate.set_value(90), run_time=1.3)
        t1 = self.hlid(T("60 km/klst", 44, GULUR), 2.4)
        self.play(FadeIn(t1, shift=LEFT * 0.3), run_time=0.6)
        self.bida("Þú hefur ekki")
        t2 = self.hlid(T("…en ekki í heila klukkustund!", 28, GRAR), 1.4)
        self.play(FadeIn(t2))
        self.bida("Hvernig getur")
        t3 = self.hlid(T("Hvernig veit\nmælirinn þetta?", 38, BLAR, line_spacing=1.2), 0.1)
        self.play(Write(t3), run_time=1.2)
        self.play(Wiggle(nal), run_time=0.8)
        self.bida("afleiðunni")
        t4 = self.hlid(T("➜  Afleiðan", 48, GRAENN), -1.6)
        self.play(FadeIn(t4, scale=1.2))
        self.ljuka()
        self.remove(nal)
        self.hreinsa()

    def leid(self):
        self.butur("leid")
        titill = T("Hvað er afleiða?", 68, GULUR).shift(UP * 2.4)
        self.play(Write(titill), run_time=1.5)
        self.bida("eitt dæmi")
        skref = ["hraði", "hallatala", "meðalhraði", "augnabliks-\nhraði", "afleiða"]
        litir = [BLAR, GRAENN, APPELSINA, RAUDUR, GULUR]
        kassar = VGroup()
        for s, c in zip(skref, litir):
            t = T(s, 24, c, line_spacing=1.1)
            kassar.add(VGroup(SurroundingRectangle(t, color=c, buff=0.2, corner_radius=0.1), t))
        kassar.arrange(RIGHT, buff=0.6).move_to(UP * 0.5)
        if kassar.width > 13:
            kassar.scale_to_fit_width(13)
        orvar = VGroup(*[Arrow(kassar[i].get_right(), kassar[i + 1].get_left(), buff=0.08,
                               color=GRAR, stroke_width=3, max_tip_length_to_length_ratio=0.35)
                         for i in range(len(kassar) - 1)])
        for i, k in enumerate(kassar):
            anims = [FadeIn(k, shift=RIGHT * 0.2)]
            if i:
                anims.append(GrowArrow(orvar[i - 1]))
            self.play(*anims, run_time=0.45)
        self.bida("Inn á milli")
        box = self.spurningabox("Þú svarar sjálf/ur áður\nen svarið birtist", staerd=28)
        box.move_to(DOWN * 1.35)
        self.play(FadeIn(box, shift=UP * 0.2))
        self.bida("stöðvaðu")
        pasa = T("Ábending: stöðvaðu myndbandið ef þú þarft meiri tíma", 24, GRAR).move_to(DOWN * 2.65)
        self.play(FadeIn(pasa))
        self.ljuka()
        self.hreinsa()

    # ------------------------------------------------------------------
    def hradi(self):
        self.butur("hradi1")
        self.merki("Dæmi 1")
        fyrirsogn = T("Hraði", 48, GULUR).to_edge(UP, buff=0.5)
        self.play(Write(fyrirsogn))
        self.bida("Bíll keyrir")
        daemi = T("Bíll: 120 km á 2 klukkustundum", 34, WHITE).shift(UP * 1.8)
        self.play(FadeIn(daemi, shift=UP * 0.2))
        self.bida("deilum")
        formula = M(r"\text{hraði}", "=", r"{\text{vegalengd}", r"\over", r"\text{tími}}", staerd=58).shift(UP * 0.2)
        formula[0].set_color(GULUR)
        formula[2].set_color(BLAR)
        formula[4].set_color(GRAENN)
        self.play(Write(formula), run_time=1.5)
        self.bida("Hundrað og tuttugu deilt")
        reikn = M(r"{120\text{ km}", r"\over", r"2\text{ klst}}", r"= 60\ \text{km/klst}", staerd=52).shift(DOWN * 1.6)
        reikn[0].set_color(BLAR)
        reikn[2].set_color(GRAENN)
        reikn[3].set_color(GULUR)
        self.play(Write(VGroup(reikn[0], reikn[1], reikn[2])), run_time=1.2)
        self.bida("Hraðinn er")
        self.play(Write(reikn[3]))
        self.ljuka(0.3)

        # Dæmi 2 – þú reynir
        self.butur("hradi2_spurn")
        self.merki("Dæmi 2 · þú reynir", GULUR)
        self.play(FadeOut(daemi), FadeOut(reikn), formula.animate.scale(0.7).move_to(UP * 2.15))
        self.bida("Hjólreiðamaður")
        box = self.spurningabox("Hjólreiðamaður hjólar 30 km\ná 3 klukkustundum.\nHver er hraðinn hans?")
        box.move_to(DOWN * 0.3)
        self.play(FadeIn(box, shift=UP * 0.2))
        self.ljuka(0.2)
        self.hugsa(stadur=(5.9, -2.4, 0))

        self.butur("hradi2_svar")
        self.play(box.animate.scale(0.75).move_to(UP * 0.5))
        svar = M(r"{30\text{ km}", r"\over", r"3\text{ klst}}", r"= 10\ \text{km/klst}", staerd=50).move_to(DOWN * 1.3)
        svar[3].set_color(GULUR)
        self.play(Write(svar), run_time=1.4)
        self.bida("þetta er meðalhraði")
        medal = T("þetta er MEÐALHRAÐI", 40, APPELSINA).move_to(DOWN * 0.7)
        self.play(FadeOut(box), svar.animate.move_to(UP * 0.55), FadeIn(medal, shift=UP * 0.2), run_time=0.8)
        self.bida("Kannski")
        brekka = T("hratt niður brekkur, hægt upp þær …", 28, GRAR).move_to(DOWN * 1.55)
        self.play(FadeIn(brekka))
        self.bida("að jafnaði")
        jafn = T("➜  hvernig ferðin gekk að jafnaði", 28, WHITE).move_to(DOWN * 2.35)
        self.play(FadeIn(jafn))
        self.ljuka()
        self.hreinsa()

    # ------------------------------------------------------------------
    def graf_og_halli(self):
        self.butur("graf")
        self.merki("Dæmi 3")
        hnit, heiti = self.bua_til_hnit()
        self.hnit, self.heiti = hnit, heiti
        self.bida("Lárétti")
        self.play(Create(hnit.x_axis), FadeIn(heiti[0]), run_time=1.0)
        self.play(Indicate(heiti[0], color=BLAR), run_time=0.6)
        self.bida("Lóðrétti")
        self.play(Create(hnit.y_axis), FadeIn(heiti[1]), run_time=1.0)
        self.play(Indicate(heiti[1], color=BLAR), run_time=0.6)
        self.bida("Hér er hlaupari")
        titill = self.hlid(T("Hlaupari", 40, BLAR), 2.9)
        self.play(FadeIn(titill))
        punktar = VGroup()
        tafla = VGroup()
        for i, (ord_, t) in enumerate([("Eftir eina", 1), ("eftir tvær", 2), ("eftir þrjár", 3)]):
            self.bida(ord_)
            p = Dot(hnit.c2p(t, 2 * t), color=BLAR, radius=0.09)
            r = self.tafla_rod(i, rf"{t}\text{{ sek}}", rf"{2 * t}\text{{ m}}", 1.9, litur=BLAR)
            r.add(M(r"\longrightarrow", staerd=36, litur=GRAR).move_to([3.75, r.get_y(), 0]))
            self.play(FadeIn(p, scale=2), FadeIn(r, shift=LEFT * 0.2), run_time=0.7)
            punktar.add(p)
            tafla.add(r)
        self.bida("beinni línu")
        lina = hnit.plot(lambda x: 2 * x, x_range=[0, X_MAX], color=BLAR, stroke_width=5)
        self.play(Create(lina), run_time=1.2)
        self.ljuka(0.3)

        # hallatala
        self.butur("halli")
        self.bida("Á hverri")
        p1, p2, p3 = hnit.c2p(1, 2), hnit.c2p(2, 2), hnit.c2p(2, 4)
        lart = Line(p1, p2, color=GRAENN, stroke_width=5)
        lodr = Line(p2, p3, color=RAUDUR, stroke_width=5)
        lart_t = M(r"1", staerd=30, litur=GRAENN).next_to(lart, DOWN, buff=0.1)
        lodr_t = M(r"2", staerd=30, litur=RAUDUR).next_to(lodr, RIGHT, buff=0.1)
        self.play(Create(lart), FadeIn(lart_t), run_time=0.7)
        self.play(Create(lodr), FadeIn(lodr_t), run_time=0.7)
        self.bida("hallatala línunnar")
        self.play(FadeOut(tafla))
        heiti_t = self.hlid(T("hallatala", 40, GULUR), 1.6)
        self.play(Write(heiti_t))
        self.bida("Hún er reiknuð")
        hf = M(r"\text{hallatala}", "=", r"{\text{upp}", r"\over", r"\text{til hliðar}}", staerd=44)
        hf[2].set_color(RAUDUR)
        hf[4].set_color(GRAENN)
        self.hlid(hf, 0.3)
        self.play(FadeOut(heiti_t), Write(hf), run_time=1.4)
        self.bida("Tveir deilt")
        reikn = M(r"=", r"{2", r"\over", r"1}", r"= 2", staerd=46).next_to(hf, DOWN, buff=0.35).align_to(hf[1], LEFT)
        reikn[1].set_color(RAUDUR)
        reikn[3].set_color(GRAENN)
        self.play(Write(reikn))
        self.bida("Hallatalan er einmitt")
        hradi = self.hlid(T("hallatala = hraði = 2 m/sek", 28, GULUR), -2.1)
        self.play(FadeIn(hradi, shift=UP * 0.2))
        self.ljuka(0.3)

        # Dæmi 4 – þú reynir
        self.play(FadeOut(VGroup(hf, reikn, hradi, lart, lodr, lart_t, lodr_t, titill)), run_time=0.6)
        self.merki("Dæmi 4 · þú reynir", GULUR)
        self.butur("halli2_spurn")
        self.bida("Annar")
        Q = Dot(hnit.c2p(3, 9), color=RAUDUR, radius=0.1)
        Q_t = M(r"(3,\,9)", staerd=28, litur=RAUDUR).next_to(Q, LEFT, buff=0.15)
        box = self.spurningabox("Annar hlaupari er kominn\n9 m eftir 3 sek.\n\nHver er hallatalan?\nHvor hleypur hraðar?",
                                staerd=28)
        self.hlid(box, 0.7)
        self.play(FadeIn(Q, scale=2), FadeIn(Q_t), FadeIn(box, shift=UP * 0.2))
        self.ljuka(0.2)
        self.hugsa()

        self.butur("halli2_svar")
        lina2 = hnit.plot(lambda x: 3 * x, x_range=[0, X_MAX], color=RAUDUR, stroke_width=5)
        self.play(FadeOut(box), Create(lina2), run_time=1.0)
        svar = M(r"{9", r"\over", r"3}", r"= 3\ \text{m/sek}", staerd=50)
        svar[3].set_color(RAUDUR)
        self.hlid(svar, 1.6)
        self.play(Write(svar))
        self.bida("fljótari")
        fljot = self.hlid(T("Rauði hlauparinn er fljótari", 30, RAUDUR), 0.35)
        self.play(FadeIn(fljot))
        self.bida("Sérðu")
        self.play(Indicate(lina2, color=WHITE), run_time=1.0)
        self.bida("Því brattari")
        regla = self.hlid(T("brattari lína = meiri hraði", 30, GULUR), -0.75)
        self.play(Write(regla))
        self.ljuka()
        self.play(FadeOut(VGroup(lina, lina2, punktar, Q, Q_t, svar, fljot, regla)))

    # ------------------------------------------------------------------
    def ferill(self):
        hnit = self.hnit
        self.butur("ferill")
        self.merki("Dæmi 5")
        self.bida("Hugsum okkur")
        ljos = VGroup(RoundedRectangle(corner_radius=0.12, width=0.55, height=1.4, color=GRAR, fill_opacity=0.15),
                      *[Circle(radius=0.16, color=c, fill_opacity=o).shift(UP * dy)
                        for c, o, dy in [(RAUDUR, 0.2, 0.42), (GULUR, 0.2, 0), (GRAENN, 1, -0.42)]])
        ljos.move_to([1.3, 2.4, 0])
        ljos_t = T("Bíll tekur af stað\nog eykur hraðann", 28, WHITE, line_spacing=1.15).next_to(ljos, RIGHT, buff=0.4)
        self.play(FadeIn(ljos), FadeIn(ljos_t))
        self.bida("Vegalengdin er")
        jafna = self.hlid(M(r"s", "=", r"t^2", staerd=58), 1.05)
        jafna[0].set_color(BLAR)
        self.play(Write(jafna))
        self.bida("það er tíminn")
        skyr = self.hlid(M(r"t^2 = t \cdot t", staerd=38, litur=GRAR), 0.2)
        self.play(FadeIn(skyr, shift=UP * 0.2))
        punktar = VGroup()
        tafla = VGroup()
        for i, (ord_, t) in enumerate([("Eftir eina", 1), ("eftir tvær", 2), ("eftir þrjár", 3)]):
            self.bida(ord_)
            p = Dot(hnit.c2p(t, f(t)), color=GULUR, radius=0.09)
            r = self.tafla_rod(i, rf"t = {t}", rf"s = {t}\cdot{t} = {f(t)}", -0.55, dalkar=(2.3, 4.7))
            self.play(FadeIn(p, scale=2), FadeIn(r, shift=LEFT * 0.2), run_time=0.7)
            punktar.add(p)
            tafla.add(r)
        self.bida("sveigðum")
        ferill = hnit.plot(f, x_range=[0, np.sqrt(Y_MAX)], color=BLAR, stroke_width=5)
        self.play(Create(ferill), run_time=1.8)
        self.ljuka(0.3)

        # Dæmi 6 – þú reynir
        self.butur("medal_spurn")
        self.merki("Dæmi 6 · þú reynir", GULUR)
        self.play(FadeOut(VGroup(ljos, ljos_t, skyr, tafla)),
                  jafna.animate.scale(0.7).move_to(hnit.c2p(2.0, 14.5)))
        self.bida("Hver er")
        box = self.spurningabox("Meðalhraði bílsins:\n\nfrá 0 til 1 sek?\nfrá 1 til 2 sek?", staerd=30)
        self.hlid(box, 0.55)
        self.play(FadeIn(box, shift=UP * 0.2))
        self.ljuka(0.2)
        self.hugsa()

        self.play(FadeOut(box), run_time=0.5)
        self.butur("medal_svar")
        kaflar = [(0, 1, GRAENN, "Á fyrstu"), (1, 2, APPELSINA, "Frá sekúndu eitt"), (2, 3, RAUDUR, "frá sekúndu tvö")]
        strengir = VGroup()
        tafla = VGroup()
        for i, (a, b, litur, ord_) in enumerate(kaflar):
            self.bida(ord_)
            strengur = Line(hnit.c2p(a, f(a)), hnit.c2p(b, f(b)), color=litur, stroke_width=6)
            r = self.tafla_rod(i, rf"{a}\to{b}\text{{ sek}}:", rf"{{{f(b)}-{f(a)} \over 1}} = {f(b) - f(a)}",
                               1.5, bil=1.0, litur=litur, dalkar=(2.3, 4.6))
            self.play(Create(strengur), FadeIn(r, shift=LEFT * 0.2), run_time=0.9)
            strengir.add(strengur)
            tafla.add(r)
        self.bida("Hraðinn eykst")
        eykst = self.hlid(T("Hraðinn eykst:  1 → 3 → 5", 30, GULUR), -1.75)
        self.play(FadeIn(eykst, shift=UP * 0.2))
        self.bida("brattari")
        self.play(Indicate(ferill, color=WHITE, scale_factor=1.0), run_time=1.2)
        self.ljuka()
        self.play(FadeOut(VGroup(strengir, tafla, eykst, punktar)))

    # ------------------------------------------------------------------
    def vandi_og_snidill(self):
        hnit = self.hnit
        self.butur("vandi")
        self.merki("Stóra spurningin", BLAR)
        P = Dot(hnit.c2p(2, 4), color=GULUR, radius=0.11)
        P_t = M(r"(2,\,4)", staerd=28, litur=GULUR).next_to(P, LEFT, buff=0.15)
        self.bida("Hver er hraðinn")
        spurn = self.hlid(M(r"\text{Hraðinn nákvæmlega þegar } t = 2\,?", staerd=34), 1.6)
        self.play(FadeIn(P, scale=2), FadeIn(P_t), Write(spurn))
        self.play(Flash(P, color=GULUR))
        self.bida("Ekki meðalhraði")
        ekki = self.hlid(T("ekki meðalhraði yfir heila sekúndu", 26, GRAR), 0.75)
        self.play(FadeIn(ekki))
        self.bida("Hann köllum")
        aug = self.hlid(T("AUGNABLIKSHRAÐI", 42, RAUDUR), -0.35)
        self.play(Write(aug))
        self.bida("hraðamælirinn")
        maelir_t = self.hlid(T("= það sem hraðamælirinn sýnir", 26, WHITE), -1.25)
        self.play(FadeIn(maelir_t))
        self.ljuka()
        self.play(FadeOut(VGroup(spurn, ekki, aug, maelir_t)))

        # Dæmi 7 – sniðill
        self.butur("snidill")
        self.merki("Dæmi 7")
        self.bida("annan punkt")
        h = ValueTracker(1.0)
        snid = always_redraw(lambda: self.lina_gegnum(2, 4, (f(2 + h.get_value()) - 4) / h.get_value(), RAUDUR))
        Q = always_redraw(lambda: Dot(hnit.c2p(2 + h.get_value(), f(2 + h.get_value())), color=RAUDUR, radius=0.09))
        self.play(FadeIn(Q, scale=2), run_time=0.5)
        self.add(snid, Q, P)
        self.play(Create(snid), run_time=0.8)
        self.bida("sniðill")
        heiti = self.hlid(T("sniðill", 36, RAUDUR), 2.85)
        self.play(Write(heiti))
        self.bida("Frá tveimur")
        haus, strik = self.tofluhaus(r"\text{frá } 2 \text{ upp í}", r"\text{meðalhraði}")
        rodir = VGroup(self.tafla_rod(0, "3", "5", 1.4))
        self.play(FadeIn(haus), Create(strik), FadeIn(rodir[0]))
        for i, (ord_, hv, x, v) in enumerate([("tvo komma fimm", 0.5, "2{,}5", "4{,}5"),
                                              ("tvo komma einn", 0.1, "2{,}1", "4{,}1"),
                                              ("tvo komma núll", 0.01, "2{,}01", "4{,}01")], start=1):
            self.bida(ord_)
            self.play(h.animate.set_value(hv), run_time=1.1)
            r = self.tafla_rod(i, x, v, 1.4)
            self.play(FadeIn(r, shift=UP * 0.15), run_time=0.4)
            rodir.add(r)
        self.ljuka(0.2)

        # Dæmi 8 – þú reynir
        self.butur("naer_spurn")
        self.merki("Dæmi 8 · þú reynir", GULUR)
        r = self.tafla_rod(4, "2{,}001", "?", 1.4)
        self.play(FadeIn(r, shift=UP * 0.15))
        self.play(Indicate(r[1], color=GULUR, scale_factor=1.6))
        self.ljuka(0.2)
        self.hugsa()

        self.butur("naer_svar")
        nytt = M("4{,}001", staerd=36, litur=GULUR).move_to(r[1])
        self.play(Transform(r[1], nytt))
        rodir.add(r)
        self.bida("Talan kemst")
        nalg = M(r"\longrightarrow\ 4", staerd=50, litur=GULUR).move_to([4.9, -1.75, 0])
        self.play(Write(nalg))
        self.play(Circumscribe(nalg, color=GULUR), run_time=0.9)
        self.bida("Þegar punktarnir")
        self.play(h.animate.set_value(0.0005), run_time=1.6)
        self.remove(snid, Q)
        snert = self.lina_gegnum(2, 4, 4, GULUR)
        self.add(snert, P)
        self.bida("snertill")
        heiti2 = self.hlid(T("snertill", 36, GULUR), 2.85)
        self.play(FadeOut(VGroup(haus, strik, rodir, nalg)), ReplacementTransform(heiti, heiti2))
        self.play(Indicate(snert, color=WHITE), run_time=0.8)
        self.bida("Hallatala snertilsins")
        aug = self.hlid(M(r"\text{hallatala snertils} = 4\ \text{m/sek}", staerd=36), 1.7)
        self.play(Write(aug))
        self.bida("Og þessi tala")
        skilgr = VGroup(T("AFLEIÐA", 44, GULUR),
                        T("= hallatala snertilsins", 30, WHITE),
                        T("= augnablikshraðinn", 30, RAUDUR)).arrange(DOWN, buff=0.22)
        rammi = SurroundingRectangle(skilgr, color=GULUR, buff=0.28, corner_radius=0.15)
        self.hlid(VGroup(skilgr, rammi), -0.3)
        self.play(FadeIn(skilgr, scale=1.1), Create(rammi))
        self.ljuka()
        self.play(FadeOut(VGroup(skilgr, rammi, aug, heiti2, snert, P_t)))
        self.P = P

    # ------------------------------------------------------------------
    def t3_og_regla(self):
        hnit = self.hnit
        self.butur("t3_spurn")
        self.merki("Dæmi 9 · þú reynir", GULUR)
        R = Dot(hnit.c2p(3, 9), color=GULUR, radius=0.11)
        self.play(FadeOut(self.P), FadeIn(R, scale=2))
        self.bida("Hver er hraðinn")
        titill = self.hlid(M(r"\text{Hraðinn þegar } t = 3\,?", staerd=40), 2.85)
        self.play(Write(titill))
        h = ValueTracker(1.0)
        snid = always_redraw(lambda: self.lina_gegnum(3, 9, (f(3 + h.get_value()) - 9) / h.get_value(), RAUDUR))
        Q = always_redraw(lambda: Dot(hnit.c2p(3 + h.get_value(), f(3 + h.get_value())), color=RAUDUR, radius=0.09))
        self.bida("Hér eru")
        haus, strik = self.tofluhaus(r"\text{frá } 3 \text{ upp í}", r"\text{meðalhraði}")
        self.add(snid, Q, R)
        self.play(FadeIn(haus), Create(strik), Create(snid), run_time=0.8)
        rodir = VGroup()
        for i, (ord_, hv, x, v) in enumerate([("upp í fjóra", 1.0, "4", "7"),
                                              ("þrjá komma einn", 0.1, "3{,}1", "6{,}1"),
                                              ("þrjá komma núll", 0.01, "3{,}01", "6{,}01")]):
            self.bida(ord_)
            if i:
                self.play(h.animate.set_value(hv), run_time=1.0)
            r = self.tafla_rod(i, x, v, 1.4)
            self.play(FadeIn(r, shift=UP * 0.15), run_time=0.4)
            rodir.add(r)
        self.bida("Hvert stefnir")
        spurn = M(r"\longrightarrow\ ?", staerd=50, litur=GULUR).move_to([4.9, -0.6, 0])
        self.play(Write(spurn))
        self.ljuka(0.2)
        self.hugsa()

        self.butur("t3_svar")
        sex = M(r"\longrightarrow\ 6", staerd=50, litur=GULUR).move_to(spurn)
        self.play(Transform(spurn, sex))
        self.play(h.animate.set_value(0.0005), run_time=1.2)
        self.remove(snid, Q, R)
        tt = ValueTracker(3.0)
        snert = always_redraw(lambda: self.lina_gegnum(tt.get_value(), f(tt.get_value()), 2 * tt.get_value(), GULUR))
        punktur = always_redraw(lambda: Dot(hnit.c2p(tt.get_value(), f(tt.get_value())), color=GULUR, radius=0.11))
        self.add(snert, punktur)
        self.bida("Þegar þrjár")
        self.play(FadeOut(VGroup(haus, strik, rodir, spurn, titill)))
        haus2, strik2 = self.tofluhaus("t", r"\text{augnablikshraði}")
        r2 = self.tafla_rod(1, "2", "4", 1.4)
        r3 = self.tafla_rod(2, "3", "6", 1.4)
        self.play(FadeIn(haus2), Create(strik2), FadeIn(r2), FadeIn(r3))
        self.bida("eina sekúndu")
        self.play(tt.animate.set_value(1.0), run_time=1.2)
        r1 = self.tafla_rod(0, "1", "2", 1.4)
        self.play(FadeIn(r1, shift=UP * 0.15))
        self.ljuka(0.2)

        # Dæmi 10 – þú reynir: finndu regluna
        self.butur("mynstur_spurn")
        self.merki("Dæmi 10 · þú reynir", GULUR)
        for ord_, tv, r in [("eina sekúndu", 1, r1), ("Eftir tvær", 2, r2), ("Eftir þrjár", 3, r3)]:
            self.bida(ord_)
            self.play(tt.animate.set_value(tv), Indicate(r, color=GULUR, scale_factor=1.15), run_time=0.9)
        self.bida("Sérðu regluna")
        regla_spurn = self.hlid(M(r"\text{hraði} = \ ?", staerd=48, litur=GULUR), -0.6)
        self.play(Write(regla_spurn))
        self.ljuka(0.2)
        self.hugsa()

        self.butur("mynstur_svar")
        tvofalt = VGroup(*[M(rf"= 2\cdot{t}", staerd=30, litur=GRAENN).next_to(r[1], RIGHT, buff=0.3)
                           for t, r in [(1, r1), (2, r2), (3, r3)]])
        self.play(FadeIn(tvofalt, shift=LEFT * 0.2))
        regla = self.hlid(M(r"\text{hraði} = 2t", staerd=52, litur=GULUR), -0.6)
        self.play(Transform(regla_spurn, regla))
        self.play(tt.animate.set_value(3.6), run_time=1.0)
        self.play(tt.animate.set_value(0.6), run_time=1.6)
        self.bida("Við segjum")
        nidurst = M(r"\text{afleiðan af } t^2 \text{ er } 2t", staerd=40)
        rammi = SurroundingRectangle(nidurst, color=GULUR, buff=0.22, corner_radius=0.12)
        self.hlid(VGroup(nidurst, rammi), -1.9)
        self.play(Write(nidurst), Create(rammi))
        self.ljuka()
        self.remove(snert, punktur)
        self.hreinsa()

    # ------------------------------------------------------------------
    def sonnun(self):
        self.butur("sonnun")
        self.merki("Sönnun", BLAR)
        titill = T("Gildir reglan alltaf?", 44, GULUR).to_edge(UP, buff=0.45)
        self.play(Write(titill))
        self.bida("Köllum tímann")
        ht = M(r"t = \text{tími}, \quad h = \text{lítið bil}", staerd=36, litur=GRAR).next_to(titill, DOWN, buff=0.3)
        self.play(FadeIn(ht))
        self.bida("Þá þurfum")
        vl = M(r"\text{vegalengd eftir } t+h \text{ sek} = (t+h)^2", staerd=36).next_to(ht, DOWN, buff=0.3)
        self.play(Write(vl), run_time=1.4)

        self.bida("Hugsum okkur")
        self.play(FadeOut(ht), vl.animate.scale(0.85).next_to(titill, DOWN, buff=0.3))
        T_, H_ = 2.4, 0.75
        horn = np.array([-6.0, 1.3, 0])  # efra vinstra horn
        A = Rectangle(width=T_, height=T_, color=BLAR, fill_opacity=0.35).move_to(horn + [T_ / 2, -T_ / 2, 0])
        B = Rectangle(width=H_, height=T_, color=GRAENN, fill_opacity=0.35).next_to(A, RIGHT, buff=0)
        C = Rectangle(width=T_, height=H_, color=GRAENN, fill_opacity=0.35).next_to(A, DOWN, buff=0)
        D = Rectangle(width=H_, height=H_, color=RAUDUR, fill_opacity=0.35).next_to(B, DOWN, buff=0)
        uppi = VGroup(M("t", staerd=34).next_to(A, UP, buff=0.1), M("h", staerd=34).next_to(B, UP, buff=0.1))
        vinstri = VGroup(M("t", staerd=34).next_to(A, LEFT, buff=0.1), M("h", staerd=34).next_to(C, LEFT, buff=0.1))
        utlina = SurroundingRectangle(VGroup(A, B, C, D), buff=0, color=WHITE, stroke_width=3)
        self.play(Create(utlina), FadeIn(uppi), FadeIn(vinstri), run_time=1.0)
        self.bida("stóran ferning")
        A_t = M("t^2", staerd=40).move_to(A)
        self.play(FadeIn(A), FadeIn(A_t))
        self.bida("tvo mjóa")
        B_t = M("th", staerd=30).move_to(B)
        C_t = M("th", staerd=30).move_to(C)
        self.play(FadeIn(B), FadeIn(C), FadeIn(B_t), FadeIn(C_t))
        self.bida("pínulítinn")
        D_t = M("h^2", staerd=26).move_to(D)
        self.play(FadeIn(D), FadeIn(D_t))
        utkoma = M(r"(t+h)^2", "=", r"t^2", "+", r"2th", "+", r"h^2", staerd=42)
        utkoma[2].set_color(BLAR)
        utkoma[4].set_color(GRAENN)
        utkoma[6].set_color(RAUDUR)
        utkoma.move_to([2.6, 1.2, 0])
        self.play(Write(utkoma), run_time=1.3)
        self.ljuka(0.3)

        self.butur("sonnun2")
        self.bida("Gamla")
        self.play(Indicate(A, color=BLAR, scale_factor=1.0), Indicate(utkoma[2], color=BLAR), run_time=1.0)
        self.bida("Breytingin")
        breyt = M(r"\text{breyting}", "=", r"2th + h^2", staerd=40).move_to([2.6, 0.25, 0])
        breyt[2].set_color(GRAENN)
        self.play(Indicate(VGroup(B, C, D), color=GULUR, scale_factor=1.0), Write(breyt), run_time=1.2)
        self.bida("deilum við")
        medal = M(r"\text{meðalhraði}", "=", r"{2th + h^2", r"\over", r"h}", "=", r"2t + h", staerd=40)
        medal[6].set_color(GULUR)
        medal.move_to([2.6, -0.85, 0])
        self.play(Write(medal), run_time=1.6)
        self.bida("agnarsmátt")
        mork = M(r"h \to 0:", r"\quad 2t + h \;\longrightarrow\; 2t", staerd=42).move_to([2.6, -1.95, 0])
        mork[1].set_color(GULUR)
        self.play(Write(mork), run_time=1.2)
        self.play(Circumscribe(mork[1], color=GULUR), run_time=0.9)
        self.bida("Prófum")
        prof = M(r"t = 2: \quad 2\cdot 2 = 4\ \checkmark", staerd=36, litur=GRAENN).move_to([-4.3, -2.4, 0])
        self.play(FadeIn(prof, shift=UP * 0.2))
        self.ljuka()
        self.hreinsa()

    # ------------------------------------------------------------------
    def nota(self):
        self.butur("nota_spurn")
        self.merki("Dæmi 11 · þú reynir", GULUR)
        regla = M(r"\text{hraði} = 2t", staerd=56, litur=GULUR).move_to(UP * 2.55)
        rammi = SurroundingRectangle(regla, color=GULUR, buff=0.2, corner_radius=0.12)
        self.play(Write(regla), Create(rammi))
        self.bida("Hver er")
        a = T("a)  Hver er hraðinn eftir 5 sek?", 32, WHITE).move_to(UP * 1.2).to_edge(LEFT, buff=1.5)
        self.play(FadeIn(a, shift=RIGHT * 0.2))
        self.bida("hvenær")
        b = T("b)  Hvenær er hraðinn 8 m/sek?", 32, WHITE).move_to(UP * 0.4).to_edge(LEFT, buff=1.5)
        self.play(FadeIn(b, shift=RIGHT * 0.2))
        self.ljuka(0.2)
        self.hugsa()

        self.butur("nota_svar")
        sa = M(r"a)\quad 2 \cdot 5 = 10\ \text{m/sek}", staerd=40, litur=GULUR).move_to(DOWN * 0.7).to_edge(LEFT, buff=1.5)
        self.play(Write(sa))
        self.bida("Og ef")
        sb = M(r"b)\quad 2t = 8 \;\Rightarrow\; t = 4\ \text{sek}", staerd=40, litur=GULUR).move_to(DOWN * 1.6).to_edge(LEFT, buff=1.5)
        self.play(Write(sb), run_time=1.3)
        self.bida("Ein lítil")
        ein = T("Ein regla í stað heillar töflu!", 30, GRAENN).move_to(DOWN * 2.5)
        self.play(FadeIn(ein, shift=UP * 0.2))
        self.ljuka()
        self.hreinsa()

    # ------------------------------------------------------------------
    def bolti(self):
        self.butur("bolti")
        self.merki("Dæmi 12 · raunveruleikinn", BLAR)
        efst, nedst = np.array([-4.2, 2.8, 0]), np.array([-4.2, -2.3, 0])
        kvardi = DashedLine(efst, nedst, color=GRAR)
        k0 = T("0 m", 22, GRAR).next_to(efst, LEFT, buff=0.3)
        k20 = T("20 m", 22, GRAR).next_to(nedst, LEFT, buff=0.3)
        bolti = Circle(radius=0.22, color=APPELSINA, fill_opacity=1).move_to(efst)
        self.play(Create(kvardi), FadeIn(k0), FadeIn(k20), FadeIn(bolti))
        self.bida("Þegar þú missir")
        self.play(bolti.animate.move_to(nedst), run_time=1.6, rate_func=lambda x: x ** 2)
        bolti.move_to(efst)
        self.bida("fimm sinnum té")
        jafna = M(r"s = 5t^2", staerd=50).move_to([2.6, 2.7, 0])
        self.play(Write(jafna))
        self.bida("Það er fimm sinnum")
        self.play(bolti.animate.move_to(nedst), run_time=1.6, rate_func=lambda x: x ** 2)
        self.bida("svo hraðinn")
        hr = M(r"\text{hraði} = 5 \cdot 2t = 10t", staerd=44, litur=GULUR).move_to([2.6, 1.6, 0])
        self.play(Write(hr), run_time=1.3)
        self.bida("Eftir tvær")
        t2 = M(r"t = 2: \quad 10 \cdot 2 = 20\ \text{m/sek}", staerd=40).move_to([2.6, 0.55, 0])
        self.play(Write(t2))
        self.bida("Það eru um")
        self.play(FadeOut(VGroup(kvardi, k0, k20, bolti)), run_time=0.4)
        maelir, horn, nal, midpunktur = self.hradamaelir((-4.0, 0.2, 0), R=1.9)
        self.play(FadeIn(maelir), run_time=0.5)
        self.add(nal, midpunktur)
        self.play(horn.animate.set_value(210 - 2 * 72), run_time=0.9)
        km = M(r"20\ \text{m/sek} \approx 72\ \text{km/klst}", staerd=40, litur=GULUR).move_to([2.6, -0.6, 0])
        self.play(Write(km))
        self.bida("þjóðvegi")
        vegur = T("eins og bíll á þjóðvegi", 28, GRAR).move_to([2.6, -1.5, 0])
        self.play(FadeIn(vegur))
        self.ljuka()
        self.remove(nal)
        self.hreinsa()

    # ------------------------------------------------------------------
    def samantekt(self):
        self.butur("samantekt")
        titill = T("Samantekt", 50, GULUR).to_edge(UP, buff=0.5)
        self.play(Write(titill))
        atridi = [("Meðalhraði er", "1.  Meðalhraði = vegalengd ÷ tími", BLAR),
                  ("Á grafi", "2.  Á grafi er hann hallatala línu", GRAENN),
                  ("Ef við færum", "3.  Punktar nær og nær ➜ augnablikshraði", RAUDUR),
                  ("Það er afleiðan", "4.  Afleiðan = hallatala snertilsins", GULUR)]
        for i, (ord_, texti, litur) in enumerate(atridi):
            self.bida(ord_)
            lin = T(texti, 30, litur).move_to([0, 2.0 - 0.72 * i, 0]).to_edge(LEFT, buff=1.4)
            self.play(FadeIn(lin, shift=RIGHT * 0.3), run_time=0.6)
        self.bida("Hún segir")
        merking = T("hversu hratt eitthvað breytist á einu augnabliki", 28, WHITE).move_to(DOWN * 1.0)
        self.play(FadeIn(merking))
        self.bida("eðlisfræði")
        svid = VGroup(*[T(s, 26, c) for s, c in [("eðlisfræði", BLAR), ("hagfræði", GRAENN),
                                                     ("læknisfræði", RAUDUR), ("gervigreind", FJOLUBLAR)]])
        svid.arrange(RIGHT, buff=0.7).move_to(DOWN * 1.9)
        self.play(LaggedStart(*[FadeIn(s, shift=UP * 0.2) for s in svid], lag_ratio=0.5), run_time=2.2)
        self.bida("Næst þegar")
        self.play(*[FadeOut(m) for m in self.mobjects], run_time=0.6)
        maelir, horn, nal, midpunktur = self.hradamaelir((0, 0.6, 0), R=1.9, gildi=60)
        lok = T("Hraðamælirinn sýnir afleiðu.", 40, GULUR).move_to(DOWN * 2.2)
        self.play(FadeIn(maelir), run_time=0.6)
        self.add(nal, midpunktur)
        self.play(Write(lok), run_time=1.4)
        self.ljuka(2.0)
