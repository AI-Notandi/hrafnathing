# 🪶 Hrafnaþing

Daglegur íslenskur orðaleikur fyrir fjölskylduna. Á hverjum degi koma sjö spurningar,
t.d. „Nefndu fugl sem verpir á Íslandi“. Sjaldgæfari svör gefa fleiri stig (20–100).
Allir í fjölskyldunni fá sömu spurningar sama dag og geta borið saman niðurstöður.

Leikurinn er hrein kyrrstæð vefsíða (HTML, CSS og JavaScript). Það þarf engan vefþjón,
gagnagrunn eða opnun á router: GitHub Pages hýsir hann ókeypis.

## Prófa á eigin tölvu

Tvísmelltu á `index.html`. Leikurinn opnast í vafranum og virkar án nettengingar.

## Setja á netið með GitHub Pages

1. Búðu til (ókeypis) aðgang á <https://github.com>.
2. Smelltu á **New repository**, gefðu því nafn (t.d. `hrafnathing`) og veldu **Public**.
3. Smelltu á **uploading an existing file** og dragðu allar skrár og möppur úr þessari möppu
   inn í gluggann (`index.html`, `css`, `js`, `data`, `tools`, `README.md`). Smelltu á **Commit changes**.
4. Farðu í **Settings → Pages**. Undir *Build and deployment* skaltu velja
   **Deploy from a branch**, svo greinina **main** og möppuna **/ (root)**, og smella á **Save**.
5. Eftir 1–2 mínútur birtist slóðin efst á sömu síðu, t.d.
   `https://notandanafn.github.io/hrafnathing/`. Sendu hana á fjölskylduna.

Í símanum er gott að velja *Bæta við heimaskjá* (Add to Home Screen). Þá lítur leikurinn út eins og app.

> Á ókeypis aðgangi þarf repository að vera **Public** til að nota Pages.
> Spurningar og svör sjást þá öllum sem leita, en það skiptir sjaldnast máli í fjölskylduleik.

## Bæta við spurningum

Allar spurningar eru í `data/spurningar.js`. Hver spurning lítur svona út:

```json
{"id":"fuglar","texti":"Nefndu fugl sem verpir á Íslandi","daemi":"t.d. lundi eða kría","svor":[
 ["Lundi",1],["Kría",1],["Æðarfugl",2,"Æður","Æðarkolla"],["Haftyrðill",5]
]},
```

- `["Æðarfugl",2,"Æður","Æðarkolla"]` þýðir: svarið birtist sem *Æðarfugl*, er í flokki 2
  (40 stig), og *Æður* og *Æðarkolla* eru samþykkt sem sama svar.
- Flokkar: 1 = algengt (20 stig), 2 = 40, 3 = 60, 4 = 80, 5 = mjög sjaldgæft (100 stig).
- `timi` (valfrjálst) breytir tímanum úr 40 sekúndum, t.d. `"timi":60`.
- Hver spurning þarf minnst 30 möguleg svör, helst fleiri, annars er lítið að marka hvað er sjaldgæft.
- `"haett":true` tekur spurningu úr umferð án þess að eyða henni.
- Gættu að kommunum: komma á milli spurninga, en engin á eftir síðasta stakinu í lista.

Áður en breytingar fara á vefinn má yfirfara bankann með
`python tools/yfirfara.py --bin SHsnid.csv`. Forritið finnur tvítekin svör og spurningar, villur
í sniði og orð sem eru ekki í BÍN (oftast sérnöfn, en stundum stafsetningarvillur).

Eftir breytingu hleðurðu `data/spurningar.js` aftur upp á GitHub (opnaðu skrána þar og veldu
✏️ eða *Add file → Upload files*). Leikur dagsins velur spurningar úr öllum bankanum í
stokkaðri röð og endurtekur enga fyrr en allur bankinn hefur verið spilaður. Því fleiri spurningar, því betra.

Þegar einhver í fjölskyldunni stendur við svar (❓) birtist það í deilitextanum. Ef fjölskyldan
samþykkir svarið er því bætt inn í `data/spurningar.js`, og þannig batnar listinn með tímanum.

## Notendur, stigatafla og dómur um svör (Supabase)

Ef `js/stillingar.js` er tengt við [Supabase](https://supabase.com) (ókeypis) bætist við:

- **Notendur:** nafn + 4 stafa PIN + sameiginlegur fjölskyldukóði. Fyrsti notandinn sem nýskráir sig ákveður kóðann.
- **Stigatafla:** dagsins, vikunnar (frá mánudegi, samtala 5 bestu daga), mánaðarins (samtala 20 bestu daga)
  og frá upphafi (meðaltal á leik, sæti fæst eftir 10 leiki).
- **Svör til dóms:** svar sem leikmaður stendur við (❓) fer í dóm. Það er samþykkt þegar meirihluti virkra
  spilara segir já (sá sem svaraði telst með, en minnst einn annar þarf að samþykkja). Virkur er sá sem hefur
  spilað leik dagsins síðustu 14 daga eða greitt atkvæði um svarið. Eftir 5 daga ræður meirihluti greiddra
  atkvæða. Á jöfnu er svarinu hafnað. Google-hnappar í dómnum opna tilbúna leit í nýjum flipa. Hver sem samþykkir
  velur hversu sjaldgæft svarið er og meðaltalið ræður stigunum. Samþykkt svör bætast sjálfkrafa á svaralistann.
  Dómari getur lagað stafsetningu svarsins um leið og hann samþykkir; síðasta leiðréttingin gildir. Rétta útgáfan
  birtist þá á svaralistanum, en upphaflegi rithátturinn er áfram tekinn gildur.
  Ef svarinu er hafnað fást 0 stig fyrir það.

Uppsetning: búa til verkefni á supabase.com, keyra `supabase/uppsetning.sql` í SQL Editor og setja
*Project URL* og *Publishable key* í `js/stillingar.js`. Án þessara gilda virkar leikurinn eins og áður.

Umsjón (gleymt PIN, eyða notanda, breyta fjölskyldukóða): sjá neðst í `supabase/uppsetning.sql`.
Ókeypis Supabase-verkefni fara í dvala eftir viku án notkunar; þá þarf að vekja það á supabase.com.

## Hvernig svör eru metin

`js/samsvorun.js` ber svar leikmanns saman við listann í þrepum:

1. nákvæmlega eins (hástafir, bil og bandstrik skipta ekki máli)
2. eins án kommu og sérstafa: `kaupmannahofn` = Kaupmannahöfn, `y`/`i` jafngilt
3. sami stofn með algengum beygingarendingum: `lundar`, `krían`, `gítarinn`, `Esjuna`
4. ein eða tvær innsláttarvillur, eftir lengd orðsins: `lnudi` = Lundi
5. eitt orð af fleirum passar: `labrador retriever` = Labrador

Finnist svarið ekki, en líkist þekktu orði, stingur leikurinn upp á leiðréttingu („Áttirðu við …?“).
Hann ber þá hvert orð saman við öll svör í spurningabankanum og, í spurningum um sérnöfn, við mannanöfn
og örnefni úr BÍN í `data/nofn.js`. Uppástunga þýðir ekki að svarið sé á listanum.

### Fullar beygingar úr BÍN (mælt með)

Þrep 3 nær ekki orðum sem breyta um stofn (*fjörður → firði*, *gulrót → gulrætur*,
*rauður → rautt*). Til að ná þeim má sækja allar beygingarmyndir úr
[Beygingarlýsingu íslensks nútímamáls](https://bin.arnastofnun.is/gogn/):

1. Sæktu BÍN á **Sigrúnarsniði** (`SHsnid.csv`) og lestu notkunarskilmálana þar.
2. Keyrðu `python tools/saekja_beygingar.py SHsnid.csv`.
3. Hladdu nýju `data/beygingar.js` upp á GitHub.

Keyrðu þetta aftur í hvert sinn sem nýjum spurningum er bætt við.

## Skrár

| Skrá | Hlutverk |
|---|---|
| `index.html` | síðan sjálf |
| `css/stil.css` | útlit |
| `js/leikur.js` | leikjaflæði, tímataka, vistun og deiling |
| `js/samsvorun.js` | samanburður svara (beygingar, innsláttarvillur) |
| `data/spurningar.js` | spurningabankinn |
| `data/beygingar.js` | beygingarmyndir úr BÍN (búnar til með `tools/saekja_beygingar.py`) |
| `data/nofn.js` | mannanöfn og örnefni úr BÍN fyrir uppástungur (búin til með `tools/saekja_nofn.py`) |

Niðurstöður og daga í röð geymir hver vafri hjá sér (localStorage). Ekkert er sent neitt.

## Hugmyndir að næstu skrefum

- **Sameiginleg stigatafla** fyrir fjölskylduna, t.d. með ókeypis Supabase eða Firebase.
- **Fjölskylduatkvæði** um umdeild svör, sem bætast sjálfkrafa á listann þegar þau eru samþykkt.
- **Stig eftir fjölskyldunni**: svar gefur fleiri stig ef enginn annar nefndi það.
- **Gervigreindardómari** fyrir svör sem eru ekki á listanum, gegnum lítið „serverless“ fall.
- **Ritill** svo hver sem er í fjölskyldunni geti samið spurningar án þess að snerta kóða.
