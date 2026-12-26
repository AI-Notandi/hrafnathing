"""Yfirfer spurningabanka Hrafnaþings.

Notkun (úr möppu leiksins):
  python tools/yfirfara.py                          yfirfer data/spurningar.js
  python tools/yfirfara.py --bin SHsnid.csv         ...og stafsetningu svara við BÍN
  python tools/yfirfara.py nyjar.json --bin ...     yfirfer nýjar spurningar (JSON-listi)
                                                    og ber þær saman við bankann

Athugar:
  - að hver spurning hafi id, texta og svör á réttu sniði og flokka 1–5
  - að id og spurningatextar séu einstök
  - að ekkert nafn (svar eða samheiti) komi tvisvar fyrir í sömu spurningu
  - að hver spurning hafi nógu mörg svör og einhver sjaldgæf (flokk 4–5)
  - (með --bin) orð í svörum sem finnast ekki í BÍN, oft sérnöfn en stundum villur
"""
import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path

ROT = Path(__file__).resolve().parent.parent
SPURNINGAR = ROT / "data" / "spurningar.js"
MIN_SVOR = 30  # færri svör: varla marktækt hvað er sjaldgæft


def normalize(s):
    s = unicodedata.normalize("NFC", s).lower()
    s = re.sub(r"[\-–—_.,!?;:'\"„“”‚‘’()«»/\\]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def lesa_banka():
    texti = SPURNINGAR.read_text(encoding="utf-8")
    byrjun = texti.index("[", texti.index("window.SPURNINGAR"))
    return json.loads(texti[byrjun : texti.rindex("]") + 1])


def bin_ordasett(slod):
    """Öll orð í BÍN (lágstafir). Vistað í skyndiminni við hlið CSV-skrárinnar."""
    slod = Path(slod)
    skyndi = slod.with_suffix(".ordasett.txt")
    if skyndi.exists() and skyndi.stat().st_mtime > slod.stat().st_mtime:
        return set(skyndi.read_text(encoding="utf-8").split("\n"))
    print("Les BÍN í fyrsta sinn (tekur smá stund)…", file=sys.stderr)
    ord_ = set()
    with slod.open(encoding="utf-8") as f:
        for lina in f:
            hlutar = lina.rstrip("\n").split(";")
            if len(hlutar) >= 5:
                ord_.add(unicodedata.normalize("NFC", hlutar[4]).lower())
    skyndi.write_text("\n".join(sorted(ord_)), encoding="utf-8")
    return ord_


def yfirfara(spurningar, banki_til_samanburdar, bin):
    villur, abendingar = [], []
    ids = {q.get("id") for q in banki_til_samanburdar}
    textar = {normalize(q.get("texti", "")) for q in banki_til_samanburdar}
    for q in spurningar:
        qid = q.get("id", "?")
        for lykill in ("id", "texti", "svor"):
            if lykill not in q:
                villur.append(f"{qid}: vantar '{lykill}'")
        if qid in ids:
            villur.append(f"{qid}: id er þegar til")
        ids.add(qid)
        t = normalize(q.get("texti", ""))
        if t in textar:
            villur.append(f"{qid}: sami spurningatexti er þegar til")
        textar.add(t)

        svor = q.get("svor", [])
        if len(svor) < MIN_SVOR and not q.get("haett"):
            abendingar.append(f"{qid}: aðeins {len(svor)} svör")
        nofn = {}
        flokkar = []
        for s in svor:
            if not (isinstance(s, list) and len(s) >= 2 and isinstance(s[0], str)
                    and s[1] in (1, 2, 3, 4, 5) and all(isinstance(x, str) for x in s[2:])):
                villur.append(f"{qid}: ógilt svar {s!r}")
                continue
            flokkar.append(s[1])
            for nafn in [s[0]] + s[2:]:
                n = normalize(nafn)
                if n in nofn and nofn[n] != s[0]:
                    villur.append(f"{qid}: „{nafn}“ er bæði hjá {nofn[n]} og {s[0]}")
                elif n in nofn:
                    villur.append(f"{qid}: „{nafn}“ tvítekið hjá {s[0]}")
                nofn[n] = s[0]
        if flokkar and max(flokkar) < 4:
            abendingar.append(f"{qid}: engin sjaldgæf svör (flokkur 4–5)")
        if flokkar and 1 not in flokkar:
            abendingar.append(f"{qid}: ekkert algengt svar (flokkur 1)")

        if bin is not None:
            ekki = sorted({o for s in svor if isinstance(s, list) for nafn in [s[0]] + s[2:]
                           if isinstance(nafn, str)
                           for o in normalize(nafn).split(" ")
                           if len(o) > 1 and not o.isdigit() and o not in bin})
            if ekki:
                abendingar.append(f"{qid}: ekki í BÍN: " + ", ".join(ekki))
    return villur, abendingar


def main():
    p = argparse.ArgumentParser(description="Yfirfer spurningabanka Hrafnaþings.")
    p.add_argument("nyjar", nargs="?", help="JSON-skrá með nýjum spurningum")
    p.add_argument("--bin", help="slóð að SHsnid.csv til að athuga stafsetningu")
    a = p.parse_args()

    banki = lesa_banka()
    if a.nyjar:
        spurningar = json.loads(Path(a.nyjar).read_text(encoding="utf-8"))
        samanburdur = banki
    else:
        spurningar, samanburdur = banki, []
    bin = bin_ordasett(a.bin) if a.bin else None

    villur, abendingar = yfirfara(spurningar, samanburdur, bin)
    fjoldi = sum(len(q.get("svor", [])) for q in spurningar)
    print(f"{len(spurningar)} spurningar, {fjoldi} svör.")
    for v in villur:
        print("VILLA   ", v)
    for ab in abendingar:
        print("ATHUGIÐ ", ab)
    if not villur:
        print("Engar villur.")
    sys.exit(1 if villur else 0)


if __name__ == "__main__":
    main()
