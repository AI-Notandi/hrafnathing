"""Býr til data/nofn.js úr BÍN: sérnöfn sem leikurinn notar til að stinga upp á
leiðréttri stafsetningu („Áttirðu við …?“) þegar svar er ekki á listanum.

Notkun, úr möppu leiksins:  python tools/saekja_nofn.py SHsnid.csv
Þarf aðeins að keyra aftur ef ný útgáfa af BÍN er sótt, ekki þegar spurningum er bætt við.
"""
import csv
import re
import sys
from pathlib import Path

UTTAK = Path(__file__).resolve().parent.parent / "data" / "nofn.js"
# Mannanöfn, föðurnöfn, örnefni, götur, lönd og erlend staðanöfn.
HLUTAR = {"ism", "föð", "örn", "göt", "lönd", "erl"}


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(1)
    nofn = set()
    with open(sys.argv[1], encoding="utf-8", newline="") as f:
        for lina in csv.reader(f, delimiter=";"):
            if len(lina) >= 5 and HLUTAR & set(lina[3].split(",")):
                for o in re.split(r"[\s\-]+", lina[0]):
                    if len(o) >= 4 and o.isalpha() and o[0].isupper():
                        nofn.add(o)
    UTTAK.write_text(
        "// Búið til sjálfvirkt af tools/saekja_nofn.py úr BÍN. Ekki breyta handvirkt.\n"
        "// Heimild: Beygingarlýsing íslensks nútímamáls, Stofnun Árna Magnússonar.\n"
        'window.NOFN = "' + " ".join(sorted(nofn)) + '";\n',
        encoding="utf-8", newline="\n",
    )
    print(f"Skrifaði {len(nofn)} nöfn í {UTTAK}.")


if __name__ == "__main__":
    main()
