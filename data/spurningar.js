// Spurningabanki Hrafnaþings.
//
// Hver spurning:
//   "id"     stutt einkenni (einstakt, án bila)
//   "texti"  spurningin sjálf
//   "daemi"  (valfrjálst) dæmi sem birtist undir spurningunni
//   "timi"   (valfrjálst) sekúndur á spurninguna, sjálfgefið 40
//   "svor"   listi af svörum: ["Birtingarmynd", flokkur, "samheiti", "samheiti", ...]
//
// Flokkur segir hversu sjaldgæft svarið er:
//   1 = algengast (20 stig) ... 5 = sjaldgæfast (100 stig)
//
// Beygingarmyndir þarf ekki að skrifa: leikurinn ræður við algengar endingar
// sjálfur og tools/saekja_beygingar.py getur sótt allar beygingarmyndir úr BÍN.
//
// ATH: Það sem er milli [ og ] neðst verður að vera hreint JSON
// (gæsalappir "", engar kommur á eftir síðasta stakinu í lista).

window.SPURNINGAR = [
{"id":"fuglar","texti":"Nefndu fugl sem verpir á Íslandi","daemi":"t.d. lundi eða kría","svor":[
 ["Lundi",1],["Kría",1,"Krían"],["Hrafn",1,"Krummi"],["Heiðlóa",1,"Lóa"],["Rjúpa",1],
 ["Æðarfugl",2,"Æður","Æðarkolla","Æðarbliki"],["Spói",2],["Fálki",2,"Valur"],["Haförn",2,"Örn"],
 ["Álft",2,"Svanur"],["Grágás",2,"Gæs"],["Stokkönd",2,"Önd"],["Skógarþröstur",3,"Þröstur"],
 ["Hrossagaukur",3],["Þúfutittlingur",3],["Maríuerla",3],["Snjótittlingur",3],["Fýll",3],
 ["Súla",3],["Langvía",3],["Álka",3],["Stelkur",3],["Svartbakur",3],["Hettumáfur",3,"Máfur","Mávur"],
 ["Kjói",4],["Skúmur",4],["Sendlingur",4],["Óðinshani",4],["Himbrimi",4],["Lómur",4],
 ["Teista",4],["Smyrill",4],["Jaðrakan",4],["Lóuþræll",4],["Músarrindill",4],["Straumönd",4],
 ["Hávella",4],["Brandugla",4,"Ugla"],["Sílamáfur",4],["Rita",4],["Kúfönd",5],["Duggönd",5],
 ["Toppönd",5],["Gulönd",5],["Haftyrðill",5],["Þórshani",5],["Keldusvín",5],["Grafönd",5],
 ["Skeiðönd",5],["Flórgoði",5],["Sandlóa",5],["Tjaldur",3],["Margæs",5],["Helsingi",5]
]},
{"id":"jolasveinar","texti":"Nefndu íslenskan jólasvein","daemi":"þeir eru þrettán","svor":[
 ["Stekkjarstaur",1],["Stúfur",1],["Hurðaskellir",1],["Skyrgámur",1,"Skyrjarmur"],["Kertasníkir",1],
 ["Giljagaur",2],["Þvörusleikir",2],["Askasleikir",2],["Bjúgnakrækir",2],["Gluggagægir",2],
 ["Ketkrókur",2],["Pottaskefill",3,"Pottasleikir"],["Gáttaþefur",3]
]},
{"id":"eldfjoll","texti":"Nefndu eldfjall á Íslandi","daemi":"t.d. Hekla","svor":[
 ["Hekla",1],["Katla",1],["Eyjafjallajökull",1],["Fagradalsfjall",1],["Grímsvötn",2],["Askja",2],
 ["Krafla",2],["Snæfellsjökull",2],["Bárðarbunga",2],["Eldfell",2],["Öræfajökull",3],
 ["Herðubreið",3],["Hengill",3],["Helgafell",3],["Laki",3,"Lakagígar"],["Hverfjall",3,"Hverfell"],
 ["Litli-Hrútur",4],["Sundhnúkur",4,"Sundhnúksgígar"],["Þorbjörn",4],["Ok",4],["Eiríksjökull",4],
 ["Þríhnúkagígur",4],["Kverkfjöll",4],["Torfajökull",4],["Grábrók",4],["Eldborg",4],["Krýsuvík",4],
 ["Tindfjallajökull",5],["Vatnafjöll",5],["Brennisteinsfjöll",5],["Prestahnúkur",5],["Hofsjökull",5],
 ["Kerlingarfjöll",5],["Surtsey",4],["Skjaldbreiður",4]
]},
{"id":"hofudborgir","texti":"Nefndu höfuðborg í Evrópu","svor":[
 ["Reykjavík",1],["Ósló",1,"Oslo"],["Kaupmannahöfn",1,"Köben"],["Stokkhólmur",1],["Helsinki",1,"Helsingfors"],
 ["Lundúnir",1,"London"],["París",1],["Berlín",1],["Róm",1],["Madríd",1],["Lissabon",2],
 ["Dublin",2,"Dyflinni"],["Amsterdam",2],["Brussel",2],["Vín",2,"Vínarborg"],["Prag",2],
 ["Varsjá",2],["Búdapest",2],["Aþena",2],["Moskva",2],["Lúxemborg",3],["Bern",3],["Tallinn",3],
 ["Ríga",3],["Vilníus",3],["Bratislava",3],["Zagreb",3],["Belgrad",3],["Sófía",3],["Búkarest",3],
 ["Kænugarður",3,"Kyiv","Kíev","Kiev"],["Minsk",3],["Ljúblíana",4],["Sarajevó",4],["Skopje",4],
 ["Tírana",4],["Valletta",4],["Nikósía",4],["Mónakó",4],["San Marínó",4],["Þórshöfn",4],
 ["Vatíkanið",4,"Vatíkanborg"],["Podgorica",5],["Kísínev",5,"Chisinau","Kisinev"],
 ["Andorra la Vella",5,"Andorra"],["Vaduz",5],["Ankara",4],["Tbilisi",5],["Jerevan",5],["Bakú",5]
]},
{"id":"avextir","texti":"Nefndu ávöxt eða ber","svor":[
 ["Epli",1],["Banani",1],["Appelsína",1],["Vínber",2],["Jarðarber",2],["Pera",2],["Ananas",2],
 ["Mangó",2],["Kíví",2,"Kiwi"],["Sítróna",2],["Melóna",2],["Vatnsmelóna",2],["Mandarína",2],
 ["Bláber",2],["Plóma",3],["Ferskja",3],["Apríkósa",3],["Kirsuber",3],["Hindber",3],
 ["Granatepli",3],["Greipaldin",3,"Greip"],["Lime",3,"Súraldin","Límóna"],["Fíkja",4],["Papaja",4],
 ["Ástaraldin",4,"Passíuávöxtur"],["Drekaávöxtur",4],["Avókadó",4,"Lárpera"],["Kókoshneta",4],
 ["Döðla",4],["Krækiber",4],["Rifsber",4],["Brómber",4],["Trönuber",4],["Nektarína",4],
 ["Stjörnuávöxtur",5],["Persimóna",5,"Kakí"],["Stikilsber",5],["Kvæði",5],["Hrútaber",5],
 ["Sólber",4],["Litkaber",5,"Lychee"],["Guava",5],["Kúmkvat",5]
]},
{"id":"hljodfaeri","texti":"Nefndu hljóðfæri","svor":[
 ["Píanó",1,"Slagharpa"],["Gítar",1],["Fiðla",1],["Trommur",1,"Tromma","Trommusett"],["Flauta",2,"Þverflauta"],
 ["Blokkflauta",2],["Trompet",2,"Trompett"],["Saxófónn",2,"Saxi"],["Bassi",2,"Bassagítar","Rafbassi"],
 ["Harmonikka",2,"Nikka","Harmóníka"],["Hljómborð",2],["Klarínett",3,"Klarinett"],["Selló",3],
 ["Kontrabassi",3],["Orgel",3,"Pípuorgel"],["Harpa",3,"Hörpa"],["Básúna",3],["Túba",3],
 ["Munnharpa",3,"Munnharmonikka"],["Úkúlele",3,"Ukulele"],["Óbó",4],["Fagott",4],["Víóla",4,"Lágfiðla"],
 ["Sílófónn",4,"Xýlófónn"],["Banjó",4],["Mandólín",4],["Sekkjapípa",4],["Þríhorn",4],
 ["Bongótrommur",4,"Bongó"],["Málmgjöll",4,"Symbali","Simbali","Diskur"],["Horn",4,"Franskt horn","Valdhorn"],
 ["Langspil",5],["Sítar",5],["Kastaníettur",5],["Didgeridoo",5],["Panflauta",5],["Sembal",5],
 ["Þeremín",5,"Theremin"],["Kassatromma",5,"Cajon"],["Hammondorgel",5],["Lúta",5]
]},
{"id":"joklar","texti":"Nefndu íslenskan jökul","daemi":"skriðjöklar teljast með","svor":[
 ["Vatnajökull",1],["Langjökull",1],["Hofsjökull",1],["Mýrdalsjökull",1],["Snæfellsjökull",1],
 ["Eyjafjallajökull",1],["Drangajökull",2],["Sólheimajökull",2],["Þórisjökull",3],["Eiríksjökull",3],
 ["Breiðamerkurjökull",3],["Skeiðarárjökull",3],["Svínafellsjökull",3],["Öræfajökull",3],
 ["Tungnafellsjökull",4],["Tindfjallajökull",4],["Okjökull",4,"Ok"],["Falljökull",4],["Gígjökull",4],
 ["Skaftafellsjökull",4],["Dyngjujökull",4],["Brúarjökull",4],["Kötlujökull",5],["Hrútfellsjökull",5],
 ["Þrándarjökull",5],["Fláajökull",5],["Heinabergsjökull",5],["Morsárjökull",5],["Kverkjökull",5],
 ["Síðujökull",5],["Tungnaárjökull",5],["Höfðabrekkujökull",5],["Virkisjökull",5]
]},
{"id":"eldhus","texti":"Nefndu áhald eða tæki í eldhúsi","svor":[
 ["Hnífur",1],["Gaffall",1],["Skeið",1],["Pottur",1],["Panna",1,"Steikarpanna"],["Skál",2],
 ["Sleif",2],["Ausa",2],["Spaði",2],["Þeytari",2,"Handþeytari"],["Skurðarbretti",2,"Bretti"],
 ["Brauðrist",2,"Ristavél"],["Hrærivél",2],["Hraðsuðuketill",2,"Ketill"],["Örbylgjuofn",2,"Örri"],
 ["Ísskápur",2],["Eldavél",2],["Kökukefli",3],["Rifjárn",3],["Sigti",3],["Dósaopnari",3],
 ["Tappatogari",3,"Upptakari"],["Skrælari",3,"Kartöfluskrælari"],["Mæliskeið",3],["Mælikanna",3],
 ["Ofnhanski",3,"Pottaleppur"],["Töng",3],["Skæri",3],["Kökuform",3],["Bökunarplata",3],
 ["Vöfflujárn",3],["Blandari",3,"Matvinnsluvél"],["Pönnukökupanna",3],["Uppþvottavél",2],
 ["Hvítlaukspressa",4],["Mortél",4],["Eggjaskeri",4],["Kjöthamar",4],["Trekt",4],
 ["Uppþvottabursti",4],["Ostaskeri",3],["Salatþeytivinda",5],["Pastavél",5],["Kökusprauta",5],
 ["Hitamælir",5,"Kjöthitamælir"],["Eggjaklukka",4],["Hnífabrýni",5,"Brýni"],["Pensill",5]
]},
{"id":"olympiugreinar","texti":"Nefndu íþróttagrein á sumarólympíuleikunum","svor":[
 ["Handbolti",1],["Fótbolti",1,"Knattspyrna"],["Sund",1],["Frjálsar íþróttir",1,"Frjálsar"],
 ["Körfubolti",1],["Blak",2],["Fimleikar",2],["Júdó",2],["Hjólreiðar",2],["Tennis",2],
 ["Borðtennis",2],["Badminton",2],["Maraþon",2,"Maraþonhlaup"],["Hnefaleikar",3,"Box"],
 ["Glíma",3,"Ólympísk glíma"],["Skylmingar",3],["Bogfimi",3],["Skotfimi",3],["Róður",3],
 ["Kanó",3,"Kajak","Kanóróður"],["Siglingar",3],["Lyftingar",3],["Golf",3],["Dýfingar",3],
 ["Þríþraut",3],["Strandblak",3],["Spjótkast",3],["Kúluvarp",3],["Hástökk",3],["Stangarstökk",3],
 ["Langstökk",3],["Hokkí",4,"Landhokkí"],["Taekwondo",4],["Ruðningur",4,"Rugby"],
 ["Sundknattleikur",4],["Listsund",4],["Hestaíþróttir",4,"Reiðmennska"],["Brimbretti",4],
 ["Klifur",4],["Hjólabretti",4],["Grindahlaup",4],["Kringlukast",4],["Sleggjukast",4],
 ["Tugþraut",4],["Karate",4],["Nútímafimmtarþraut",5,"Fimmtarþraut"],["Breikdans",5],["Sjöþraut",5],
 ["Þrístökk",5],["Hindrunarhlaup",5],["Kappganga",5],["Trampólín",5]
]},
{"id":"nofn-th","texti":"Nefndu íslenskt mannsnafn sem byrjar á Þ","svor":[
 ["Þór",1],["Þórdís",1],["Þórunn",1],["Þorsteinn",1],["Þórður",1],["Þóra",1],["Þórir",1],
 ["Þorgerður",2],["Þórhallur",2],["Þorvaldur",2],["Þráinn",2],["Þröstur",2],["Þorbjörg",2],
 ["Þuríður",2],["Þórarinn",2],["Þórey",2],["Þórhildur",2],["Þorkell",3],["Þorleifur",3],
 ["Þorgils",3],["Þorgrímur",3],["Þorlákur",3],["Þorbjörn",3],["Þórólfur",3],["Þorfinnur",3],
 ["Þorvarður",3],["Þorri",3],["Þorgeir",3],["Þorbergur",3],["Þóroddur",4],["Þórný",4],
 ["Þormóður",4],["Þengill",4],["Þöll",4],["Þula",4],["Þiðrandi",5],["Þyri",5],["Þórkatla",5],
 ["Þjóðólfur",5],["Þrymur",5],["Þórodda",5],["Þrá",5],["Þjóðrekur",5],["Þyrí",5]
]},
{"id":"afrika","texti":"Nefndu land í Afríku","svor":[
 ["Egyptaland",1],["Suður-Afríka",1],["Kenía",1],["Marokkó",1],["Nígería",2],["Gana",2],
 ["Eþíópía",2],["Túnis",2],["Alsír",2],["Líbía",2],["Súdan",2],["Tansanía",2],["Úganda",2],
 ["Sómalía",2],["Madagaskar",2],["Kamerún",3],["Senegal",3],["Malí",3],["Níger",3],["Angóla",3],
 ["Mósambík",3],["Simbabve",3],["Sambía",3],["Namibía",3],["Botsvana",3],["Rúanda",3],
 ["Kongó",3,"Austur-Kongó","Lýðstjórnarlýðveldið Kongó"],["Fílabeinsströndin",3],["Líbería",3],
 ["Síerra Leóne",3],["Tsjad",4],["Búrúndí",4],["Gabon",4],["Gínea",4],["Gambía",4],["Benín",4],
 ["Tógó",4],["Búrkína Fasó",4],["Máritanía",4],["Erítrea",4],["Djíbútí",4],["Malaví",4],
 ["Lesótó",4],["Suður-Súdan",4],["Máritíus",4],["Gínea-Bissá",5],["Esvatíní",5,"Svasíland"],
 ["Grænhöfðaeyjar",5],["Saó Tóme og Prinsípe",5],["Miðbaugs-Gínea",5],
 ["Mið-Afríkulýðveldið",5],["Kómoreyjar",5],["Seychelles-eyjar",5,"Seychelles"],["Vestur-Sahara",5]
]},
{"id":"graenmeti","texti":"Nefndu grænmeti","svor":[
 ["Kartafla",1],["Gulrót",1],["Gúrka",1,"Agúrka"],["Tómatur",1],["Laukur",1],["Paprika",2],
 ["Hvítkál",2,"Kál"],["Blómkál",2],["Spergilkál",2,"Brokkólí"],["Rófa",2,"Gulrófa"],
 ["Salat",2,"Kálhaus","Jöklasalat"],["Maís",2,"Maískólfur"],["Hvítlaukur",2],["Sveppur",3],
 ["Baunir",3,"Grænar baunir"],["Spínat",3],["Sellerí",3],["Púrrulaukur",3,"Blaðlaukur","Púrra"],
 ["Eggaldin",3],["Kúrbítur",3],["Rauðrófa",3],["Radísa",3,"Hreðka"],["Grasker",3],["Aspas",3,"Spergill"],
 ["Grænkál",3],["Rósakál",3],["Sæt kartafla",3,"Sætkartafla"],["Rabarbari",3],["Næpa",4],
 ["Nípa",4,"Pastinakka"],["Engifer",4],["Chili",4,"Eldpipar"],["Ólífa",4],["Klettasalat",4],
 ["Kínakál",4],["Sykurbaunir",4],["Kjúklingabaunir",4],["Linsubaunir",4],["Steinselja",4],
 ["Ætiþistill",5],["Fennika",5,"Fennel"],["Hnúðkál",5],["Okra",5],["Jarðskokkur",5],
 ["Rauðkál",3],["Skalottlaukur",4],["Vorlaukur",4],["Mangold",5],["Pak choi",5]
]},
{"id":"fjoll","texti":"Nefndu íslenskt fjall","daemi":"ekki jökul","svor":[
 ["Esja",1],["Hekla",1],["Hvannadalshnúkur",1],["Keilir",2],["Herðubreið",2],["Kirkjufell",2],
 ["Úlfarsfell",2],["Bláfjöll",2],["Fagradalsfjall",2],["Súlur",3],["Akrafjall",3],["Baula",3],
 ["Búrfell",3],["Vífilsfell",3],["Helgafell",3],["Skjaldbreiður",3],["Hengill",3],["Vestrahorn",3],
 ["Tindastóll",3],["Snæfell",3],["Ingólfsfjall",3],["Hafnarfjall",3],["Hlíðarfjall",3],
 ["Kerlingarfjöll",3],["Þorbjörn",3],["Hlöðufell",4],["Botnssúlur",4],["Móskarðshnúkar",4],
 ["Kaldbakur",4],["Strútur",4],["Eystrahorn",4],["Lómagnúpur",4],["Búlandstindur",4],["Kerling",4],
 ["Kverkfjöll",4],["Skarðsheiði",4],["Dyrfjöll",4],["Ármannsfell",4],["Grábrók",4],["Hestfjall",5],
 ["Mælifellshnjúkur",5],["Arnarfell",5],["Eyjafjöll",4],["Hornbjarg",5],["Sandfell",5],
 ["Bjólfur",5],["Herðubreiðartögl",5],["Kistufell",5]
]},
{"id":"sjavardyr","texti":"Nefndu dýr sem lifir í sjó","svor":[
 ["Þorskur",1],["Hvalur",1],["Selur",1],["Ýsa",1],["Síld",1],["Loðna",2],["Makríll",2],
 ["Hákarl",2],["Höfrungur",2],["Kolkrabbi",2],["Marglytta",2],["Krossfiskur",2],["Krabbi",2],
 ["Humar",2],["Rækja",2],["Lúða",2],["Steinbítur",2],["Háhyrningur",2],["Skata",3],
 ["Smokkfiskur",3],["Karfi",3],["Ufsi",3],["Skötuselur",3],["Hrognkelsi",3,"Grásleppa"],
 ["Kræklingur",3],["Ígulker",3],["Hörpuskel",3],["Rostungur",3],["Hnúfubakur",3],
 ["Steypireyður",3],["Hrefna",3],["Búrhvalur",3],["Túnfiskur",3],["Sæskjaldbaka",3,"Skjaldbaka"],
 ["Sæbjúga",4],["Náhvalur",4],["Mjaldur",4],["Langreyður",4],["Sverðfiskur",4],["Sardína",4],
 ["Sæhestur",4,"Sæfákur"],["Kórall",4],["Rauðmagi",4],["Skeldýr",4],["Svampur",5],["Keila",5],
 ["Langa",5],["Blálanga",5],["Gulllax",5],["Tindaskata",5],["Beitukóngur",5],["Sandsíli",5],
 ["Sæfífill",5],["Gráni",5,"Útselur"],["Landselur",4],["Lýsa",5],["Hlýri",5]
]},
{"id":"islendingasogur","texti":"Nefndu persónu úr Íslendingasögunum","svor":[
 ["Njáll",1,"Njáll á Bergþórshvoli"],["Gunnar á Hlíðarenda",1,"Gunnar","Gunnar Hámundarson"],
 ["Egill Skallagrímsson",1,"Egill"],["Grettir",1,"Grettir sterki","Grettir Ásmundarson"],
 ["Hallgerður langbrók",1,"Hallgerður"],["Eiríkur rauði",1],["Leifur heppni",1,"Leifur Eiríksson"],
 ["Bergþóra",2],["Skarphéðinn",2],["Guðrún Ósvífursdóttir",2,"Guðrún"],["Kjartan Ólafsson",2,"Kjartan"],
 ["Gísli Súrsson",2,"Gísli"],["Hrafnkell Freysgoði",2,"Hrafnkell"],["Gunnlaugur ormstunga",2,"Gunnlaugur"],
 ["Skalla-Grímur",2],["Kári Sölmundarson",3,"Kári"],["Bolli Þorleiksson",3,"Bolli"],
 ["Mörður Valgarðsson",3,"Mörður"],["Flosi",3,"Flosi Þórðarson"],["Höskuldur",3],["Glámur",3],
 ["Snorri goði",3],["Helga fagra",3],["Kveldúlfur",3],["Auður djúpúðga",3],
 ["Guðríður Þorbjarnardóttir",3,"Guðríður"],["Þorfinnur karlsefni",3,"Karlsefni"],
 ["Kolskeggur",4],["Hildigunnur",4],["Þorgeir Hávarsson",4],["Þormóður Kolbrúnarskáld",4],
 ["Hrafn Önundarson",4],["Freydís Eiríksdóttir",4,"Freydís"],["Bárður Snæfellsás",4],
 ["Víga-Glúmur",4],["Þórdís Súrsdóttir",4],["Vésteinn",4],["Kormákur",4],["Ósvífur",5],
 ["Hrútur Herjólfsson",5,"Hrútur"],["Valgarður grái",5],["Þráinn Sigfússon",5],["Ketill flatnefur",5],
 ["Ólafur pá",4],["Melkorka",4],["Þorgerður Egilsdóttir",5],["Ásgerður",5],["Arinbjörn hersir",5]
]},
{"id":"hundar","texti":"Nefndu hundategund","svor":[
 ["Labrador",1],["Íslenskur fjárhundur",1,"Íslenski fjárhundurinn"],["Schäfer",1,"Þýskur fjárhundur","Sjeffer"],
 ["Golden retriever",1,"Golden"],["Púðluhundur",2,"Púðla","Púddel"],["Chihuahua",2],["Border collie",2],
 ["Husky",2,"Siberian husky"],["Dalmatíuhundur",2,"Dalmatíu"],["Rottweiler",2],["Mops",2,"Pug"],
 ["Beagle",2],["Yorkshire terrier",2,"Yorkie"],["Bolabítur",3,"Bulldog","Enskur bolabítur","Franskur bolabítur"],
 ["Dobermann",3],["Cavalier",3,"Cavalier King Charles"],["Shih tzu",3],["Boxer",3],
 ["Sankti Bernharðshundur",3,"Bernharðshundur","Sankti Bernharður"],["Stóri Dani",3,"Great dane"],
 ["Mjóhundur",3,"Greyhound"],["Greifingjahundur",3,"Dachshund","Pylsuhundur"],["Cocker spaniel",3],
 ["Corgi",3],["Collie",3],["Pomeranian",3],["Maltese",3,"Maltneskur hundur"],["Schnauzer",3],
 ["Pit bull",3],["Samoyed",4],["Akita",4],["Shiba",4,"Shiba inu"],["Papillon",4],
 ["Nýfundnalandshundur",4,"Nýfundnalands"],["Berner sennen",4],["Whippet",4],["Bichon frise",4],
 ["Alaskan malamute",4,"Malamute"],["Shar pei",4],["Chow chow",4],["Írskur setter",4,"Setter"],
 ["Weimaraner",5],["Basenji",5],["Briard",5],["Vizsla",5],["Afganskur mjóhundur",5,"Afgan"],
 ["Leonberger",5],["Írskur úlfhundur",5],["Puli",5],["Dogo argentino",5]
]},
{"id":"hatidisdagar","texti":"Nefndu dag eða hátíð á íslensku almanaki","svor":[
 ["Jól",1,"Jóladagur"],["Páskar",1,"Páskadagur"],["Aðfangadagur",1],["Gamlárskvöld",1,"Gamlársdagur"],
 ["Nýársdagur",1,"Nýár"],["Bolludagur",1],["Öskudagur",1],["Sumardagurinn fyrsti",1],
 ["Þjóðhátíðardagurinn",1,"17. júní","Sautjándi júní"],["Þorláksmessa",1],["Sprengidagur",2],
 ["Verslunarmannahelgi",2],["Hvítasunna",2,"Hvítasunnudagur"],["Skírdagur",2],["Föstudagurinn langi",2],
 ["Konudagur",2],["Bóndadagur",2],["Þrettándinn",2,"Þrettándi"],["Verkalýðsdagurinn",2,"1. maí","Fyrsti maí"],
 ["Annar í jólum",2],["Sjómannadagurinn",2],["Uppstigningardagur",3],["Jónsmessa",3],
 ["Fyrsti vetrardagur",3],["Dagur íslenskrar tungu",3],["Fullveldisdagurinn",3,"1. desember"],
 ["Annar í páskum",3],["Mæðradagurinn",3],["Valentínusardagur",3],["Hrekkjavaka",3],
 ["Pálmasunnudagur",3],["Menningarnótt",3],["Annar í hvítasunnu",4],["Feðradagurinn",4],
 ["Sumarsólstöður",4],["Vetrarsólstöður",4],["Kvennafrídagurinn",4],["Kvenréttindadagurinn",4,"19. júní"],
 ["Þjóðhátíð",3,"Þjóðhátíð í Eyjum"],["Allraheilagramessa",5],["Kyndilmessa",5],["Hundadagar",5],
 ["Mikjálsmessa",5],["Ólafsmessa",5],["Sumarmál",5],["Góudagur",5,"Góa"],["Þorri",4,"Þorrablót"],
 ["Vorjafndægur",5,"Jafndægur"]
]},
{"id":"baeir","texti":"Nefndu bæ eða kaupstað á Íslandi","daemi":"ekki Reykjavík","svor":[
 ["Akureyri",1],["Hafnarfjörður",1],["Kópavogur",1],["Selfoss",1],["Ísafjörður",1],
 ["Keflavík",1,"Reykjanesbær"],["Vestmannaeyjar",1,"Eyjar"],["Egilsstaðir",2],["Húsavík",2],
 ["Akranes",2,"Skaginn"],["Borgarnes",2],["Höfn",2,"Höfn í Hornafirði"],["Siglufjörður",2,"Sigló"],
 ["Sauðárkrókur",2,"Krókurinn"],["Hveragerði",2],["Grindavík",2],["Mosfellsbær",2],["Garðabær",2],
 ["Blönduós",3],["Dalvík",3],["Ólafsvík",3],["Stykkishólmur",3,"Hólmurinn"],["Grundarfjörður",3],
 ["Hella",3],["Hvolsvöllur",3],["Vík",3,"Vík í Mýrdal"],["Kirkjubæjarklaustur",3,"Klaustur"],
 ["Seyðisfjörður",3],["Neskaupstaður",3,"Norðfjörður"],["Eskifjörður",3],["Reyðarfjörður",3],
 ["Ólafsfjörður",3],["Bolungarvík",3],["Patreksfjörður",3],["Sandgerði",3],["Þorlákshöfn",3],
 ["Eyrarbakki",3],["Stokkseyri",3],["Seltjarnarnes",3],["Fáskrúðsfjörður",4],["Djúpivogur",4],
 ["Breiðdalsvík",4],["Vopnafjörður",4],["Þórshöfn",4],["Raufarhöfn",4],["Hofsós",4],
 ["Skagaströnd",4],["Hvammstangi",4],["Hólmavík",4],["Flateyri",4],["Þingeyri",4],
 ["Tálknafjörður",4],["Bíldudalur",4],["Súðavík",4],["Suðureyri",4],["Búðardalur",4],["Garður",4],
 ["Vogar",4],["Laugarvatn",4],["Flúðir",4],["Reykholt",4],["Hvanneyri",4],["Bifröst",4],
 ["Varmahlíð",4],["Hrísey",4],["Grímsey",4],["Kópasker",5],["Grenivík",5],["Bakkafjörður",5],
 ["Borgarfjörður eystri",5,"Bakkagerði"],["Stöðvarfjörður",5],["Reykhólar",5],["Drangsnes",5],
 ["Árskógssandur",5],["Hauganes",5],["Laugar",5],["Reykjahlíð",5]
]},
{"id":"litir","texti":"Nefndu lit","svor":[
 ["Rauður",1],["Blár",1],["Grænn",1],["Gulur",1],["Svartur",1],["Hvítur",1],["Bleikur",1],
 ["Fjólublár",1],["Appelsínugulur",2],["Brúnn",2],["Grár",2],["Ljósblár",2],["Dökkblár",2],
 ["Gylltur",3,"Gull"],["Silfraður",3,"Silfur"],["Túrkís",3,"Grænblár"],["Drapplitaður",3,"Beis","Beige"],
 ["Vínrauður",3],["Ljósgrænn",3],["Dökkgrænn",3],["Blágrænn",4],["Ólífugrænn",4],["Lillablár",4,"Lilla"],
 ["Bordó",4],["Magenta",4],["Indígó",4],["Rjómahvítur",4,"Kremaður"],["Myntugrænn",4],
 ["Sinnepsgulur",4],["Ryðrauður",4,"Ryðbrúnn"],["Laxableikur",4],["Koparlitaður",4],["Sægrænn",4],
 ["Kóralrauður",5],["Okkurgulur",5,"Okkur"],["Karmínrauður",5],["Skarlatsrauður",5],["Heiðblár",5],
 ["Fagurgrænn",5],["Kóngablár",4],["Ljósrauður",3],["Mosagrænn",4],["Himinblár",4],["Antrasít",5],
 ["Fílabeinshvítur",5],["Rúbínrauður",5],["Smaragðsgrænn",5],["Blásvartur",5]
]},
{"id":"solkerfid","texti":"Nefndu hnött í sólkerfinu","daemi":"reikistjörnur, tungl, dvergreikistjörnur…","svor":[
 ["Jörðin",1,"Jörð"],["Mars",1],["Júpíter",1],["Satúrnus",1],["Venus",1],["Sólin",1,"Sól"],
 ["Tunglið",1,"Máninn","Tungl","Máni"],["Merkúríus",2],["Úranus",2],["Neptúnus",2],["Plútó",2],
 ["Halastjarna",3,"Halleyjarhalastjarnan"],["Ceres",4],["Evrópa",4],["Íó",4],["Títan",4],
 ["Ganýmedes",4],["Kallistó",5],["Fóbos",5],["Deimos",5],["Tríton",5],["Enkeladus",5],["Eris",5],
 ["Karon",5],["Haumea",5],["Makemake",5],["Vesta",5],["Mímas",5],["Títanía",5],["Óberon",5]
]},
{"id":"tre","texti":"Nefndu tré eða runna sem vex á Íslandi","svor":[
 ["Birki",1,"Björk","Ilmbjörk"],["Reyniviður",1,"Reynir","Reynitré"],["Fura",2],["Greni",2],
 ["Ösp",2,"Alaskaösp"],["Víðir",2],["Lerki",2,"Lerkitré"],["Grenitré",2],["Gulvíðir",3],
 ["Einir",3],["Sitkagreni",3],["Stafafura",3],["Hlynur",3],["Gullregn",3],["Selja",3],["Rifs",3,"Rifsberjarunni"],
 ["Loðvíðir",4],["Grávíðir",4],["Blágreni",4],["Elri",4,"Ölur","Gráelri"],["Beyki",4],["Askur",4],
 ["Eik",4],["Kirsuberjatré",4],["Eplatré",4],["Sólberjarunni",4],["Heggur",4],["Rós",4,"Rósarunni","Ígulrós"],
 ["Fjallaþinur",5],["Blæösp",5],["Kristþyrnir",5],["Mispill",5,"Koparmispill"],["Kvistur",5],
 ["Ýviður",5],["Bergfura",5],["Lindifura",5],["Hvítgreni",5],["Fjallagullregn",5],["Dvergbirki",5,"Fjalldrapi"],
 ["Sýrena",5],["Blátoppur",5],["Snækóróna",5],["Þyrnirós",5],["Sitkaelri",5]
]},
{"id":"tonlist","texti":"Nefndu íslenskan tónlistarmann eða hljómsveit","svor":[
 ["Björk",1],["Sigur Rós",1],["Of Monsters and Men",1,"OMAM"],["Laufey",1],["Páll Óskar",1],
 ["Bubbi Morthens",1,"Bubbi"],["Stuðmenn",2],["Sálin hans Jóns míns",2,"Sálin"],["Ásgeir Trausti",2,"Ásgeir"],
 ["Hatari",2],["Emilíana Torrini",2],["Sykurmolarnir",2,"Sugarcubes"],["GusGus",2],["Kaleo",2],
 ["Daði Freyr",2,"Daði"],["Nýdönsk",2],["Megas",2],["Baggalútur",2],["Herra Hnetusmjör",2],
 ["Emmsjé Gauti",2],["Bríet",2],["Friðrik Dór",2],["Jón Jónsson",2],["Helgi Björnsson",2],
 ["Mugison",3],["Retro Stefson",3],["Hjálmar",3],["Skálmöld",3],["FM Belfast",3],["Ólafur Arnalds",3],
 ["Hildur Guðnadóttir",3],["Víkingur Heiðar",3,"Víkingur Heiðar Ólafsson"],["Valdimar",3],["Jónsi",3],
 ["Ellý Vilhjálms",3],["Vilhjálmur Vilhjálmsson",3,"Villi Vill"],["Hljómar",3],["Stjórnin",3],
 ["Todmobile",3],["Sigga Beinteins",3],["Aron Can",3],["GDRN",3],["Auður",3],["Raggi Bjarna",3],
 ["Diddú",3],["Kristján Jóhannsson",3],["Reykjavíkurdætur",3],["HAM",3],["Quarashi",3],
 ["XXX Rottweiler hundar",3,"Rottweiler"],["Mammút",4],["Amiina",4],["Múm",4],["Jóhann Jóhannsson",4],
 ["Haukur Morthens",4],["Trúbrot",4],["Spilverk þjóðanna",4],["Brunaliðið",4],["Agent Fresco",4],
 ["Sólstafir",4],["Dimma",4],["Tappi Tíkarrass",4],["Botnleðja",4],["Hjaltalín",4],["Moses Hightower",4],
 ["Purrkur Pillnikk",5],["Þeyr",5],["Árstíðir",5],["Grafík",5],["Mezzoforte",4],["Ríó tríó",4]
]},
{"id":"thorramatur","texti":"Nefndu þorramat","svor":[
 ["Hákarl",1,"Kæstur hákarl"],["Hrútspungar",1,"Súrir hrútspungar","Pungar"],["Svið",1,"Sviðakjammi"],
 ["Harðfiskur",1],["Hangikjöt",1],["Sviðasulta",2],["Slátur",2],["Blóðmör",2],["Lifrarpylsa",2],
 ["Rófustappa",2],["Flatkaka",2,"Flatbrauð"],["Rúgbrauð",2],["Brennivín",2],["Lundabaggi",3],
 ["Síld",3,"Marineruð síld"],["Saltkjöt",3],["Smjör",3],["Súr hvalur",4,"Hvalrengi","Rengi"],
 ["Magáll",4],["Svínasulta",4],["Hverabrauð",4],["Selshreifar",5],["Bringukollar",5],
 ["Sviðalappir",5],["Kartöflumús",3,"Uppstúfur","Jafningur"],["Hrossabjúgu",5],["Súrmatur",3],
 ["Laufabrauð",4],["Lambasulta",4]
]},
{"id":"liffaeri","texti":"Nefndu líffæri","svor":[
 ["Hjarta",1],["Lungu",1,"Lunga"],["Heili",1],["Lifur",1],["Nýru",1,"Nýra"],["Magi",1],
 ["Húð",2],["Þarmar",2,"Garnir"],["Botnlangi",2],["Milta",3],["Bris",3],["Gallblaðra",3],
 ["Þvagblaðra",3,"Blaðra"],["Vélinda",3],["Barki",3],["Skjaldkirtill",3],["Ristill",3],
 ["Smáþarmar",3],["Leg",3],["Hálskirtlar",3],["Eggjastokkar",4],["Nýrnahettur",4],["Mæna",4],
 ["Barkakýli",4],["Þind",4],["Eitlar",4],["Beinmergur",4],["Blöðruhálskirtill",4],["Litli heili",4],
 ["Eistu",3,"Eista"],["Tunga",3],["Augu",2,"Auga"],["Hóstarkirtill",5],["Heiladingull",5],
 ["Skeifugörn",5],["Furukirtill",5,"Heilaköngull"],["Kalkkirtill",5],
 ["Botnristill",5],["Endaþarmur",4],["Brjóstkirtill",5]
]},
{"id":"thjodsogur","texti":"Nefndu veru eða persónu úr íslenskum þjóðsögum","svor":[
 ["Grýla",1],["Leppalúði",1],["Jólakötturinn",1],["Huldufólk",1,"Álfar","Álfur"],["Tröll",1,"Tröllkona","Skessa"],
 ["Djákninn á Myrká",2,"Djákninn"],["Lagarfljótsormurinn",2,"Ormurinn"],["Sæmundur fróði",2],
 ["Bakkabræður",2],["Búkolla",2],["Draugur",2,"Draugar","Afturganga"],["Kölski",2,"Djöfullinn","Andskotinn"],
 ["Móri",3,"Írafellsmóri"],["Skotta",3],["Nykur",3],["Marbendill",3],["Skuggabaldur",3],["Tilberi",3],
 ["Útilegumenn",3,"Útilegumaður"],["Galdra-Loftur",3],["Gilitrutt",3],["Uppvakningur",3],["Fylgja",3],
 ["Hafmeyja",3,"Hafmey"],["Selkona",3],["Fjalla-Eyvindur",3,"Eyvindur"],["Halla",4],["Fjörulalli",4],
 ["Sending",4],["Þorgeirsboli",4],["Skoffín",4],["Mókollur",5],["Hörgslandsmóri",5],["Urðarköttur",5],
 ["Finngálkn",5],["Skrímsli",3],["Katla",4],
 ["Jólasveinarnir",2,"Jólasveinn"],["Bergbúi",4],["Landvættir",4]
]},
{"id":"fatnadur","texti":"Nefndu flík","svor":[
 ["Peysa",1],["Buxur",1],["Skyrta",1],["Kjóll",1],["Úlpa",1],["Sokkar",1,"Sokkur"],["Húfa",1],
 ["Vettlingar",1,"Vettlingur"],["Bolur",1,"Stuttermabolur"],["Jakki",2],["Pils",2],["Stuttbuxur",2],
 ["Gallabuxur",2],["Nærbuxur",2],["Trefill",2],["Hanskar",2],["Lopapeysa",2],["Hettupeysa",2],
 ["Brjóstahaldari",3,"Haldari"],["Regnkápa",3],["Kápa",3],["Frakki",3],["Vesti",3],
 ["Joggingbuxur",3,"Íþróttabuxur"],["Náttföt",3],["Sloppur",3],["Leggings",3,"Gammosíur"],
 ["Sundbolur",3],["Sundskýla",3],["Bindi",3],["Belti",3],["Hattur",3],["Derhúfa",3],
 ["Sokkabuxur",3],["Smekkbuxur",4],["Slaufa",4],["Lambhúshetta",4],["Smóking",4],["Upphlutur",4],
 ["Peysuföt",4],["Skotthúfa",4],["Svunta",4],["Pollagalli",4,"Pollabuxur"],["Kjólföt",5],
 ["Ponsjó",5],["Sarí",5],["Kímónó",5],["Skautbúningur",5],["Kufl",5],["Möttull",5],["Hempa",5],
 ["Samfestingur",4],["Ullarnærföt",4],["Ennisband",5],["Legghlífar",5]
]}
];
