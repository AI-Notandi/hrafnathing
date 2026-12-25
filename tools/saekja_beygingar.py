"""Býr til data/beygingar.js úr BÍN (Beygingarlýsingu íslensks nútímamáls).

Leikurinn ræður sjálfur við algengar endingar (kúlur ≈ kúla) en ekki við
hljóðvarp og aðrar stofnbreytingar (fjörður → firði, gulrót → gulrætur).
Þetta forrit sækir allar beygingarmyndir svaranna í BÍN svo þær séu samþykktar.

Notkun:
  1. Sæktu BÍN á Sigrúnarsniði af https://bin.arnastofnun.is/gogn/
     (skráin heitir SHsnid.csv, oft í zip-skrá). Athugaðu notkunarskilmálana þar.
  2. Keyrðu úr möppu leiksins:
        python tools/saekja_beygingar.py SHsnid.csv
  3. Settu nýju data/beygingar.js á vefinn með hinum skránum.

Sigrúnarsnið: lemma;auðkenni;orðflokkur;hluti;beygingarmynd;greiningarstrengur
"""
import csv
import json
import re
import sys
import unicodedata
from pathlib import Path

ROT = Path(__file__).resolve().parent.parent
SPURNINGAR = ROT / "data" / "spurningar.js"
UTTAK = ROT / "data" / "beygingar.js"


def normalize(s: str) -> str:
    s = unicodedata.normalize("NFC", s).lower()
    s = re.sub(r"[\-–—_.,!?;:'\"„“”‚‘’()«»/\\]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def lesa_spurningar():
    texti = SPURNINGAR.read_text(encoding="utf-8")
    byrjun = texti.index("[", texti.index("window.SPURNINGAR"))
    endir = texti.rindex("]")
    return json.loads(texti[byrjun : endir + 1])


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(1)
    bin_skra = Path(sys.argv[1])

    # Öll nöfn (birtingarmynd og samheiti) sem þarf að beygja.
    # Í fleiryrtum svörum er síðasta orðið beygt ("Sæt kartafla" → "Sæt kartöflur").
    nofn = {}
    for spurning in lesa_spurningar():
        for svar in spurning["svor"]:
            for nafn in [svar[0]] + svar[2:]:
                n = normalize(nafn)
                ord_ = n.split(" ")
                nofn[n] = (" ".join(ord_[:-1]), ord_[-1])
    leitarord = {sidast for _, sidast in nofn.values()}

    # Umferð 1: beygingar orða sem eru sjálf uppflettiorð í BÍN, og hvaða
    # uppflettiorð eiga þau orð sem eru beygingarmyndir ("augu" → auga).
    myndir, uppfletti_af = {}, {}
    with bin_skra.open(encoding="utf-8", newline="") as f:
        for lina in csv.reader(f, delimiter=";"):
            if len(lina) < 5:
                continue
            lemma, mynd = normalize(lina[0]), normalize(lina[4])
            if lemma in leitarord and mynd != lemma:
                myndir.setdefault(lemma, set()).add(mynd)
            if mynd in leitarord and mynd != lemma:
                uppfletti_af.setdefault(mynd, set()).add(lemma)

    # Umferð 2: fyrir orð sem fundust ekki sem uppflettiorð en eru
    # beygingarmynd einhvers orðs, sækja allar myndir þess orðs.
    vantar_ord = {o for o in leitarord if o not in myndir and o in uppfletti_af}
    lemmur = {}
    for o in vantar_ord:
        for lemma in uppfletti_af[o]:
            lemmur.setdefault(lemma, set()).add(o)
    if lemmur:
        with bin_skra.open(encoding="utf-8", newline="") as f:
            for lina in csv.reader(f, delimiter=";"):
                if len(lina) < 5:
                    continue
                lemma = normalize(lina[0])
                if lemma in lemmur:
                    mynd = normalize(lina[4])
                    for o in lemmur[lemma]:
                        if mynd != o:
                            myndir.setdefault(o, set()).add(mynd)

    ut = {}
    for n, (forskeyti, sidast) in sorted(nofn.items()):
        if sidast in myndir:
            ut[n] = sorted((forskeyti + " " + m).strip() for m in myndir[sidast])

    vantar = sorted(n for n, (_, s) in nofn.items() if s not in myndir)
    UTTAK.write_text(
        "// Búið til sjálfvirkt af tools/saekja_beygingar.py úr BÍN. Ekki breyta handvirkt.\n"
        "// Heimild: Beygingarlýsing íslensks nútímamáls, Stofnun Árna Magnússonar.\n"
        "window.BEYGINGAR = " + json.dumps(ut, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    print(f"Skrifaði {UTTAK} með beygingum fyrir {len(ut)} af {len(nofn)} nöfnum.")
    if vantar:
        print(f"{len(vantar)} nöfn fundust ekki í BÍN (oft sérnöfn eða erlend orð), t.d.:")
        print("  " + ", ".join(vantar[:30]))


if __name__ == "__main__":
    main()
