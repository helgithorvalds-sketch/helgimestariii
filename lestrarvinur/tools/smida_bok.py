#!/usr/bin/env python3
"""Smíðar lesbók fyrir Lestrarvin úr texti.txt.

  python3 smida_bok.py ../books/dundurstrakurinn            # texti -> bok.json + hljóð
  python3 smida_bok.py ../books/dundurstrakurinn --rydja    # bara bok.json, ekkert hljóð
  python3 smida_bok.py ../books/dundurstrakurinn --yfirfara # hlustar aftur á allt með talgreini
  python3 smida_bok.py ../books/dundurstrakurinn --pakka UT  # pakkar hljóðinu í tvær skrár til birtingar

Snið texti.txt:
  == <blaðsíða> | <sena>    ný blaðsíða
  ein setning í línu, auð lína = nýr kafli (málsgrein)
  {sýnt|lesið}              það sem sést á skjánum | það sem röddin segir (t.d. tölur)

Hljóð er geymt eftir innihaldi (hash), svo aðeins breyttar setningar kosta aftur.
Lykill að ElevenLabs: ELEVENLABS_API_KEY (eða proxy sem bætir honum við).
"""
import base64, hashlib, json, os, re, sys, time, unicodedata, urllib.request
from concurrent.futures import ThreadPoolExecutor

RODD = os.environ.get("LESTRARVINUR_RODD", "vuKNwSXHmXUQ2BKzoJCH")  # Íslensk kennslurödd (kona)
LIKAN = os.environ.get("LESTRARVINUR_LIKAN", "eleven_v4")
HRADI = float(os.environ.get("LESTRARVINUR_HRADI", "0.9"))
API = "https://api.elevenlabs.io"
GREINARMERKI = "„“”\"'.,!?:;…–—()«»"


def kjarni(ord_):
    """Orðið án greinarmerkja, t.d. '„Vá!“' -> 'Vá'."""
    return ord_.strip(GREINARMERKI + " ")


def lykill(texti):
    return hashlib.sha1(f"{RODD}|{LIKAN}|{HRADI}|{texti}".encode()).hexdigest()[:12]


def lesa_texta(slod):
    bok = {"titill": "", "undirtitill": "", "hofundar": "", "bls": []}
    kafli = []
    for lina in open(slod, encoding="utf-8"):
        lina = lina.rstrip("\n").strip()
        if lina.startswith("# "):
            k, _, v = lina[2:].partition(":")
            bok[k.strip()] = v.strip()
            continue
        if lina.startswith("=="):
            nr, _, sena = lina[2:].partition("|")
            kafli = []
            bok["bls"].append({"nr": int(nr), "sena": sena.strip(), "kaflar": [kafli]})
            continue
        if not lina:
            if kafli:
                kafli = []
                bok["bls"][-1]["kaflar"].append(kafli)
            continue
        kafli.append(greina_setningu(lina))
    for b in bok["bls"]:
        b["kaflar"] = [k for k in b["kaflar"] if k]
    return bok


def greina_setningu(lina):
    """Skilar orðum (tokens) og lesnum texta; hvert orð veit hvar það er í lesna textanum."""
    ord_, lesid = [], ""
    # orð, eða {sýnt|lesið} með greinarmerkjum fyrir framan/aftan, t.d. „{425|Fjögur hundruð …}
    for m in re.finditer(r"([^\s{]*)\{([^|}]*)\|([^}]*)\}(\S*)|(\S+)", lina):
        if m.group(5):
            synt = segja = m.group(5)
        else:
            synt = m.group(1) + m.group(2) + m.group(4)
            segja = m.group(1) + m.group(3) + m.group(4)
        if lesid:
            lesid += " "
        byrjun = len(lesid)
        lesid += segja
        ord_.append({"t": synt, "segja": kjarni(segja), "_svid": [byrjun, len(lesid)]})
    texti = re.sub(r"\{([^|}]*)\|[^}]*\}", r"\1", lina)
    return {"texti": texti, "lesid": lesid, "ord": ord_}


def tal(texti):
    body = {"text": texti, "model_id": LIKAN, "language_code": "is",
            "voice_settings": {"stability": 0.6, "similarity_boost": 0.8, "speed": HRADI}}
    hausar = {"Content-Type": "application/json"}
    if os.environ.get("ELEVENLABS_API_KEY"):
        hausar["xi-api-key"] = os.environ["ELEVENLABS_API_KEY"]
    req = urllib.request.Request(
        f"{API}/v1/text-to-speech/{RODD}/with-timestamps?output_format=mp3_44100_64",
        data=json.dumps(body).encode(), headers=hausar)
    for tilraun in range(8):
        try:
            return json.load(urllib.request.urlopen(req, timeout=120))
        except Exception as e:  # noqa: BLE001 - reynum aftur við netvillur og 429
            if tilraun == 7:
                raise
            time.sleep(2 * (tilraun + 1))


def bua_til_setningu(mappa, s):
    k = lykill(s["lesid"])
    mp3, tjson = f"{mappa}/hljod/s-{k}.mp3", f"{mappa}/hljod/s-{k}.json"
    if not os.path.exists(tjson):
        d = tal(s["lesid"])
        open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
        a = d["alignment"]
        json.dump({"byrjun": a["character_start_times_seconds"], "endir": a["character_end_times_seconds"]},
                  open(tjson, "w"))
        print("  setning:", s["texti"][:60])
    tim = json.load(open(tjson))
    s["hljod"] = f"hljod/s-{k}.mp3"
    s["lengd"] = round(tim["endir"][-1], 2)
    for o in s["ord"]:
        a, b = o.pop("_svid")
        b = max(a, b - 1)
        o["fra"] = round(tim["byrjun"][min(a, len(tim["byrjun"]) - 1)], 2)
        o["til"] = round(tim["endir"][min(b, len(tim["endir"]) - 1)], 2)


def bua_til_ord(mappa, segja):
    k = lykill("ORD:" + segja.lower())
    mp3 = f"{mappa}/hljod/o-{k}.mp3"
    if not os.path.exists(mp3):
        d = tal(segja + ".")
        open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
        print("  orð:", segja)
    return f"hljod/o-{k}.mp3"


def smida(mappa, hljod=True):
    bok = lesa_texta(f"{mappa}/texti.txt")
    setningar = [s for b in bok["bls"] for k in b["kaflar"] for s in k]
    stafir_setn = sum(len(s["lesid"]) for s in setningar)
    ord_ = sorted({o["segja"].lower(): o["segja"] for s in setningar for o in s["ord"] if o["segja"]}.values(),
                  key=str.lower)
    stafir_ord = sum(len(o) + 1 for o in ord_)
    print(f"{len(bok['bls'])} bls, {len(setningar)} setningar ({stafir_setn} stafir), "
          f"{len(ord_)} ólík orð ({stafir_ord} stafir). Samtals ~{stafir_setn + stafir_ord} stafir.")
    if hljod:
        os.makedirs(f"{mappa}/hljod", exist_ok=True)
        with ThreadPoolExecutor(2) as ex:
            list(ex.map(lambda s: bua_til_setningu(mappa, s), setningar))
            ordhljod = dict(zip([o.lower() for o in ord_], ex.map(lambda o: bua_til_ord(mappa, o), ord_)))
        bok["ordhljod"] = ordhljod
    else:
        for s in setningar:
            for o in s["ord"]:
                o.pop("_svid", None)
    bok["rodd"] = {"rodd": RODD, "likan": LIKAN, "hradi": HRADI}
    json.dump(bok, open(f"{mappa}/bok.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("Skrifaði", f"{mappa}/bok.json")


def yfirfara(mappa):
    """Talgreinir (Scribe) hlustar á hverja setningu; prentar þær sem víkja frá textanum."""
    bok = json.load(open(f"{mappa}/bok.json", encoding="utf-8"))
    setningar = [s for b in bok["bls"] for k in b["kaflar"] for s in k]

    def hreinsa(t):
        t = unicodedata.normalize("NFC", t.lower())
        return re.sub(r"[^\wáéíóúýþæöð ]", " ", t).split()

    def heyra(s):
        mork = "----lestrarvinur"
        skra = open(f"{mappa}/{s['hljod']}", "rb").read()
        body = (f"--{mork}\r\nContent-Disposition: form-data; name=\"model_id\"\r\n\r\nscribe_v1\r\n"
                f"--{mork}\r\nContent-Disposition: form-data; name=\"language_code\"\r\n\r\nisl\r\n"
                f"--{mork}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"a.mp3\"\r\n"
                f"Content-Type: audio/mpeg\r\n\r\n").encode() + skra + f"\r\n--{mork}--\r\n".encode()
        hausar = {"Content-Type": f"multipart/form-data; boundary={mork}"}
        if os.environ.get("ELEVENLABS_API_KEY"):
            hausar["xi-api-key"] = os.environ["ELEVENLABS_API_KEY"]
        req = urllib.request.Request(f"{API}/v1/speech-to-text", data=body, headers=hausar)
        return json.load(urllib.request.urlopen(req, timeout=120))["text"]

    with ThreadPoolExecutor(2) as ex:
        heyrt = list(ex.map(heyra, setningar))
    villur = 0
    for s, h in zip(setningar, heyrt):
        if hreinsa(s["lesid"]) != hreinsa(h):
            villur += 1
            print(f"ATH  texti: {s['lesid']}\n     heyrt: {h}\n")
    print(f"{len(setningar) - villur}/{len(setningar)} setningar heyrðust nákvæmlega eins og textinn.")


def pakka(mappa, ut):
    """Setur allar setningar í eina mp3 og öll orð í aðra (hljóðblöð), svo vefurinn sæki aðeins 2 skrár."""
    import shutil, subprocess, tempfile, wave
    bok = json.load(open(f"{mappa}/bok.json", encoding="utf-8"))
    os.makedirs(ut, exist_ok=True)
    tmp = tempfile.mkdtemp()
    BIL = 0.4  # þögn á milli búta, gefur svigrúm ef vafrinn hittir ekki nákvæmlega

    def blad(skrar, nafn):
        stadir, nu, listi = [], 0.0, []
        thogn = f"{tmp}/thogn.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", str(BIL), thogn], check=True)
        for i, f in enumerate(skrar):
            w = f"{tmp}/{nafn}{i}.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{mappa}/{f}", "-ar", "44100", "-ac", "1", w], check=True)
            with wave.open(w) as x:
                lengd = x.getnframes() / x.getframerate()
            listi += [thogn, w]
            nu += BIL
            stadir.append([round(nu, 3), round(nu + lengd, 3)])
            nu += lengd
        listi.append(thogn)
        open(f"{tmp}/{nafn}.txt", "w").write("".join(f"file '{x}'\n" for x in listi))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/{nafn}.txt",
                        "-c:a", "libmp3lame", "-b:a", "64k", "-ar", "44100", "-ac", "1", f"{ut}/{nafn}.mp3"], check=True)
        return stadir

    setningar = [s for b in bok["bls"] for k in b["kaflar"] for s in k]
    for s, st in zip(setningar, blad([s["hljod"] for s in setningar], "setningar")):
        s["bil"] = st
        del s["hljod"]
    ord_ = sorted(bok["ordhljod"])
    stadir = blad([bok["ordhljod"][o] for o in ord_], "ord")
    bok["ordbil"] = dict(zip(ord_, stadir))
    del bok["ordhljod"]
    bok["hljodblod"] = {"setningar": "setningar.mp3", "ord": "ord.mp3"}
    json.dump(bok, open(f"{ut}/bok.json", "w", encoding="utf-8"), ensure_ascii=False)
    shutil.rmtree(tmp)
    print("Pakkað í", ut)


if __name__ == "__main__":
    mappa = sys.argv[1].rstrip("/")
    if "--yfirfara" in sys.argv:
        yfirfara(mappa)
    elif "--pakka" in sys.argv:
        pakka(mappa, sys.argv[sys.argv.index("--pakka") + 1])
    else:
        smida(mappa, hljod="--rydja" not in sys.argv)
