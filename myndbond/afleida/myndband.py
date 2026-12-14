# -*- coding: utf-8 -*-
"""„Hvað er afleiða?“ – kennslumyndband á íslensku gert með Manim.

Keyrsla (eftir að hljóðið hefur verið búið til með bua_til_hljod.py):
    manim -qh myndband.py Afleida
"""
import json
from pathlib import Path

import numpy as np
from manim import *

MAPPA = Path(__file__).parent
HLJOD = MAPPA / "hljod"
LETUR = "DejaVu Sans"

# Litir
GULUR = "#FFD54F"
BLAR = "#4FC3F7"
GRAENN = "#81C784"
RAUDUR = "#E57373"
FJOLUBLAR = "#CE93D8"
GRAR = "#B0BEC5"

# LaTeX sniðmát sem ræður við íslenska stafi (þ, ð, æ, ö …)
ISL_TEX = TexTemplate()
ISL_TEX.add_to_preamble(r"\usepackage[T1]{fontenc}\usepackage[utf8]{inputenc}")


def T(texti, staerd=34, litur=WHITE, **kw):
    """Venjulegur íslenskur texti (Pango)."""
    return Text(texti, font=LETUR, font_size=staerd, color=litur, **kw)


def M(*hlutar, staerd=44, litur=WHITE, **kw):
    """Stærðfræðiformúla (LaTeX) sem styður íslenska stafi í \\text{}."""
    return MathTex(*hlutar, font_size=staerd, color=litur, tex_template=ISL_TEX, **kw)


class Afleida(Scene):
    # ------------------------------------------------------------------
    # Samstilling við talið
    # ------------------------------------------------------------------
    def setup(self):
        self.upphaf = 0.0
        self.lykill = None
        self.butatimar = {}
        self.seinkanir = []

    def butur(self, lykill):
        """Byrjar nýjan talbút: spilar hljóðið og man hvenær hann hófst."""
        gogn = json.loads((HLJOD / f"{lykill}.json").read_text())
        self.texti = gogn["texti"]
        self.rodun = gogn["rodun"]
        self.lengd = self.rodun["character_end_times_seconds"][-1]
        self.lykill = lykill
        self.upphaf = self.renderer.time
        self.butatimar[lykill] = self.upphaf
        self.add_sound(str(HLJOD / f"{lykill}.mp3"))

    def timi(self, ord_):
        i = self.texti.find(ord_)
        if i < 0:
            raise ValueError(f"Fann ekki „{ord_}“ í bútnum {self.lykill}")
        return self.rodun["character_start_times_seconds"][i]

    def bida(self, ord_, seinna=0.0):
        """Bíður þar til röddin segir orðið `ord_`."""
        eftir = self.upphaf + self.timi(ord_) + seinna - self.renderer.time
        if eftir > 0.05:
            self.wait(eftir)
        elif eftir < -0.4:
            self.seinkanir.append((self.lykill, ord_, round(-eftir, 2)))

    def ljuka(self, bil=0.6):
        """Bíður þar til búturinn er búinn (+ smá þögn)."""
        eftir = self.upphaf + self.lengd + bil - self.renderer.time
        if eftir > 0.05:
            self.wait(eftir)

    def hreinsa(self, tími=0.8):
        if self.mobjects:
            self.play(*[FadeOut(m) for m in self.mobjects], run_time=tími)

    # ------------------------------------------------------------------
    # Hjálparföll fyrir grafið
    # ------------------------------------------------------------------
    def bua_til_hnit(self):
        hnit = Axes(
            x_range=[0, 3.6, 1], y_range=[0, 12, 2],
            x_length=6.4, y_length=5.0,
            axis_config={"color": GRAR, "include_numbers": True,
                         "font_size": 26, "include_tip": True},
        ).to_edge(LEFT, buff=0.7).shift(UP * 0.55)
        x_heiti = T("tími (sek)", 24, GRAR).next_to(hnit.x_axis, UP, buff=0.2).align_to(hnit.x_axis, RIGHT)
        y_heiti = T("vegalengd (m)", 24, GRAR).next_to(hnit.y_axis, UP, buff=0.15).shift(RIGHT * 0.9)
        return hnit, VGroup(x_heiti, y_heiti)

    def lina_gegnum(self, hnit, x0, y0, halli, litur, breidd=5):
        """Bein lína með gefinn halla í gegnum (x0, y0), klippt við grafið."""
        xs = []
        for x in (0.0, 3.6):
            xs.append(x)
        if halli != 0:
            for y in (0.0, 12.0):
                xs.append(x0 + (y - y0) / halli)
        e = 1e-6
        gild = sorted(x for x in xs if -e <= x <= 3.6 + e and -e <= y0 + halli * (x - x0) <= 12 + e)
        a, b = gild[0], gild[-1]
        return Line(hnit.c2p(a, y0 + halli * (a - x0)), hnit.c2p(b, y0 + halli * (b - x0)),
                    color=litur, stroke_width=breidd)

    def hlid_texti(self, hlutur, y=2.6):
        """Staðsetur hlut í hægri dálkinum."""
        hlutur.move_to([3.9, y, 0])
        return hlutur

    # ------------------------------------------------------------------
    def construct(self):
        self.inngangur()
        self.spurning()
        self.hradi()
        self.graf_og_lina()
        self.ferill_og_snidill()
        self.algebra()
        self.almennt()
        self.samantekt()
        (MAPPA / "butatimar.json").write_text(json.dumps(self.butatimar))
        if self.seinkanir:
            print("SEINKANIR:", self.seinkanir)

    # 1 ---------------------------------------------------------------
    def inngangur(self):
        self.butur("inngangur")
        titill = T("Hvað er afleiða?", 72, GULUR).shift(UP * 1.6)
        undir = T("Stærðfræði skref fyrir skref", 34, BLAR).next_to(titill, DOWN, buff=0.4)
        self.play(Write(titill), run_time=2)
        self.play(FadeIn(undir, shift=UP * 0.3))

        hnit = Axes(x_range=[-2, 2], y_range=[0, 4], x_length=5, y_length=2.4,
                    axis_config={"color": GRAR, "include_tip": False}).shift(DOWN * 1.4)
        ferill = hnit.plot(lambda x: x ** 2, x_range=[-2, 2], color=BLAR)
        t = ValueTracker(-1.6)
        punktur = always_redraw(lambda: Dot(hnit.c2p(t.get_value(), t.get_value() ** 2), color=GULUR))
        snertill = always_redraw(lambda: Line(
            hnit.c2p(t.get_value() - 0.6, t.get_value() ** 2 - 1.2 * t.get_value()),
            hnit.c2p(t.get_value() + 0.6, t.get_value() ** 2 + 1.2 * t.get_value()),
            color=GULUR, stroke_width=4))
        self.bida("Þetta hljómar")
        self.play(Create(hnit), Create(ferill), run_time=1.5)
        self.add(snertill, punktur)
        self.play(t.animate.set_value(1.6), run_time=5, rate_func=there_and_back_with_pause)

        self.bida("Þú þarft ekki")
        merki = T("✓  Engin forkunnátta nauðsynleg", 32, GRAENN).to_edge(DOWN, buff=1.3)
        self.play(FadeOut(VGroup(hnit, ferill, snertill, punktur)), FadeIn(merki, shift=UP * 0.2))
        self.ljuka()
        self.hreinsa()

    # 2 ---------------------------------------------------------------
    def spurning(self):
        self.butur("spurning")
        midja = LEFT * 3.4 + DOWN * 0.1
        R = 2.1
        bogi = Arc(radius=R, start_angle=210 * DEGREES, angle=-240 * DEGREES,
                   arc_center=midja, color=GRAR, stroke_width=8)
        merki = VGroup()
        for i, gildi in enumerate(range(0, 121, 20)):
            horn = (210 - 40 * i) * DEGREES
            att = np.array([np.cos(horn), np.sin(horn), 0])
            merki.add(Line(midja + att * (R - 0.25), midja + att * R, color=GRAR, stroke_width=4))
            merki.add(T(str(gildi), 22, GRAR).move_to(midja + att * (R - 0.6)))
        eining = T("km/klst", 22, GRAR).move_to(midja + DOWN * 0.9)
        nal_horn = ValueTracker(210)
        nal = always_redraw(lambda: Line(
            midja, midja + 1.3 * np.array([np.cos(nal_horn.get_value() * DEGREES),
                                            np.sin(nal_horn.get_value() * DEGREES), 0]),
            color=RAUDUR, stroke_width=7))
        midpunktur = Dot(midja, radius=0.12, color=WHITE)
        maelir = VGroup(bogi, merki, eining)
        self.play(Create(bogi), FadeIn(merki), FadeIn(eining), run_time=1.5)
        self.add(nal, midpunktur)

        self.bida("sextíu")
        self.play(nal_horn.animate.set_value(90), run_time=1.5)
        sextiu = T("60 km/klst", 40, GULUR)
        self.hlid_texti(sextiu, 2.3)
        self.play(FadeIn(sextiu, shift=LEFT * 0.3))

        self.bida("Þú hefur ekki")
        ekki = T("…en ekki í heila klukkustund!", 30, GRAR)
        self.hlid_texti(ekki, 1.2)
        self.play(FadeIn(ekki))

        self.bida("einmitt núna")
        nuna = T("Einmitt núna", 36, BLAR)
        self.hlid_texti(nuna, 0.1)
        self.play(FadeIn(nuna, scale=1.2))
        self.play(Wiggle(nal), run_time=1)

        self.bida("Hvernig er hægt")
        spurn = T("Hraði á einu\naugnabliki = ?", 40, GULUR, line_spacing=1.2)
        self.hlid_texti(spurn, -1.5)
        self.play(Write(spurn), run_time=1.5)

        self.bida("Afleiðan svarar")
        svar = T("➜ Afleiðan!", 44, GRAENN)
        self.hlid_texti(svar, -1.5)
        self.play(ReplacementTransform(spurn, svar))
        self.ljuka()
        self.remove(nal)
        self.hreinsa()

    # 3 ---------------------------------------------------------------
    def hradi(self):
        self.butur("hradi")
        fyrirsogn = T("Hvað er hraði?", 48, GULUR).to_edge(UP, buff=0.7)
        self.play(Write(fyrirsogn))

        self.bida("Hraði er")
        formula = M(r"\text{hraði}", "=", r"{\text{vegalengd}", r"\over", r"\text{tími}}", staerd=60)
        formula.shift(UP * 0.8)
        formula[0].set_color(GULUR)
        formula[2].set_color(BLAR)
        formula[4].set_color(GRAENN)
        self.play(Write(formula), run_time=2)

        self.bida("Ef þú keyrir")
        dæmi = T("Dæmi: 120 km á 2 klukkustundum", 34, GRAR).shift(DOWN * 0.8)
        self.play(FadeIn(dæmi, shift=UP * 0.2))

        self.bida("þá er hraðinn")
        reikn = M(r"\text{hraði}", "=", r"{120\text{ km}", r"\over", r"2\text{ klst}}", staerd=56).shift(DOWN * 2.2)
        reikn[2].set_color(BLAR)
        reikn[4].set_color(GRAENN)
        self.play(Write(reikn), run_time=1.5)

        self.bida("Það gerir")
        svar = M(r"=\ 60\ \text{km/klst}", staerd=56, litur=GULUR).next_to(reikn, RIGHT)
        self.play(Write(svar))
        self.play(Indicate(svar, color=GULUR))
        self.ljuka()
        self.hreinsa()

    # 4–5 -------------------------------------------------------------
    def graf_og_lina(self):
        self.butur("graf")
        hnit, heiti = self.bua_til_hnit()
        self.hnit, self.heiti = hnit, heiti
        fyrirsogn = T("Graf af ferðinni", 40, GULUR)
        self.hlid_texti(fyrirsogn, 2.9)
        self.play(FadeIn(fyrirsogn))

        self.bida("Lárétti")
        self.play(Create(hnit.x_axis), run_time=1.2)
        self.play(FadeIn(heiti[0]), Indicate(hnit.x_axis, color=BLAR))
        self.bida("lóðrétti")
        self.play(Create(hnit.y_axis), run_time=1.2)
        self.play(FadeIn(heiti[1]), Indicate(hnit.y_axis, color=BLAR))

        self.bida("Hver punktur")
        punktur = Dot(hnit.c2p(1.5, 3), color=GULUR, radius=0.11)
        strik = hnit.get_lines_to_point(hnit.c2p(1.5, 3), color=GULUR)
        self.play(FadeIn(punktur, scale=2), Create(strik))
        skyring = T("Eftir 1,5 sek\ner bíllinn kominn 3 m", 30, WHITE, line_spacing=1.2)
        self.hlid_texti(skyring, 1.3)
        self.play(FadeIn(skyring, shift=LEFT * 0.2))
        self.ljuka(0.3)

        # --- bein lína -------------------------------------------------
        self.butur("beinlina")
        self.play(FadeOut(skyring), FadeOut(fyrirsogn))
        lina = hnit.plot(lambda x: 2 * x, x_range=[0, 3.6], color=BLAR, stroke_width=5)
        heiti_lina = T("Jafn hraði ➜ bein lína", 32, BLAR)
        self.hlid_texti(heiti_lina, 2.9)
        self.play(Create(lina), FadeIn(heiti_lina), FadeOut(strik), run_time=1.8)
        self.play(punktur.animate.move_to(hnit.c2p(1, 2)))

        self.bida("Hallinn er")
        p1, p2, p3 = hnit.c2p(1, 2), hnit.c2p(2, 2), hnit.c2p(2, 4)
        lart = Line(p1, p2, color=GRAENN, stroke_width=5)
        lodr = Line(p2, p3, color=RAUDUR, stroke_width=5)
        lart_t = T("1 til hliðar", 22, GRAENN).next_to(lart, DOWN, buff=0.12)
        lodr_t = T("2 upp", 22, RAUDUR).next_to(lodr, RIGHT, buff=0.12)
        hallaform = M(r"\text{halli}", "=", r"{\text{upp}", r"\over", r"\text{til hliðar}}", staerd=48)
        hallaform[2].set_color(RAUDUR)
        hallaform[4].set_color(GRAENN)
        self.hlid_texti(hallaform, 1.4)
        self.play(Write(hallaform), run_time=1.5)
        self.bida("fer upp")
        self.play(Create(lodr), FadeIn(lodr_t))
        self.bida("til hliðar")
        self.play(Create(lart), FadeIn(lart_t))
        nidurst = M(r"=", r"{2", r"\over", r"1}", r"= 2", staerd=48).next_to(hallaform, DOWN, buff=0.35)
        nidurst[1].set_color(RAUDUR)
        nidurst[3].set_color(GRAENN)
        hradi_t = T("➜ hraðinn er 2 m á sek", 28, GULUR).next_to(nidurst, DOWN, buff=0.3)
        self.play(Write(nidurst), FadeIn(hradi_t))

        self.bida("Brött lína")
        bratt = hnit.plot(lambda x: 3.3 * x, x_range=[0, 3.6], color=RAUDUR, stroke_width=4)
        bratt_t = T("brött = hratt", 26, RAUDUR).move_to(hnit.c2p(1.2, 11.2))
        self.play(Create(bratt), FadeIn(bratt_t))
        self.bida("Flöt lína")
        flot = hnit.plot(lambda x: 0.7 * x, x_range=[0, 3.6], color=GRAENN, stroke_width=4)
        flot_t = T("flöt = hægt", 26, GRAENN).move_to(hnit.c2p(3.0, 1.0))
        self.play(Create(flot), FadeIn(flot_t))
        self.ljuka()
        self.play(*[FadeOut(m) for m in [lina, punktur, lart, lodr, lart_t, lodr_t, hallaform, nidurst,
                                           hradi_t, bratt, bratt_t, flot, flot_t, heiti_lina]])

    # 6–10 ------------------------------------------------------------
    def ferill_og_snidill(self):
        hnit = self.hnit
        f = lambda x: x ** 2

        # 6. sveigður ferill
        self.butur("ferill")
        self.bida("Hugsum okkur")
        ljos = VGroup(RoundedRectangle(corner_radius=0.15, width=0.7, height=1.7, color=GRAR, fill_opacity=0.2),
                      *[Circle(radius=0.2, color=c, fill_opacity=o).shift(UP * dy)
                        for c, o, dy in [(RAUDUR, 0.25, 0.5), (GULUR, 0.25, 0), (GRAENN, 1, -0.5)]])
        self.hlid_texti(ljos, 1.6).shift(LEFT * 1.6)
        ljos_t = T("Bíllinn eykur\nhraðann", 30, WHITE, line_spacing=1.2).next_to(ljos, RIGHT, buff=0.5)
        self.play(FadeIn(ljos), FadeIn(ljos_t))

        self.bida("sveigður ferill")
        ferill = hnit.plot(f, x_range=[0, 3.45], color=BLAR, stroke_width=5)
        self.ferill = ferill
        self.play(Create(ferill), run_time=2.5)

        self.bida("vegalengdin")
        self.play(FadeOut(ljos), FadeOut(ljos_t))
        jafna = M(r"s", "=", r"t^2", staerd=64)
        jafna[0].set_color(BLAR)
        self.hlid_texti(jafna, 2.7)
        self.play(Write(jafna))
        self.bida("Það þýðir")
        skyr = M(r"t^2 = t \cdot t", staerd=44, litur=GRAR).next_to(jafna, DOWN, buff=0.35)
        self.play(FadeIn(skyr, shift=UP * 0.2))

        tafla = VGroup()
        punktar = VGroup()
        for i, (ord_, t) in enumerate([("Eftir eina", 1), ("Eftir tvær", 2), ("eftir þrjár", 3)]):
            self.bida(ord_)
            p = Dot(hnit.c2p(t, f(t)), color=GULUR, radius=0.1)
            lin = M(rf"t = {t}\text{{ sek}}", r"\;\Rightarrow\;", rf"s = {t}^2 = {f(t)}\text{{ m}}", staerd=36)
            lin[2].set_color(GULUR)
            lin.move_to([3.9, 0.6 - 0.75 * i, 0])
            strik = hnit.get_lines_to_point(hnit.c2p(t, f(t)), color=GULUR, stroke_width=2)
            self.play(FadeIn(p, scale=2), Create(strik), FadeIn(lin, shift=LEFT * 0.2), run_time=0.9)
            tafla.add(lin)
            punktar.add(VGroup(p, strik))
        self.ljuka()

        # 7. vandinn
        self.butur("vandi")
        self.play(FadeOut(tafla), FadeOut(punktar), FadeOut(skyr))
        self.bida("flatur")
        tt = ValueTracker(0.3)
        sm_lina = always_redraw(lambda: Line(
            hnit.c2p(tt.get_value() - 0.35, f(tt.get_value()) - 0.35 * 2 * tt.get_value()),
            hnit.c2p(tt.get_value() + 0.35, f(tt.get_value()) + 0.35 * 2 * tt.get_value()),
            color=GULUR, stroke_width=5))
        self.add(sm_lina)
        self.play(tt.animate.set_value(3.2), run_time=4, rate_func=smooth)
        self.remove(sm_lina)

        self.bida("Hver er")
        P = Dot(hnit.c2p(2, 4), color=GULUR, radius=0.12)
        P_t = M(r"(2,\,4)", staerd=30, litur=GULUR).next_to(P, LEFT, buff=0.15)
        spurn = M(r"\text{Hraði þegar } t = 2\ ?", staerd=46, litur=GULUR)
        self.hlid_texti(spurn, 1.3)
        self.play(FadeIn(P, scale=2), FadeIn(P_t), Write(spurn))
        self.play(Flash(P, color=GULUR))
        self.ljuka()

        # 8. sniðill
        self.butur("snidill")
        self.play(FadeOut(spurn), FadeOut(jafna))
        self.bida("Við veljum")
        Q = Dot(hnit.c2p(3, 9), color=RAUDUR, radius=0.12)
        Q_t = M(r"(3,\,9)", staerd=30, litur=RAUDUR).next_to(Q, LEFT, buff=0.15)
        self.play(FadeIn(Q, scale=2), FadeIn(Q_t))
        self.bida("drögum")
        snid = self.lina_gegnum(hnit, 2, 4, 5, RAUDUR)
        self.play(Create(snid), run_time=1.3)
        self.bida("Slík lína")
        snid_t = T("sniðill", 34, RAUDUR)
        self.hlid_texti(snid_t, 2.9)
        self.play(Write(snid_t))
        self.bida("Frá tveimur")
        lart = DashedLine(hnit.c2p(2, 4), hnit.c2p(3, 4), color=GRAENN)
        lodr = DashedLine(hnit.c2p(3, 4), hnit.c2p(3, 9), color=GRAENN)
        lart_t = M(r"1\text{ sek}", staerd=26, litur=GRAENN).next_to(lart, DOWN, buff=0.1)
        lodr_t = M(r"5\text{ m}", staerd=26, litur=GRAENN).next_to(lodr, RIGHT, buff=0.1)
        self.play(Create(lart), FadeIn(lart_t))
        self.bida("úr fjórum")
        self.play(Create(lodr), FadeIn(lodr_t))
        medal = M(r"\text{meðalhraði}", "=", r"{9 - 4", r"\over", r"3 - 2}", "=", r"{5", r"\over", r"1}", staerd=42)
        self.hlid_texti(medal, 1.6)
        self.play(Write(medal), run_time=2)
        self.bida("Meðalhraðinn er því")
        svar = M(r"= 5\ \text{m/sek}", staerd=44, litur=GULUR).next_to(medal, DOWN, buff=0.35).align_to(medal[1], LEFT)
        self.play(Write(svar))
        self.ljuka(0.3)

        # 9. nær og nær
        self.butur("naer")
        self.bida("Hvað gerist")
        self.play(FadeOut(VGroup(lart, lodr, lart_t, lodr_t, medal, svar, Q, Q_t, snid)))
        h = ValueTracker(1.0)
        snid2 = always_redraw(lambda: self.lina_gegnum(
            hnit, 2, 4, (f(2 + h.get_value()) - 4) / h.get_value(), RAUDUR))
        Q2 = always_redraw(lambda: Dot(hnit.c2p(2 + h.get_value(), f(2 + h.get_value())),
                                       color=RAUDUR, radius=0.1))
        self.add(snid2, Q2, P)

        haus = VGroup(M(r"\text{bil } h", staerd=34, litur=GRAR), M(r"\text{meðalhraði}", staerd=34, litur=GRAR))
        haus.arrange(RIGHT, buff=1.0)
        self.hlid_texti(haus, 1.8)
        undirstrik = Line(haus.get_left() + DOWN * 0.35, haus.get_right() + DOWN * 0.35, color=GRAR)
        dalkar = [haus[0].get_center()[0], haus[1].get_center()[0]]

        def rod(i, bil, gildi):
            a = M(bil, staerd=36).move_to([dalkar[0], 1.15 - 0.6 * i, 0])
            b = M(gildi, staerd=36, litur=GULUR).move_to([dalkar[1], 1.15 - 0.6 * i, 0])
            return VGroup(a, b)

        rodir = VGroup(rod(0, "1", "5"))
        self.play(FadeIn(haus), Create(undirstrik), FadeIn(rodir[0]))
        for i, (ord_, hv, bil, gildi) in enumerate([
                ("tvo komma fimm", 0.5, "0{,}5", "4{,}5"),
                ("tvo komma einn", 0.1, "0{,}1", "4{,}1"),
                ("tvo komma núll", 0.01, "0{,}01", "4{,}01")], start=1):
            self.bida(ord_)
            r = rod(i, bil, gildi)
            self.play(h.animate.set_value(hv), run_time=1.6)
            self.play(FadeIn(r, shift=UP * 0.2), run_time=0.6)
            rodir.add(r)
        self.bida("Talan nálgast")
        nalgast = M(r"\longrightarrow\ 4", staerd=56, litur=GULUR).next_to(rodir, DOWN, buff=0.35)
        nalgast.align_to(rodir[0][1], LEFT)
        self.play(Write(nalgast))
        self.play(Circumscribe(nalgast, color=GULUR))
        self.ljuka(0.3)

        # 10. snertill
        self.butur("snertill")
        self.play(h.animate.set_value(0.0005), run_time=2)
        self.remove(snid2, Q2)
        snert = self.lina_gegnum(hnit, 2, 4, 4, GULUR)
        self.add(snert, P)
        self.play(FadeOut(VGroup(haus, undirstrik, rodir, nalgast, snid_t)))
        self.bida("Þessi lína kallast")
        snert_t = T("snertill", 36, GULUR)
        self.hlid_texti(snert_t, 2.9)
        self.play(Write(snert_t), Indicate(snert, color=WHITE))
        self.bida("Hallinn á snertlinum er")
        halli = M(r"\text{halli snertils} = 4", staerd=44)
        self.hlid_texti(halli, 1.9)
        self.play(Write(halli))
        self.bida("Bíllinn fer")
        hradi_nu = M(r"\text{hraði þegar } t=2:\ 4\ \text{m/sek}", staerd=40, litur=BLAR)
        self.hlid_texti(hradi_nu, 1.0)
        self.play(FadeIn(hradi_nu, shift=UP * 0.2))
        self.bida("Þessi tala")
        skilgr = VGroup(T("AFLEIÐA", 44, GULUR), T("= halli snertilsins", 34, WHITE)).arrange(DOWN, buff=0.25)
        rammi = SurroundingRectangle(skilgr, color=GULUR, buff=0.3, corner_radius=0.15)
        afl = VGroup(skilgr, rammi)
        self.hlid_texti(afl, -1.0)
        self.play(FadeIn(skilgr, scale=1.1), Create(rammi))
        self.ljuka()
        self.hreinsa()

    # 11 --------------------------------------------------------------
    def algebra(self):
        self.butur("algebra")
        fyrirsogn = T("Reiknum það nákvæmlega", 44, GULUR).to_edge(UP, buff=0.6)
        self.play(Write(fyrirsogn))
        self.bida("Köllum")
        h_t = M(r"h = \text{lítið bil}", staerd=40, litur=BLAR).next_to(fyrirsogn, DOWN, buff=0.4)
        self.play(FadeIn(h_t))
        self.bida("Seinni punkturinn")
        lina1 = M(r"\text{seinni tími} = 2 + h", staerd=40).next_to(h_t, DOWN, buff=0.35)
        self.play(Write(lina1))
        self.bida("Þar er vegalengdin")
        lina2 = M(r"s = (2+h)^2", staerd=40).next_to(lina1, DOWN, buff=0.3)
        self.play(Write(lina2))
        self.bida("Ef við margföldum")
        lina3 = M(r"(2+h)^2", "=", r"(2+h)(2+h)", "=", r"4 + 4h + h^2", staerd=40).next_to(lina2, DOWN, buff=0.3)
        lina3[4].set_color(GULUR)
        self.play(Write(lina3), run_time=2.5)

        self.bida("Við drögum")
        lina4 = M(r"\text{meðalhraði}", "=", r"{4 + 4h + h^2 - 4", r"\over", r"h}", "=", r"{4h + h^2", r"\over", "h}",
                  staerd=40).next_to(lina3, DOWN, buff=0.35)
        self.play(Write(lina4), run_time=2.5)
        self.bida("Þá stendur")
        lina5 = M(r"= 4 + h", staerd=48, litur=GULUR).next_to(lina4, RIGHT, buff=0.2)
        self.play(Write(lina5))
        self.bida("Ef há verður")
        lina6 = M(r"h \to 0", r"\quad\Longrightarrow\quad", r"4 + h \;\to\; 4", staerd=48)
        lina6.next_to(lina4, DOWN, buff=0.4).set_x(0)
        lina6[2].set_color(GULUR)
        self.play(Write(lina6), run_time=1.5)
        self.bida("nákvæmlega")
        self.play(Circumscribe(lina6[2], color=GULUR), run_time=1.5)
        self.ljuka()
        self.hreinsa()

    # 12 --------------------------------------------------------------
    def almennt(self):
        self.butur("almennt")
        hnit, heiti = self.bua_til_hnit()
        ferill = hnit.plot(lambda x: x ** 2, x_range=[0, 3.45], color=BLAR, stroke_width=5)
        self.play(FadeIn(hnit), FadeIn(heiti), Create(ferill), run_time=1.5)
        t = ValueTracker(0.5)
        snert = always_redraw(lambda: self.lina_gegnum(hnit, t.get_value(), t.get_value() ** 2,
                                                       2 * t.get_value(), GULUR, 4))
        punktur = always_redraw(lambda: Dot(hnit.c2p(t.get_value(), t.get_value() ** 2), color=GULUR, radius=0.1))
        self.add(snert, punktur)
        self.play(t.animate.set_value(3.2), run_time=3, rate_func=there_and_back)

        self.bida("tveir sinnum")
        regla = M(r"\text{hraði} = 2t", staerd=56, litur=GULUR)
        self.hlid_texti(regla, 2.6)
        self.play(Write(regla))

        tafla = VGroup()
        for i, (ord_, tv) in enumerate([("Eftir eina", 1), ("Eftir tvær", 2), ("Eftir þrjár", 3)]):
            self.bida(ord_)
            self.play(t.animate.set_value(tv), run_time=0.8)
            lin = M(rf"t = {tv}:", rf"\quad 2 \cdot {tv} = {2 * tv}", staerd=38).move_to([3.9, 1.3 - 0.65 * i, 0])
            lin[1].set_color(GULUR)
            self.play(FadeIn(lin, shift=LEFT * 0.2), run_time=0.5)
            tafla.add(lin)

        self.bida("Við segjum")
        nidurst = M(r"\text{afleiðan af } t^2 \text{ er } 2t", staerd=42)
        self.hlid_texti(nidurst, -1.0)
        rammi = SurroundingRectangle(nidurst, color=GULUR, buff=0.25, corner_radius=0.12)
        self.play(Write(nidurst), Create(rammi))
        self.ljuka()
        self.remove(snert, punktur)
        self.hreinsa()

    # 13 --------------------------------------------------------------
    def samantekt(self):
        self.butur("samantekt")
        fyrirsogn = T("Samantekt", 52, GULUR).to_edge(UP, buff=0.6)
        self.play(Write(fyrirsogn))
        atridi = [
            ("Eitt:", "1.  Halli = upp ÷ til hliðar", BLAR),
            ("Tvö:", "2.  Færum tvo punkta sífellt nær hvor öðrum", RAUDUR),
            ("Þrjú:", "3.  Hallinn sem við nálgumst er afleiðan", GULUR),
        ]
        hlutir = VGroup()
        for i, (ord_, texti, litur) in enumerate(atridi):
            self.bida(ord_)
            lin = T(texti, 32, litur).move_to([0, 2.0 - 0.8 * i, 0]).to_edge(LEFT, buff=1.3)
            self.play(FadeIn(lin, shift=RIGHT * 0.3))
            hlutir.add(lin)
        self.bida("Hún segir")
        merking = T("Afleiðan = hversu hratt eitthvað breytist\ná einu augnabliki", 32, WHITE,
                    line_spacing=1.2).shift(DOWN * 0.95)
        self.play(FadeIn(merking))
        self.bida("Afleiður eru notaðar")
        svid = VGroup(*[T(s, 28, c) for s, c in [("eðlisfræði", BLAR), ("hagfræði", GRAENN),
                                                     ("læknisfræði", RAUDUR), ("gervigreind", FJOLUBLAR)]])
        svid.arrange(RIGHT, buff=0.7).shift(DOWN * 2.45)
        for s in svid:
            self.play(FadeIn(s, shift=UP * 0.2), run_time=0.5)
        self.bida("Takk fyrir")
        self.play(*[FadeOut(m) for m in self.mobjects], run_time=0.6)
        takk = T("Takk fyrir að horfa!", 60, GULUR)
        self.play(Write(takk))
        self.ljuka(1.5)
