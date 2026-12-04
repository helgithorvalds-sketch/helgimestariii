#!/usr/bin/env python3
"""Setur saman upplestrarmyndband úr bók: hreyfðar myndir bókarinnar vinstra
megin, textinn hægra megin með merkipenna sem fylgir hverju orði í upplestri.

Hver rammi er teiknaður hér (numpy + PIL) og sendur beint í ffmpeg, svo öll
hreyfing er stýrð: hægur aðdráttur, talnahús sem birtast dálk fyrir dálk á
orðinu sem nefnir þau, myndavél sem ferðast um skýringarsíðuna og mjúkar
blaðsíðuskiptingar á hvítum pappír.

    python3 tools/samsetja_myndband.py --bok books/dundurstrakurinn \
        --efni utkoma/myndband/efni --ut utkoma/myndband

`efni` geymir hreyfiklippin (k03.mp4 …), myndir bókarinnar (bls-6b.png …),
kápuna (forsida.png) og skýringarsíðuna (bls-32.png). Efnið er höfundarréttar-
varið og á ekki heima í git; það fer í utkoma/ sem er í .gitignore.

Ekkert hér kallar á greidda þjónustu: aðeins ffmpeg og staðbundin vinnsla.
"""
import argparse
import json
import math
import os
import subprocess
import sys
import wave
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------- útlit
W, H, FPS = 1920, 1080, 24
HRADI = 0.85                      # upplestur hægður (atempo)
PAPPIR = (255, 255, 255)
BLEK = (36, 33, 41)
DAUFT = (150, 146, 140)
MERKI = (255, 216, 98)           # gulur merkipenni
RAUTT = (206, 38, 58)            # Dúndur-rautt fyrir titil
MYNDBOX = (40, 40, 1140, 1040)   # x0, y0, x1, y1
TX0, TX1 = 1210, 1860            # textaspjald
LETUR_STAERD, LINUHAED, MAX_LINUR = 54, 86, 10
INN, MILLI, UT = 1.4, 1.0, 1.8   # þögn fyrir, milli og eftir setningar (sek.)
FADE_INN, FADE_UT = 0.5, 0.6
LITAD_DAUFT = 0.36               # styrkur setninga sem ekki er verið að lesa

LETUR = {
    "venjulegt": "Literata:style=Regular",
    "feitt": "Literata:style=SemiBold",
}

# Aukamyndir neðst á síðu: talnahús birtast dálk fyrir dálk.
# kveikjur: (setning á síðunni, orðið sem kveikir á dálkinum)
BOND = {
    6: dict(mynd="bls-6b.png", skil=None, haed=330, kveikjur=[(5, "letrið")]),
    11: dict(mynd="bls-11b.png", skil=[85], haed=250, kveikjur=[(4, "tug"), (5, "bréf")]),
    16: dict(mynd="bls-16b.png", skil=[100, 184], haed=260,
             kveikjur=[(0, "poka"), (2, "búnt"), (2, "bréf")]),
    20: dict(mynd="bls-20b.png", skil=[82, 149, 221], haed=260,
             kveikjur=[(2, "ruslapoka"), (3, "bréfpokar"), (3, "búnt"), (3, "bréf")]),
    22: dict(mynd="bls-22b.png", skil=None, haed=330, kveikjur=[(0, "hann")]),
    25: dict(mynd="bls-25b.png", skil=[86, 152, 224], haed=260,
             kveikjur=[(2, "ruslapokar"), (2, "bréfpokar"), (2, "búnt"), (2, "bréf")]),
}
# Hámarkslengd klipps (sek.) þar sem gervigreindin fer að víkja frá myndinni.
KLIPP_MAX = {28: 7.0}

# Skýringarsíðan: myndavélin fer á þann hluta síðunnar sem lesið er um.
# Hlutföll af síðunni (x0, y0, x1, y1); lykill = númer setningar.
SKYRING = {
    "sida": 32,
    "mynd": "bls-32.png",
    "heild": (0.0, 0.0, 1.0, 1.0),
    "stadir": {
        0: (0.03, 0.12, 0.93, 0.25), 1: (0.03, 0.12, 0.93, 0.25),
        2: (0.03, 0.235, 0.93, 0.365), 3: (0.03, 0.235, 0.93, 0.365),
        4: (0.03, 0.35, 0.93, 0.48), 5: (0.03, 0.35, 0.93, 0.48),
        6: (0.03, 0.46, 0.97, 0.95),
        7: (0.25, 0.52, 0.95, 0.74),
        8: (0.03, 0.72, 0.97, 0.94),
    },
}


def fc(nafn):
    return subprocess.run(["fc-match", "-f", "%{file}", nafn], capture_output=True,
                          text=True, check=True).stdout


def ease(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def ease_ut(x):  # hraðar í byrjun, mjúk lending
    x = min(1.0, max(0.0, x))
    return 1 - (1 - x) ** 3


def hreint(ord_):
    return ord_.strip("„“\"',.:;!?…–-()").lower()


# ---------------------------------------------------------------- hljóð
def hljod_setningar(bok_mappa, setning, vinnsla):
    """Hægir á setningu og skilar int16 sýnum (44,1 kHz, mónó)."""
    inn = os.path.join(bok_mappa, setning["hljod"])
    ut = os.path.join(vinnsla, "hljod", os.path.basename(inn).replace(".mp3", ".wav"))
    if not os.path.exists(ut):
        os.makedirs(os.path.dirname(ut), exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", inn, "-af", f"atempo={HRADI}",
                        "-ar", "44100", "-ac", "1", ut], check=True)
    with wave.open(ut) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)


def vista_wav(slod, synin):
    with wave.open(slod, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(44100)
        w.writeframes(synin.astype(np.int16).tobytes())


# ---------------------------------------------------------------- texti
class Textaspjald:
    """Raðar setningum blaðsíðu í línur og skjái og teiknar þær sem grímur."""

    def __init__(self, setningar, letur, bls_nr, letur_lítið):
        self.breidd = TX1 - TX0
        self.letur = letur
        bil = letur.getlength(" ")
        linur = []          # (setning, [(orð, x)], er_ny_malsgrein)
        for si, s in enumerate(setningar):
            x, lina = 0.0, []
            for oi, o in enumerate(s["ord"]):
                lengd = letur.getlength(o["t"])
                if lina and x + lengd > self.breidd:
                    linur.append((si, lina))
                    x, lina = 0.0, []
                lina.append((oi, x, lengd))
                x += lengd + bil
            linur.append((si, lina))
        # skipta í skjái eftir heilum setningum
        self.skjair = []
        nuv, nuv_linur = [], 0
        for si in range(len(setningar)):
            n = sum(1 for l in linur if l[0] == si)
            if nuv and nuv_linur + n > MAX_LINUR:
                self.skjair.append(nuv)
                nuv, nuv_linur = [], 0
            nuv.append(si)
            nuv_linur += n
        self.skjair.append(nuv)
        self.skjar_setningar = {si: k for k, ss in enumerate(self.skjair) for si in ss}

        # teikna grímu fyrir hverja setningu + staðsetning hvers orðs
        self.grimur = {}
        self.ordbox = {}
        for k, ss in enumerate(self.skjair):
            mal = [setningar[si].get("malsgrein", 0) for si in ss]
            # bil milli málsgreina
            y_list, y = [], 0.0
            for j, si in enumerate(ss):
                if j and mal[j] != mal[j - 1]:
                    y += LINUHAED * 0.45
                y_list.append(y)
                y += LINUHAED * sum(1 for l in linur if l[0] == si)
            haed = y
            y0 = (H - haed) / 2 - 10
            for j, si in enumerate(ss):
                img = Image.new("L", (self.breidd, H), 0)
                d = ImageDraw.Draw(img)
                yy = y0 + y_list[j]
                for (sj, lina) in [l for l in linur if l[0] == si]:
                    for oi, x, lengd in lina:
                        d.text((x, yy), setningar[si]["ord"][oi]["t"], font=letur, fill=255)
                        self.ordbox[(si, oi)] = (x, yy, lengd)
                    yy += LINUHAED
                self.grimur[si] = np.asarray(img, dtype=np.float32) / 255.0
        # blaðsíðutal
        img = Image.new("L", (self.breidd, H), 0)
        ImageDraw.Draw(img).text((self.breidd, H - 70), str(bls_nr), font=letur_lítið,
                                 fill=255, anchor="ra")
        self.bls_grima = np.asarray(img, dtype=np.float32) / 255.0 * 0.55
        self.asc = letur.getbbox("Íg")[1]


# ---------------------------------------------------------------- myndir
def passa(st, box):
    """Stærð sem passar inn í box án þess að skera."""
    w, h = st
    bw, bh = box
    s = min(bw / w, bh / h)
    return int(round(w * s / 2) * 2), int(round(h * s / 2) * 2)


class KlippLesari:
    def __init__(self, slod, staerd, max_sek):
        w, h = staerd
        self.st = staerd
        sia = f"setpts=PTS/{HRADI},framerate=fps={FPS},scale={w}:{h}:flags=lanczos"
        cmd = ["ffmpeg", "-v", "error"]
        if max_sek:
            cmd += ["-t", str(max_sek)]
        cmd += ["-i", slod, "-vf", sia, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
        self.p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
        self.n = w * h * 3

    def naesti(self):
        b = self.p.stdout.read(self.n)
        if len(b) < self.n:
            self.p.stdout.close()
            self.p.wait()
            return None
        return np.frombuffer(b, dtype=np.uint8).reshape(self.st[1], self.st[0], 3)


def klipp_lengd(slod, max_sek):
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                              "-of", "csv=p=0", slod], capture_output=True, text=True).stdout)
    if max_sek:
        d = min(d, max_sek)
    return d / HRADI


class Myndraed:
    """Hreyfiklipp í kassa: spilast, staldrar við á síðasta ramma, spilast
    aftur með mjúkri yfirblöndun ef síðan er löng. Hægur aðdráttur allan tímann."""

    def __init__(self, slod, box, N, attir, max_sek=None):
        self.slod, self.max = slod, max_sek
        w, h = self._vidd()
        bw, bh = box[2] - box[0], box[3] - box[1]
        self.fit = passa((w, h), (bw, bh))
        self.ZOOM = 1.06
        self.stor = (int(self.fit[0] * self.ZOOM) // 2 * 2, int(self.fit[1] * self.ZOOM) // 2 * 2)
        self.x = box[0] + (bw - self.fit[0]) // 2
        self.y = box[1] + (bh - self.fit[1]) // 2
        self.N = N
        self.attir = attir
        C = int(klipp_lengd(slod, max_sek) * FPS)
        if N > 2 * C + 8 * FPS:
            self.byrjanir = [0, N - C - int(2.5 * FPS)]
        else:
            self.byrjanir = [0]
        self.XF = int(0.9 * FPS)

    def _vidd(self):
        o = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                            "stream=width,height", "-of", "csv=p=0", self.slod],
                           capture_output=True, text=True).stdout.strip().split(",")
        return int(o[0]), int(o[1])

    def rammar(self):
        lesari, sidast, fra, xf = None, None, None, 0
        for i in range(self.N):
            if i in self.byrjanir:
                lesari = KlippLesari(self.slod, self.stor, self.max)
                fra, xf = (sidast if i else None), 0
            nyr = lesari.naesti() if lesari else None
            if nyr is None:
                lesari = None
                nyr = sidast
            if fra is not None and xf < self.XF:
                a = ease(xf / self.XF)
                nyr = (fra.astype(np.float32) * (1 - a) + nyr.astype(np.float32) * a).astype(np.uint8)
                xf += 1
            sidast = nyr
            # hægur aðdráttur (inn á sléttum síðum, út á oddatölusíðum)
            t = i / max(1, self.N - 1)
            z = 1 + (self.ZOOM - 1) * (ease(t) if self.attir > 0 else 1 - ease(t))
            sw, sh = self.stor
            cw, ch = sw / z, sh / z
            cx, cy = sw / 2, sh / 2 - (sh - ch) * 0.15
            img = Image.fromarray(nyr).resize(self.fit, Image.BICUBIC,
                                              box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))
            yield np.asarray(img)


class Band:
    """Talnahús (eða önnur aukamynd) neðst í myndkassanum, dálkar birtast á kveikjum."""

    def __init__(self, efni, stilling, box, kveikjutimar):
        src = Image.open(os.path.join(efni, stilling["mynd"])).convert("RGB")
        haed = stilling["haed"]
        s = haed / src.height
        breidd = int(src.width * s)
        if breidd > box[2] - box[0]:
            breidd = box[2] - box[0]
            s = breidd / src.width
            haed = int(src.height * s)
        stor = src.resize((breidd, haed), Image.LANCZOS)
        from PIL import ImageFilter
        stor = stor.filter(ImageFilter.UnsharpMask(radius=1.6, percent=60, threshold=2))
        self.x0 = box[0] + (box[2] - box[0] - breidd) // 2
        self.y0 = box[3] - haed
        skil = [0] + [int(x * s) for x in (stilling["skil"] or [])] + [breidd]
        self.dalkar = []
        for j in range(len(skil) - 1):
            a, b = skil[j], skil[j + 1]
            self.dalkar.append((a, np.asarray(stor.crop((a, 0, b, haed)), dtype=np.float32)))
        self.timar = kveikjutimar
        self.heill = stilling["skil"] is None

    def teikna(self, ramma, t):
        for (a, mynd), T in zip(self.dalkar, self.timar):
            p = (t - T) / 0.55
            if p <= 0:
                continue
            al = ease_ut(p)
            h, w, _ = mynd.shape
            dy = int(round((1 - al) * 28))
            if self.heill:  # heil mynd: lítill skölunarstökkur
                sc = 0.9 + 0.1 * ease_ut(p)
                if sc < 0.999:
                    img = Image.fromarray(mynd.astype(np.uint8)).resize(
                        (max(2, int(w * sc)), max(2, int(h * sc))), Image.BICUBIC)
                    m = np.asarray(img, dtype=np.float32)
                    hh, ww, _ = m.shape
                    x = self.x0 + a + (w - ww) // 2
                    y = self.y0 + (h - hh) // 2
                else:
                    m, hh, ww, x, y = mynd, h, w, self.x0 + a, self.y0
            else:
                m, hh, ww, x, y = mynd, h, w, self.x0 + a, self.y0 + dy
            svaedi = ramma[y:y + hh, x:x + ww].astype(np.float32)
            ramma[y:y + hh, x:x + ww] = (svaedi * (1 - al) + m * al).astype(np.uint8)


class Myndavel:
    """Fer um hárri upplausnarmynd af síðu; stöðvar á svæðum eftir tíma."""

    def __init__(self, slod, box, lyklar, N):
        src = Image.open(slod).convert("RGB")
        # spássía svo að myndavélin megi fara út fyrir síðuna
        p = int(src.width * 0.35)
        self.src = Image.new("RGB", (src.width + 2 * p, src.height + 2 * p), PAPPIR)
        self.src.paste(src, (p, p))
        self.p, self.sw, self.sh = p, src.width, src.height
        self.box = box
        self.bw, self.bh = box[2] - box[0], box[3] - box[1]
        self.lyklar = lyklar  # [(t, (x0,y0,x1,y1) hlutföll)]
        self.N = N

    def _rammi(self, r):
        x0, y0, x1, y1 = r
        cx = self.p + (x0 + x1) / 2 * self.sw
        cy = self.p + (y0 + y1) / 2 * self.sh
        w = (x1 - x0) * self.sw * 1.08
        h = (y1 - y0) * self.sh * 1.08
        hlutf = self.bw / self.bh
        if w / h > hlutf:
            h = w / hlutf
        else:
            w = h * hlutf
        return cx, cy, math.log(w)

    def rammar(self):
        punktar = [(t, self._rammi(r)) for t, r in self.lyklar]
        hlutf = self.bw / self.bh
        for i in range(self.N):
            t = i / FPS
            nu = punktar[0][1]
            for j in range(1, len(punktar)):
                t0, a = punktar[j - 1]
                t1, b = punktar[j]
                if t >= t1:
                    nu = b
                    continue
                # ferðin tekur 1,3 sek. og byrjar á lyklinum t1 - 1,3
                p = ease((t - (t1 - 1.3)) / 1.3)
                nu = tuple(a[k] + (b[k] - a[k]) * p for k in range(3))
                break
            cx, cy, lw = nu
            w = math.exp(lw)
            h = w / hlutf
            img = self.src.resize((self.bw, self.bh), Image.BICUBIC,
                                  box=(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2))
            yield np.asarray(img)


# ---------------------------------------------------------------- síða
def ffmpeg_ut(slod, threads):
    return subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
         "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17",
         "-tune", "animation", "-pix_fmt", "yuv420p", "-threads", str(threads), slod],
        stdin=subprocess.PIPE)


def sida(verk):
    """Teiknar eina blaðsíðu í myndskrá; skilar slóð."""
    (bok_mappa, efni, vinnsla, bls, numer, threads) = verk
    nr = bls["nr"]
    ut = os.path.join(vinnsla, f"sida-{nr:02d}.mp4")
    setningar = []
    for mi, kafli in enumerate(bls["kaflar"]):
        for s in kafli:
            setningar.append(dict(s, malsgrein=mi))

    # hljóð og tímalína
    synin = [np.zeros(int(INN * 44100), np.int16)]
    timar = []
    t = INN
    for j, s in enumerate(setningar):
        a = hljod_setningar(bok_mappa, s, vinnsla)
        lengd = len(a) / 44100
        timar.append((t, t + lengd))
        synin.append(a)
        t += lengd
        synin.append(np.zeros(int((MILLI if j < len(setningar) - 1 else UT) * 44100), np.int16))
        t += MILLI if j < len(setningar) - 1 else UT
    N = int(round(t * FPS))
    allt = np.concatenate(synin)
    allt = np.pad(allt, (0, max(0, int(N / FPS * 44100) - len(allt))))[: int(N / FPS * 44100)]
    vista_wav(os.path.join(vinnsla, f"sida-{nr:02d}.wav"), allt)
    if os.path.exists(ut) and os.path.getmtime(ut) > os.path.getmtime(__file__):
        return ut

    def ordtimi(si, oi):
        return timar[si][0] + setningar[si]["ord"][oi]["fra"] / HRADI

    letur = ImageFont.truetype(fc(LETUR["venjulegt"]), LETUR_STAERD)
    litid = ImageFont.truetype(fc(LETUR["venjulegt"]), 28)
    spjald = Textaspjald(setningar, letur, numer, litid)

    # myndir
    box = MYNDBOX
    band = None
    if nr in BOND:
        st = BOND[nr]
        kv = []
        for si, ord_ in st["kveikjur"]:
            oi = next(i for i, o in enumerate(setningar[si]["ord"]) if hreint(o["t"]) == ord_)
            kv.append(ordtimi(si, oi) - 0.1)
        band = Band(efni, st, box, kv)
        box = (box[0], box[1], box[2], band.y0 - 30)
    if nr == SKYRING["sida"]:
        lyklar = [(0.0, SKYRING["heild"])]
        for si, r in sorted(SKYRING["stadir"].items()):
            lyklar.append((timar[si][0] + 0.2, r))
        lyklar.append((N / FPS - 0.6, SKYRING["heild"]))
        raed = Myndavel(os.path.join(efni, SKYRING["mynd"]), box, lyklar, N).rammar()
        rx, ry = box[0], box[1]
    else:
        m = Myndraed(os.path.join(efni, f"k{nr:02d}.mp4"), box, N,
                     1 if nr % 2 == 0 else -1, KLIPP_MAX.get(nr))
        raed = m.rammar()
        rx, ry = m.x, m.y

    # skjáskipti innan síðu
    skipti = [0.0] + [timar[ss[0]][0] - 0.45 for ss in spjald.skjair[1:]] + [1e9]

    def skjar_styrkur(k, t):
        on, off = skipti[k], skipti[k + 1]
        a = 1.0 if k == 0 else ease((t - on) / 0.35)
        b = ease((off - t) / 0.4) if off < 1e8 else 1.0
        return min(a, b)

    def nuverandi(t):
        si = 0
        for j, (a, _) in enumerate(timar):
            if t >= a - 0.25:
                si = j
        return si

    pappir = np.full((H, W, 3), 255, np.uint8)
    blek = np.array(BLEK, np.float32)
    ff = ffmpeg_ut(ut, threads)
    sid_styrkur = {si: (1.0 if si == 0 else LITAD_DAUFT) for si in range(len(setningar))}
    merki, synt = None, None
    for i, mynd in enumerate(raed):
        t = i / FPS
        ramma = pappir.copy()
        ramma[ry:ry + mynd.shape[0], rx:rx + mynd.shape[1]] = mynd
        if band:
            band.teikna(ramma, t)

        # --- textaspjald
        spj = Image.new("RGB", (TX1 - TX0, H), PAPPIR)
        d = ImageDraw.Draw(spj)
        si_nu = nuverandi(t)
        # merkipenni undir orðinu sem verið er að lesa
        s0, s1 = timar[si_nu]
        ordin = setningar[si_nu]["ord"]
        oi_nu = None
        for oi in range(len(ordin)):
            if t >= ordtimi(si_nu, oi) - 0.04:
                oi_nu = oi
        if oi_nu is not None and t <= s1 + 0.35 and skjar_styrkur(spjald.skjar_setningar[si_nu], t) > 0.5:
            lykill = (si_nu, oi_nu)
            if merki is None or merki["lykill"] != lykill:
                x, y, lengd = spjald.ordbox[lykill]
                merki = {
                    "lykill": lykill,
                    # penninn rennur frá fyrra orði í sömu setningu
                    "fra": synt if (merki and merki["lykill"][0] == si_nu) else None,
                    "til": (x - 7, y + spjald.asc - 6, x + lengd + 7, y + LINUHAED - 14),
                    "byrjun": ordtimi(si_nu, oi_nu) - 0.04,
                }
            p = ease_ut((t - merki["byrjun"]) / 0.16)
            fra, til = merki["fra"], merki["til"]
            rect = tuple(fra[k] + (til[k] - fra[k]) * p for k in range(4)) if fra else til
            synt = rect
            fade = max(0.0, min(1.0, (t - (s0 - 0.04)) / 0.15, (s1 + 0.35 - t) / 0.2))
            litur = tuple(int(255 + (c - 255) * fade) for c in MERKI)
            d.rounded_rectangle(rect, radius=10, fill=litur)
        else:
            merki = None

        # styrkur setninga færist mjúklega
        M = spjald.bls_grima.copy()
        for si, grima in spjald.grimur.items():
            mark = 1.0 if si == si_nu else LITAD_DAUFT
            sid_styrkur[si] += (mark - sid_styrkur[si]) * 0.22
            k = spjald.skjar_setningar[si]
            st = sid_styrkur[si] * skjar_styrkur(k, t)
            if st > 0.002:
                M = np.maximum(M, grima * st)
        spj = np.asarray(spj, dtype=np.float32)
        spj = spj * (1 - M[..., None]) + blek * M[..., None]
        ramma[:, TX0:TX1] = spj.astype(np.uint8)

        # blaðsíðuskipti: dofnar inn og út á hvítan pappír
        f = min(1.0, t / FADE_INN, (N / FPS - t) / FADE_UT)
        if f < 1.0:
            f = ease(max(0.0, f))
            ramma = (ramma.astype(np.float32) * f + 255 * (1 - f)).astype(np.uint8)
        ff.stdin.write(ramma.tobytes())
        if i >= N - 1:
            break
    ff.stdin.close()
    ff.wait()
    return ut


# ---------------------------------------------------------------- titill/endir
def hofundalinur(bok):
    linur = bok["hofundar"].split(". ")
    if ":" not in linur[0]:
        linur[0] = "Texti: " + linur[0]
    return linur


def titilsida(verk):
    (bok, efni, vinnsla, threads) = verk
    ut = os.path.join(vinnsla, "sida-00.mp4")
    N = int(7.5 * FPS)
    vista_wav(os.path.join(vinnsla, "sida-00.wav"), np.zeros(int(N / FPS * 44100), np.int16))
    if os.path.exists(ut) and os.path.getmtime(ut) > os.path.getmtime(__file__):
        return ut
    kapa = Image.open(os.path.join(efni, "forsida.png")).convert("RGB")
    box = MYNDBOX
    fit = passa(kapa.size, (box[2] - box[0], box[3] - box[1]))
    stor = kapa.resize((int(fit[0] * 1.08), int(fit[1] * 1.08)), Image.LANCZOS)
    x = box[0] + (box[2] - box[0] - fit[0]) // 2
    y = box[1] + (box[3] - box[1] - fit[1]) // 2
    # titillinn fyllir spjaldið án þess að skerast
    staerd = 96
    while ImageFont.truetype(fc(LETUR["feitt"]), staerd).getlength(bok["titill"]) > TX1 - TX0 - 30:
        staerd -= 2
    feitt = ImageFont.truetype(fc(LETUR["feitt"]), staerd)
    venj = ImageFont.truetype(fc(LETUR["venjulegt"]), 50)
    litid = ImageFont.truetype(fc(LETUR["venjulegt"]), 26)
    titill = bok["titill"]
    breidd = TX1 - TX0
    tw = feitt.getlength(titill)
    tx = (breidd - tw) / 2
    hofundar = hofundalinur(bok)
    ff = ffmpeg_ut(ut, threads)
    for i in range(N):
        t = i / FPS
        ramma = np.full((H, W, 3), 255, np.uint8)
        z = 1 + 0.08 * ease(t / (N / FPS))      # hægur aðdráttur inn á kápuna
        cw, ch = stor.width / z, stor.height / z
        cx, cy = stor.width / 2, stor.height / 2
        img = stor.resize(fit, Image.BICUBIC, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))
        ramma[y:y + fit[1], x:x + fit[0]] = np.asarray(img)
        spj = Image.new("RGB", (breidd, H), PAPPIR)
        d = ImageDraw.Draw(spj)
        # stafirnir detta inn einn af öðrum (dúndur!)
        grunn = 430
        for j, stafur in enumerate(titill):
            p = (t - 0.6 - j * 0.055) / 0.5
            if p <= 0:
                continue
            a = ease_ut(p)
            hopp = -abs(math.sin(min(1, p) * math.pi)) * 26 * (1 - min(1, p))
            sx = tx + feitt.getlength(titill[:j])
            sy = grunn - (1 - a) * 60 + hopp
            lit = tuple(int(255 + (c - 255) * a) for c in RAUTT)
            d.text((sx, sy), stafur, font=feitt, fill=lit)
        a = ease((t - 2.0) / 0.8)
        lit = tuple(int(255 + (c - 255) * a) for c in BLEK)
        d.text((breidd / 2, grunn + 140 + (1 - a) * 16), bok["undirtitill"], font=venj, fill=lit, anchor="mt")
        a = ease((t - 2.9) / 0.8)
        lit = tuple(int(255 + (c - 255) * a) for c in DAUFT)
        yy = grunn + 260
        for lina in hofundar:
            d.text((breidd / 2, yy), lina.rstrip(".") + ".", font=litid, fill=lit, anchor="mt")
            yy += 40
        ramma[:, TX0:TX1] = np.asarray(spj)
        f = min(1.0, (N / FPS - t) / FADE_UT, t / 0.4)
        if f < 1.0:
            f = ease(max(0.0, f))
            ramma = (ramma.astype(np.float32) * f + 255 * (1 - f)).astype(np.uint8)
        ff.stdin.write(ramma.tobytes())
    ff.stdin.close()
    ff.wait()
    return ut


def endasida(verk):
    (bok, efni, vinnsla, threads) = verk
    ut = os.path.join(vinnsla, "sida-99.mp4")
    N = int(6 * FPS)
    vista_wav(os.path.join(vinnsla, "sida-99.wav"), np.zeros(int(N / FPS * 44100), np.int16))
    if os.path.exists(ut) and os.path.getmtime(ut) > os.path.getmtime(__file__):
        return ut
    feitt = ImageFont.truetype(fc(LETUR["feitt"]), 96)
    litid = ImageFont.truetype(fc(LETUR["venjulegt"]), 26)
    linur = [bok["titill"] + " – " + bok["undirtitill"]] + hofundalinur(bok) + [
        "Upplestur: íslensk gervirödd. Hreyfing: unnin út frá myndum bókarinnar."]
    ff = ffmpeg_ut(ut, threads)
    for i in range(N):
        t = i / FPS
        img = Image.new("RGB", (W, H), PAPPIR)
        d = ImageDraw.Draw(img)
        a = ease((t - 0.3) / 0.9)
        d.text((W / 2, 400 + (1 - a) * 20), "Endir", font=feitt,
               fill=tuple(int(255 + (c - 255) * a) for c in RAUTT), anchor="mm")
        a = ease((t - 1.2) / 0.9)
        yy = 560
        for lina in linur:
            d.text((W / 2, yy), lina.rstrip(".") + ".", font=litid,
                   fill=tuple(int(255 + (c - 255) * a) for c in DAUFT), anchor="mt")
            yy += 42
        r = np.asarray(img)
        f = min(1.0, (N / FPS - t) / 1.0)
        if f < 1.0:
            f = ease(max(0.0, f))
            r = (r.astype(np.float32) * f + 255 * (1 - f)).astype(np.uint8)
        ff.stdin.write(r.tobytes())
    ff.stdin.close()
    ff.wait()
    return ut


# ---------------------------------------------------------------- allt
def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--bok", required=True)
    ap.add_argument("--efni", required=True)
    ap.add_argument("--ut", required=True)
    ap.add_argument("--sidur", help="aðeins þessar síður, t.d. 16,25 (til prófunar)")
    ap.add_argument("--samhlida", type=int, default=2)
    a = ap.parse_args()
    bok = json.load(open(os.path.join(a.bok, "bok.json")))
    vinnsla = os.path.join(a.ut, "vinnsla")
    os.makedirs(vinnsla, exist_ok=True)
    threads = max(1, (os.cpu_count() or 2) // a.samhlida)
    sidur = bok["bls"]
    if a.sidur:
        vild = {int(x) for x in a.sidur.split(",")}
        sidur = [b for b in sidur if b["nr"] in vild]
    verk = [(a.bok, a.efni, vinnsla, b, b["nr"], threads) for b in sidur]
    with ProcessPoolExecutor(a.samhlida) as ex:
        framtid = []
        if not a.sidur:
            framtid.append(ex.submit(titilsida, (bok, a.efni, vinnsla, threads)))
            framtid.append(ex.submit(endasida, (bok, a.efni, vinnsla, threads)))
        framtid += [ex.submit(sida, v) for v in verk]
        for f in framtid:
            print("tilbúið:", f.result(), flush=True)
    if a.sidur:
        return
    rod = ["00"] + [f"{b['nr']:02d}" for b in bok["bls"]] + ["99"]
    with open(os.path.join(vinnsla, "listi.txt"), "w") as f:
        for r in rod:
            f.write(f"file 'sida-{r}.mp4'\n")
    hljod = np.concatenate([np.frombuffer(wave.open(os.path.join(vinnsla, f"sida-{r}.wav")).readframes(10 ** 9),
                                          np.int16) for r in rod])
    vista_wav(os.path.join(vinnsla, "allt.wav"), hljod)
    nafn = os.path.join(a.ut, os.path.basename(a.bok.rstrip("/")) + ".mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i",
                    os.path.join(vinnsla, "listi.txt"), "-i", os.path.join(vinnsla, "allt.wav"),
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
                    "-movflags", "+faststart", nafn], check=True)
    print("Myndband:", nafn)


if __name__ == "__main__":
    sys.exit(main())
