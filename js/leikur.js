// Hrafnaþing: leikjaflæði, tímataka, vistun, deiling, notendur,
// stigatafla og dómur fjölskyldunnar um umdeild svör.
(function () {
  "use strict";

  var FJOLDI = 7;                       // spurningar í leik
  var STIG = [0, 20, 40, 60, 80, 100];  // stig eftir flokki
  var UMDEILT_STIG = 10;                // svar sem leikmaður stendur við, þar til dæmt er
  var SJALFGEFINN_TIMI = 40;
  var GEYMSLA = "hrafnathing-v1";
  var MERKI = ["⬜", "🟨", "🟧", "🟥", "🟪", "🌟"];
  var FLOKKSHEITI = ["", "Algengt svar", "Nokkuð algengt", "Í meðallagi", "Sjaldgæft svar", "Mjög sjaldgæft!"];
  var SKJAIR = ["forsida", "leikur", "lok", "innskraning", "stigatafla", "domstoll"];

  var BANKI = window.SPURNINGAR || [];
  // Spurningar með of fá möguleg svör eru merktar "haett". Þær detta út frá og með
  // þessum degi, svo að leikir fyrri daga breytist ekki.
  var HAETT_FRA = "2026-12-27";
  var ELDRI = BANKI.filter(function (q) { return !q.fra; });   // bankinn fyrir þann dag
  var VIRKAR = BANKI.filter(function (q) { return !q.haett; });
  var BEYGINGAR = window.BEYGINGAR || {};
  var S = window.Samsvorun;
  var G = window.Gagnagrunnur;
  var ordasafn = null;                  // fyrir uppástungur um stafsetningu, byggt við fyrsta leik

  // ---------- hjálparföll ----------
  function $(id) { return document.getElementById(id); }
  function syna(id) {
    SKJAIR.forEach(function (s) { $(s).hidden = s !== id; });
    window.scrollTo(0, 0);
  }
  function el(tag, cls, texti) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texti !== undefined) e.textContent = texti;
    return e;
  }
  function innskrad() { return G.virkt && !!G.notandi(); }

  function dagsetning(d) {
    d = d || new Date();
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (dd < 10 ? "0" : "") + dd;
  }
  function fallegDags(lykill) {
    var p = lykill.split("-");
    return parseInt(p[2], 10) + "." + parseInt(p[1], 10) + "." + p[0];
  }
  function dagnumer(lykill) {
    var p = lykill.split("-");
    return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
  }

  function slembi(fraeda) { // mulberry32
    return function () {
      fraeda |= 0; fraeda = (fraeda + 0x6D2B79F5) | 0;
      var t = Math.imul(fraeda ^ (fraeda >>> 15), 1 | fraeda);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function stokka(listi, rnd) {
    var a = listi.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Sömu spurningar fyrir alla á sama degi. Farið er í gegnum allan bankann
  // í stokkaðri röð áður en nokkur spurning endurtekur sig.
  // Nýr hringur hófst HAETT_FRA; þá fara spurningar síðustu tveggja daga á undan aftast.
  function spurningarDagsins(lykill) {
    var nytt = lykill >= HAETT_FRA;
    var banki = nytt ? VIRKAR : ELDRI;
    var N = banki.length, valdar = [], cache = {};
    var i = (dagnumer(lykill) - (nytt ? dagnumer(HAETT_FRA) : 0)) * FJOLDI;
    while (valdar.length < Math.min(FJOLDI, N)) {
      var umf = Math.floor(i / N);
      if (!cache[umf]) {
        cache[umf] = stokka(banki, slembi(umf * 7919 + 13));
        if (nytt && umf === 0) cache[umf] = nyspiladarAftast(cache[umf]);
      }
      var q = cache[umf][i % N];
      if (valdar.indexOf(q) === -1) valdar.push(q);
      i++;
    }
    return valdar;
  }
  function nyspiladarAftast(listi) {
    var nyspiladar = spurningarDagsins("2026-12-25").concat(spurningarDagsins("2026-12-26"));
    function er(q) { return nyspiladar.indexOf(q) !== -1; }
    return listi.filter(function (q) { return !er(q); }).concat(listi.filter(er));
  }

  function merkiFyrir(r) {
    if (!r.umdeilt) return MERKI[r.flokkur || 0];
    if (r.domur === "samthykkt") return MERKI[r.flokkur || 0];
    if (r.domur === "hafnad") return MERKI[0];
    return "❓";
  }

  // ---------- vistun í vafranum ----------
  function lesa() {
    try {
      var g = JSON.parse(localStorage.getItem(GEYMSLA)) || {};
      g.saga = g.saga || {}; g.osent = g.osent || {};
      return g;
    } catch (e) { return { saga: {}, osent: {} }; }
  }
  function vista(gogn) {
    try { localStorage.setItem(GEYMSLA, JSON.stringify(gogn)); } catch (e) { /* t.d. huliðsgluggi */ }
  }
  function rod() { // dagar í röð sem leikur dagsins hefur verið kláraður
    var saga = lesa().saga, d = new Date(), n = 0;
    if (!(saga[dagsetning(d)] || {}).lokid) d.setDate(d.getDate() - 1);
    while ((saga[dagsetning(d)] || {}).lokid) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function vistaStadbundid(dags, nidurstodur, lokid) {
    var gogn = lesa();
    gogn.saga[dags] = { nidurstodur: nidurstodur, lokid: lokid };
    vista(gogn);
  }

  // ---------- samskipti við gagnagrunn ----------
  // Sendir leik á gagnagrunninn; ef það mistekst er reynt aftur næst.
  function sendaLeik(dags, nidurstodur, lokid) {
    if (!innskrad()) return Promise.resolve(null);
    return G.vistaLeik(dags, nidurstodur, lokid).then(function (r) {
      var gogn = lesa();
      delete gogn.osent[dags];
      if (r && r.nidurstodur && r.nidurstodur.length >= nidurstodur.length) {
        gogn.saga[dags] = { nidurstodur: r.nidurstodur, lokid: r.lokid };
      }
      vista(gogn);
      return r;
    }, function () {
      var gogn = lesa(); gogn.osent[dags] = true; vista(gogn);
      return null;
    });
  }
  function sendaOsent() {
    if (!innskrad()) return;
    var gogn = lesa();
    Object.keys(gogn.osent).forEach(function (dags) {
      var v = gogn.saga[dags];
      if (v) sendaLeik(dags, v.nidurstodur, v.lokid);
    });
    // Leikur dagsins spilaður áður en notandi skráði sig inn
    var dags = dagsetning(), v = gogn.saga[dags];
    if (v && v.nidurstodur.length) sendaLeik(dags, v.nidurstodur, v.lokid);
  }

  // Svör sem fjölskyldan hefur samþykkt bætast við svaralistana.
  var samthykktHladid = Promise.resolve();
  function hladaSamthykktum() {
    if (!G.virkt) return;
    samthykktHladid = G.samthykktSvor().then(function (listi) {
      (listi || []).forEach(function (s) {
        var q = BANKI.filter(function (x) { return x.id === s.spurning; })[0];
        if (q) S.baetaVidSvari(q, s.svar, s.flokkur, s.leidrett);
      });
    }, function () { /* leikurinn virkar án þeirra */ });
  }
  function bidaEftir(loford, ms) {
    return Promise.race([loford, new Promise(function (r) { setTimeout(r, ms); })]);
  }

  // ---------- staða leiks ----------
  var leikur = null;   // { hamur, dags, spurningar, nidurstodur }
  var umferd = null;   // { spurning, undirbuid, rangt, lokid, timi, byrjun, teljari }

  function byrjaLeik(hamur) {
    var dags = dagsetning();
    var hnappar = [$("spila-dag"), $("spila-aefing")];
    hnappar.forEach(function (h) { h.disabled = true; });
    var bid = [bidaEftir(samthykktHladid, 3000)];
    if (hamur === "dagur" && innskrad()) {
      bid.push(bidaEftir(G.saekjaLeik(dags).then(function (r) {
        var stad = lesa().saga[dags];
        if (r && r.nidurstodur && (!stad || r.lokid || r.nidurstodur.length >= stad.nidurstodur.length)) {
          vistaStadbundid(dags, r.nidurstodur, r.lokid);
        }
      }, function () {}), 4000));
    }
    Promise.all(bid).then(function () {
      hnappar.forEach(function (h) { h.disabled = false; });
      if (hamur === "dagur") {
        var vistad = lesa().saga[dags];
        leikur = { hamur: hamur, dags: dags, spurningar: spurningarDagsins(dags),
                   nidurstodur: vistad ? vistad.nidurstodur : [] };
        if (vistad && vistad.lokid) return synaLok();
      } else {
        leikur = { hamur: hamur, dags: dags, nidurstodur: [],
                   spurningar: stokka(VIRKAR, Math.random).slice(0, FJOLDI) };
      }
      if (!ordasafn) ordasafn = S.byggjaOrdasafn(BANKI, BEYGINGAR, (window.NOFN || "").split(" "));
      syna("leikur");
      naestaSpurning();
    });
  }

  function vistaLeik() {
    if (leikur.hamur !== "dagur") return;
    var lokid = leikur.nidurstodur.length >= leikur.spurningar.length;
    vistaStadbundid(leikur.dags, leikur.nidurstodur, lokid);
    var dags = leikur.dags, n = leikur.nidurstodur.length;
    sendaLeik(dags, leikur.nidurstodur, lokid).then(function (r) {
      // Uppfæra með dómum frá gagnagrunni ef leikurinn er enn sá sami
      if (r && r.nidurstodur && leikur && leikur.dags === dags && r.nidurstodur.length === n) {
        leikur.nidurstodur = r.nidurstodur;
        if (!$("lok").hidden) synaLok();
      }
    });
  }

  function naestaSpurning() {
    var nr = leikur.nidurstodur.length;
    if (nr >= leikur.spurningar.length) return synaLok();
    var q = leikur.spurningar[nr];
    umferd = { spurning: q, undirbuid: S.undirbua(q, BEYGINGAR), rangt: [], lokid: false,
               timi: q.timi || SJALFGEFINN_TIMI, byrjun: performance.now() };

    $("hamur").textContent = leikur.hamur === "dagur" ? "Leikur dagsins" : "Æfing";
    $("nr").textContent = "Spurning " + (nr + 1) + " af " + leikur.spurningar.length;
    $("spurning").textContent = q.texti;
    $("daemi").textContent = q.daemi || "";
    $("skilabod").textContent = "";
    $("standa").hidden = true;
    $("uppastunga").hidden = true;
    $("rangt").textContent = "";
    $("svarform").hidden = false;
    $("nidurstada").hidden = true;
    var inn = $("svar");
    inn.value = "";
    inn.disabled = false;
    inn.focus();
    framvinda();
    umferd.teljari = setInterval(tifa, 100);
  }

  function framvinda() {
    var bar = $("timastika");
    bar.innerHTML = "";
    leikur.spurningar.forEach(function (q, i) {
      var r = leikur.nidurstodur[i];
      bar.appendChild(el("span", "punktur" + (i === leikur.nidurstodur.length ? " nuna" : ""),
                         r ? merkiFyrir(r) : ""));
    });
  }

  function tifa() {
    var eftir = umferd.timi - (performance.now() - umferd.byrjun) / 1000;
    var hlutfall = Math.max(0, eftir / umferd.timi);
    $("klukka").textContent = Math.ceil(Math.max(0, eftir));
    $("klukkustika").style.width = (hlutfall * 100) + "%";
    $("klukkustika").classList.toggle("lagt", eftir < 10);
    if (eftir <= 0) ljuka({ stig: 0, flokkur: 0, svar: "", astaeda: "timi" });
  }

  function senda(e) {
    e.preventDefault();
    if (umferd.lokid) return;
    var gildi = $("svar").value.trim();
    if (!gildi) return;
    var r = S.finna(gildi, umferd.undirbuid);
    if (r) {
      return ljuka({ svar: gildi, birting: r.birting, flokkur: r.flokkur,
                     stig: STIG[r.flokkur], threp: r.threp });
    }
    if (umferd.rangt.indexOf(gildi) === -1) umferd.rangt.push(gildi);
    $("skilabod").textContent = "„" + gildi + "“ er ekki á listanum. Reyndu aftur!";
    $("rangt").textContent = umferd.rangt.length > 1 ? "Reynt: " + umferd.rangt.join(", ") : "";
    $("standa").hidden = false;
    $("standa").textContent = "Ég stend við „" + gildi + "“ (" + UMDEILT_STIG + " stig, fer í dóm ❓)";
    $("standa").dataset.svar = gildi;
    var tillaga = S.uppastunga(gildi, umferd.spurning, umferd.undirbuid, ordasafn);
    if (tillaga && umferd.rangt.indexOf(tillaga) !== -1) tillaga = null;
    $("uppastunga").hidden = !tillaga;
    $("uppastunga").textContent = tillaga ? "✏️ Áttirðu við „" + tillaga + "“?" : "";
    $("uppastunga").dataset.svar = tillaga || "";
    var kort = $("spurningakort");
    kort.classList.remove("hrista"); void kort.offsetWidth; kort.classList.add("hrista");
    $("svar").select();
  }

  // Leikmaður þiggur leiðrétta stafsetningu: hún er send inn sem nýtt svar.
  function thiggjaUppastungu(e) {
    $("svar").value = $("uppastunga").dataset.svar;
    senda(e);
  }

  function standaVid() {
    var gildi = $("standa").dataset.svar;
    ljuka({ svar: gildi, birting: gildi, flokkur: 0, stig: UMDEILT_STIG, umdeilt: true });
  }

  function sleppa() { ljuka({ stig: 0, flokkur: 0, svar: "", astaeda: "sleppt" }); }

  function ljuka(res) {
    if (umferd.lokid) return;
    umferd.lokid = true;
    clearInterval(umferd.teljari);
    var q = umferd.spurning;
    var faersla = { id: q.id, texti: q.texti, svar: res.svar, birting: res.birting || "",
                    flokkur: res.flokkur, stig: res.stig, umdeilt: !!res.umdeilt };
    if (res.umdeilt) faersla.lykill = S.fold(res.svar);
    leikur.nidurstodur.push(faersla);
    if (res.umdeilt && leikur.hamur !== "dagur" && innskrad()) {
      faersla.sent = "sendi";
      G.sendaUmdeilt(leikur.dags, q.id, q.texti, res.svar, faersla.lykill).then(function (r) {
        faersla.sent = "ja";
        if (r && r.stada !== "opid") faersla.domur = r.stada;
        if (r && r.stada === "samthykkt" && r.leidrett) faersla.leidrett = r.leidrett;
      }, function () { faersla.sent = "villa"; }).then(function () {
        if (!$("lok").hidden) synaLok();
      });
    }
    vistaLeik();
    framvinda();

    $("svar").disabled = true;
    $("svarform").hidden = true;
    $("skilabod").textContent = "";
    $("rangt").textContent = "";
    var nid = $("nidurstada");
    nid.hidden = false;
    nid.className = "nidurstada flokkur" + (res.umdeilt ? "-umdeilt" : res.flokkur);

    $("nid-stig").textContent = "+" + res.stig;
    var fyrirsogn, skyring = "";
    if (res.umdeilt) {
      fyrirsogn = "Umdeilt svar ❓";
      skyring = !innskrad()
        ? "„" + res.svar + "“ fer í dóm fjölskyldunnar þegar þú deilir niðurstöðunum."
        : leikur.hamur === "dagur"
        ? "„" + res.svar + "“ fer í dóm fjölskyldunnar. Ef meirihlutinn samþykkir færðu full stig."
        : "„" + res.svar + "“ fer í dóm fjölskyldunnar. Í æfingu fást engin aukastig, en ef það er samþykkt bætist það á svaralistann.";
    } else if (res.astaeda === "timi") {
      fyrirsogn = "Tíminn er búinn";
    } else if (res.astaeda === "sleppt") {
      fyrirsogn = "Sleppt";
    } else {
      fyrirsogn = MERKI[res.flokkur] + " " + FLOKKSHEITI[res.flokkur];
      skyring = res.threp > 1 ? "„" + res.svar + "“ var samþykkt sem " + res.birting + "." : res.birting;
    }
    $("nid-fyrirsogn").textContent = fyrirsogn;
    $("nid-skyring").textContent = skyring;

    // Sýna nokkur sjaldgæf svör sem hefðu gefið fleiri stig.
    var haest = Math.max.apply(null, q.svor.map(function (s) { return s[1]; }));
    var sjaldgaef = stokka(q.svor.filter(function (s) { return s[1] === haest && s[0] !== res.birting; }),
                           Math.random).slice(0, 4).map(function (s) { return s[0]; });
    $("nid-sjaldgaef").textContent = sjaldgaef.length && res.flokkur < haest
      ? "Sjaldgæf svör (" + STIG[haest] + " stig): " + sjaldgaef.join(", ")
      : "";

    var naesta = $("naesta");
    naesta.textContent = leikur.nidurstodur.length >= leikur.spurningar.length ? "Sjá niðurstöður" : "Næsta spurning";
    naesta.focus();
  }

  // ---------- lokaskjár ----------
  function samtals(n) { return n.reduce(function (a, r) { return a + (r.stig || 0); }, 0); }

  function deilitexti() {
    var n = leikur.nidurstodur;
    var titill = leikur.hamur === "dagur" ? "Hrafnaþing " + fallegDags(leikur.dags) : "Hrafnaþing (æfing)";
    var t = titill + ": " + samtals(n) + "/" + (n.length * 100) + " stig\n" + n.map(merkiFyrir).join("");
    var umdeild = n.filter(function (r) { return r.umdeilt && r.domur !== "samthykkt" && r.domur !== "hafnad"; });
    if (umdeild.length) {
      t += "\n" + (innskrad() ? "Bíður dóms í Hrafnaþingi:\n" : "Umdeilt, á þetta að gilda?\n") +
           umdeild.map(function (r) { return "❓ " + r.texti + ": „" + r.svar + "“"; }).join("\n");
    }
    return t;
  }

  function synaLok() {
    syna("lok");
    var n = leikur.nidurstodur, alls = samtals(n);
    $("lok-titill").textContent = leikur.hamur === "dagur" ? "Leikur dagsins " + fallegDags(leikur.dags) : "Æfingaleik lokið";
    $("lok-stig").textContent = alls;
    $("lok-af").textContent = "af " + (n.length * 100) + " mögulegum";
    $("lok-merki").textContent = n.map(merkiFyrir).join("");
    $("lok-rod").textContent = leikur.hamur === "dagur" ? rodTexti(rod()) : "";

    var listi = $("lok-listi");
    listi.innerHTML = "";
    n.forEach(function (r) {
      var li = el("li");
      li.appendChild(el("span", "lok-q", r.texti));
      var svar;
      if (r.umdeilt) {
        var stada = r.domur === "samthykkt" ? "✅ samþykkt" : r.domur === "hafnad" ? "❌ hafnað"
                  : r.sent === "villa" ? "⚠️ náðist ekki að senda í dóm"
                  : leikur.hamur !== "dagur" && !innskrad() ? "❓ umdeilt" : "❓ bíður dóms";
        svar = r.svar + (r.domur === "samthykkt" && r.leidrett ? " → " + r.leidrett : "") + " · " + stada;
      } else {
        svar = r.birting || r.svar || "—";
      }
      li.appendChild(el("span", "lok-a", svar));
      li.appendChild(el("span", "lok-s", String(r.stig)));
      listi.appendChild(li);
    });
    $("deila-texti").textContent = deilitexti();
    $("afritad").textContent = "";
    var dagur = leikur.hamur === "dagur";
    $("lok-tafla").hidden = !(dagur && innskrad());
    $("lok-skra").hidden = !(dagur && G.virkt && !innskrad());
  }

  function rodTexti(n) {
    if (!n) return "";
    return "🔥 " + n + (n % 10 === 1 && n % 100 !== 11 ? " dagur" : " dagar") + " í röð";
  }

  function deila() {
    var t = deilitexti();
    if (navigator.share && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      navigator.share({ text: t }).catch(function () {});
      return;
    }
    afrita(t);
  }
  function afrita(t) {
    var ok = function () { $("afritad").textContent = "Afritað! Límdu það í fjölskylduspjallið."; };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(t).then(ok, function () { gamaldagsAfrit(t); ok(); });
    } else { gamaldagsAfrit(t); ok(); }
  }
  function gamaldagsAfrit(t) {
    var ta = el("textarea"); ta.value = t; document.body.appendChild(ta);
    ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove();
  }

  // ---------- forsíða ----------
  function uppfaeraForsidu() {
    var dags = dagsetning(), vistad = lesa().saga[dags];
    $("dagur-dags").textContent = fallegDags(dags);
    var hnappur = $("spila-dag");
    if (vistad && vistad.lokid) hnappur.textContent = "Sjá niðurstöðu dagsins (" + samtals(vistad.nidurstodur) + " stig)";
    else if (vistad && vistad.nidurstodur.length) hnappur.textContent = "Halda áfram með leik dagsins";
    else hnappur.textContent = "Spila leik dagsins";
    $("forsida-rod").textContent = rodTexti(rod());

    var n = G.virkt ? G.notandi() : null;
    $("notandi").hidden = !G.virkt;
    $("notandi-inni").hidden = !n;
    $("notandi-uti").hidden = !!n;
    $("fjolskylda").hidden = !n;
    if (n) {
      $("notandi-nafn").textContent = n.nafn;
      $("domstoll-fjoldi").textContent = "";
      G.umdeild().then(function (r) {
        var bida = r.svor.filter(function (s) { return !s.mitt_svar && !s.minn; }).length;
        $("domstoll-fjoldi").textContent = bida ? " (" + bida + ")" : "";
      }, function () {});
    }
    syna("forsida");
  }

  // ---------- innskráning ----------
  var nyskraning = false;
  function synaInnskraningu(ny) {
    nyskraning = !!ny;
    $("innskra-titill").textContent = nyskraning ? "Nýskráning" : "Innskráning";
    $("innskra-skipta").textContent = nyskraning ? "Áttu þegar aðgang? Skráðu þig inn" : "Nýr í fjölskyldunni? Nýskráðu þig";
    $("innskra-hnappur").textContent = nyskraning ? "Nýskrá" : "Skrá inn";
    $("innskra-nyskra-texti").hidden = !nyskraning;
    $("innskra-villa").textContent = "";
    var n = G.notandi();
    if (n && !$("innskra-kodi").value) $("innskra-kodi").value = n.kodi;
    syna("innskraning");
    $("innskra-nafn").focus();
  }
  function innskraSenda(e) {
    e.preventDefault();
    var nafn = $("innskra-nafn").value.trim(), pin = $("innskra-pin").value.trim(),
        kodi = $("innskra-kodi").value.trim();
    $("innskra-villa").textContent = "";
    if (!nafn) return ($("innskra-villa").textContent = "Skrifaðu nafnið þitt.");
    if (!/^[0-9]{4}$/.test(pin)) return ($("innskra-villa").textContent = "PIN á að vera 4 tölustafir.");
    if (kodi.length < 4) return ($("innskra-villa").textContent = "Fjölskyldukóðinn er minnst 4 stafir.");
    var h = $("innskra-hnappur"); h.disabled = true;
    (nyskraning ? G.nyskra(kodi, nafn, pin) : G.innskra(kodi, nafn, pin)).then(function () {
      h.disabled = false;
      $("innskra-pin").value = "";
      var g = lesa(); g.skradHer = true; vista(g);
      sendaOsent();
      uppfaeraForsidu();
    }, function (villa) {
      h.disabled = false;
      var t = villa.message;
      if (!nyskraning && /fjölskyldukóði|nafn eða PIN/i.test(t)) {
        t += " Ef þú hefur ekki skráð þig áður skaltu smella á „Nýr í fjölskyldunni? Nýskráðu þig“ hér fyrir neðan.";
      }
      $("innskra-villa").textContent = t;
    });
  }
  function utskra() {
    if (!confirm("Viltu skrá þig út? Leikir sem þegar eru vistaðir haldast.")) return;
    G.utskra();
    uppfaeraForsidu();
  }
  function breytaPin() {
    var nytt = prompt("Nýtt PIN (4 tölustafir):");
    if (nytt === null) return;
    nytt = nytt.trim();
    if (!/^[0-9]{4}$/.test(nytt)) return alert("PIN á að vera 4 tölustafir.");
    G.breytaPin(nytt).then(function () { alert("PIN hefur verið breytt."); },
                           function (v) { alert(v.message); });
  }

  // ---------- stigatafla ----------
  var toflugogn = null, toflutegund = "dagur";
  function synaStigatoflu() {
    syna("stigatafla");
    $("tafla-efni").innerHTML = "";
    $("tafla-skilabod").textContent = "Sæki stigatöflu…";
    G.stigatafla(dagsetning()).then(function (r) {
      toflugogn = r;
      $("tafla-skilabod").textContent = "";
      teiknaToflu();
    }, function (v) { $("tafla-skilabod").textContent = v.message; });
  }
  function lengstaRod(dagar) {
    var best = 0, nu = 0, fyrri = null;
    dagar.forEach(function (d) {
      var n = dagnumer(d);
      nu = fyrri !== null && n === fyrri + 1 ? nu + 1 : 1;
      if (nu > best) best = nu;
      fyrri = n;
    });
    return best;
  }
  function teiknaToflu() {
    Array.prototype.forEach.call(document.querySelectorAll(".flipi"), function (f) {
      f.classList.toggle("valinn", f.dataset.tegund === toflutegund);
      f.setAttribute("aria-selected", f.dataset.tegund === toflutegund);
    });
    var efni = $("tafla-efni");
    efni.innerHTML = "";
    if (!toflugogn) return;
    var rodir = toflugogn[toflutegund] || [];
    var skyring = {
      dagur: "Leikur dagsins " + fallegDags(dagsetning()),
      vika: "Frá mánudeginum " + fallegDags(toflugogn.vika_fra) + ". Samtala 5 bestu daga.",
      manudur: "Það sem af er mánuðinum. Samtala 20 bestu daga.",
      allt: "Meðaltal á leik frá upphafi. Sæti fæst eftir 10 leiki."
    }[toflutegund];
    efni.appendChild(el("p", "tafla-skyring", skyring));
    if (!rodir.length) {
      efni.appendChild(el("p", "tafla-tom", toflutegund === "dagur"
        ? "Enginn hefur klárað leik dagsins enn. Vertu fyrst(ur)!" : "Engir leikir enn."));
      return;
    }
    var tafla = el("table", "tafla");
    var haus = el("tr");
    var dalkar = toflutegund === "allt" ? ["", "Nafn", "Meðaltal", "Leikir", "Stig alls", "Lengsta röð"]
               : toflutegund === "dagur" ? ["", "Nafn", "Stig"] : ["", "Nafn", "Stig", "Leikir"];
    dalkar.forEach(function (d) { haus.appendChild(el("th", null, d)); });
    tafla.appendChild(el("thead")).appendChild(haus);
    var tbody = el("tbody"), eg = (G.notandi() || {}).nafn, saeti = 0, fyrriStig = null;
    rodir.forEach(function (r, i) {
      var allt = toflutegund === "allt", gildi = allt ? r.medaltal : r.stig;
      if (gildi !== fyrriStig) saeti = i + 1;
      fyrriStig = gildi;
      var tr = el("tr", r.nafn === eg ? "eg" : "");
      tr.appendChild(el("td", "saeti", allt && !r.gildur ? "–" : saeti <= 3 ? ["🥇", "🥈", "🥉"][saeti - 1] : saeti + "."));
      tr.appendChild(el("td", "nafn", r.nafn));
      tr.appendChild(el("td", "tala", allt ? r.medaltal.toFixed(1).replace(".", ",") : String(r.stig)));
      if (toflutegund !== "dagur") tr.appendChild(el("td", "tala", String(r.leikir)));
      if (allt) {
        tr.appendChild(el("td", "tala", String(r.stig)));
        tr.appendChild(el("td", "tala", String(lengstaRod(r.dagar || []))));
      }
      tbody.appendChild(tr);
    });
    tafla.appendChild(tbody);
    efni.appendChild(tafla);
  }

  // ---------- dómstóll ----------
  function synaDomstol() {
    syna("domstoll");
    $("domstoll-skilabod").textContent = "Sæki svör…";
    $("domstoll-listi").innerHTML = "";
    $("fela-daemd-rod").hidden = true;
    G.umdeild().then(teiknaDomstol, function (v) { $("domstoll-skilabod").textContent = v.message; });
  }
  function googleHlekkur(texti, leit) {
    var a = el("a", "hnappur domur-leit", "🔍 " + texti);
    a.href = "https://www.google.com/search?q=" + encodeURIComponent(leit);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }
  // Hvað vantar til að svarið verði afgreitt.
  function domstada(s) {
    if (!s.virkir) return "bíður dóms";
    if (s.frestur_lidinn) return "frestur liðinn, meirihluti greiddra atkvæða ræður";
    return "þarf " + (Math.floor(s.virkir / 2) + 1) + " af " + s.virkir + " virkum · frestur til " +
           new Date(s.frestur).toLocaleDateString("is-IS", { day: "numeric", month: "long" });
  }
  var domstollGogn = null;
  function teiknaDomstol(r) {
    domstollGogn = r;
    var fela = !!lesa().felaDaemd;
    var daemd = r.svor.filter(function (s) { return s.minn; }).length;
    $("fela-daemd").checked = fela;
    $("fela-daemd-rod").hidden = !daemd;
    $("fela-daemd-texti").textContent = "Fela svör sem ég hef dæmt (" + daemd + ")";
    var listi = $("domstoll-listi");
    listi.innerHTML = "";
    $("domstoll-skilabod").textContent = r.svor.length
      ? "Svar er samþykkt þegar meirihluti virkra spilara segir já. Eftir 5 daga ræður meirihluti greiddra atkvæða. Sá sem svaraði telst með, en minnst einn annar þarf að samþykkja."
      : "Engin svör bíða dóms. 🎉";
    var synd = r.svor.filter(function (s) { return !(fela && s.minn); });
    if (r.svor.length && !synd.length) {
      listi.appendChild(el("p", "domur-tomt", "Þú hefur dæmt öll svörin. 🎉"));
    }
    synd.forEach(function (s) {
      var kort = el("div", "domur");
      kort.appendChild(el("div", "domur-q", s.spurning + (s.aefing ? " · úr æfingu (engin stig)" : "")));
      kort.appendChild(el("div", "domur-svar", "„" + s.svar + "“" + (s.leidrett ? " → „" + s.leidrett + "“" : "")));
      kort.appendChild(el("div", "domur-fra", "Frá: " + (s.fra || []).join(", ") +
                          " · ✅ " + s.ja + " · ❌ " + s.nei + " · " + domstada(s)));
      if (s.mitt_svar) {
        kort.appendChild(el("div", "domur-mitt", "Þitt svar: bíður dóms hinna."));
      } else {
        if (s.minn) {
          kort.appendChild(el("div", "domur-mitt", "Þú hefur dæmt: " +
            (s.minn.samthykkt ? "✅ rétt " + MERKI[s.minn.flokkur || 3] : "❌ rangt") + ". Þú getur breytt því."));
        }
        var ritad = s.leidrett || s.svar;
        var leit = el("div", "domur-leitir"), upphaf = "„" + s.spurning + "“: er „" + ritad + "“ ";
        leit.appendChild(googleHlekkur("Er þetta rétt?", upphaf + "rétt svar?"));
        leit.appendChild(googleHlekkur("Hversu algengt?", upphaf + "algengt eða sjaldgæft?"));
        kort.appendChild(leit);
        var stafsetning = el("label", "domur-stafsetning", "Rétt stafsetning (lagaðu ef þarf):");
        var reitur = el("input");
        reitur.type = "text";
        reitur.value = ritad;
        reitur.maxLength = 100;
        reitur.autocomplete = "off";
        stafsetning.appendChild(reitur);
        kort.appendChild(stafsetning);
        kort.appendChild(el("div", "domur-spurt", "Er þetta rétt svar? Ef já, hversu sjaldgæft?"));
        var hnappar = el("div", "domur-hnappar");
        [1, 2, 3, 4, 5].forEach(function (f) {
          var b = el("button", "hnappur domur-ja", MERKI[f] + " " + STIG[f]);
          b.title = FLOKKSHEITI[f];
          b.addEventListener("click", function () {
            // Aðeins sent ef dómarinn breytti reitnum, svo að leiðrétting annars haldist.
            var nytt = reitur.value.trim().replace(/\s+/g, " ");
            greida(s.id, true, f, s.aefing, nytt !== ritad ? nytt : "");
          });
          hnappar.appendChild(b);
        });
        var nei = el("button", "hnappur domur-nei", "❌ Rangt");
        nei.addEventListener("click", function () { greida(s.id, false, null); });
        hnappar.appendChild(nei);
        kort.appendChild(hnappar);
      }
      listi.appendChild(kort);
    });
  }
  function greida(id, samthykkt, flokkur, aefing, leidrett) {
    $("domstoll-skilabod").textContent = "Vista…";
    G.greida(id, samthykkt, flokkur, leidrett).then(function (r) {
      var texti = r.stada === "samthykkt" ? (aefing ? "Svarið var samþykkt og bætist á svaralistann sem " + MERKI[r.flokkur] + "!"
                                                : "Svarið var samþykkt sem " + MERKI[r.flokkur] + " " + STIG[r.flokkur] + " stig!")
                : r.stada === "hafnad" ? "Svarinu var hafnað." : "";
      return G.umdeild().then(function (gogn) {
        teiknaDomstol(gogn);
        if (texti) $("domstoll-skilabod").textContent = texti + " " + $("domstoll-skilabod").textContent;
        if (r.stada === "samthykkt") hladaSamthykktum();
      });
    }, function (v) { $("domstoll-skilabod").textContent = v.message; });
  }

  // ---------- tengingar ----------
  document.addEventListener("DOMContentLoaded", function () {
    if (!BANKI.length) {
      $("spurning").textContent = "Enginn spurningabanki fannst (data/spurningar.js).";
      return;
    }
    $("spila-dag").addEventListener("click", function () { byrjaLeik("dagur"); });
    $("spila-aefing").addEventListener("click", function () { byrjaLeik("aefing"); });
    $("svarform").addEventListener("submit", senda);
    $("standa").addEventListener("click", standaVid);
    $("uppastunga").addEventListener("click", thiggjaUppastungu);
    $("sleppa").addEventListener("click", sleppa);
    $("naesta").addEventListener("click", naestaSpurning);
    $("deila").addEventListener("click", deila);
    $("heim").addEventListener("click", uppfaeraForsidu);
    $("aftur").addEventListener("click", function () {
      if (umferd && !umferd.lokid) clearInterval(umferd.teljari);
      uppfaeraForsidu();
    });
    $("reglur-opna").addEventListener("click", function () { $("reglur").showModal(); });
    $("reglur-loka").addEventListener("click", function () { $("reglur").close(); });

    $("skra-inn").addEventListener("click", function () { synaInnskraningu(!lesa().skradHer); });
    $("lok-skra").addEventListener("click", function () { synaInnskraningu(false); });
    $("innskra-skipta").addEventListener("click", function () { synaInnskraningu(!nyskraning); });
    $("innskraform").addEventListener("submit", innskraSenda);
    $("innskra-aftur").addEventListener("click", uppfaeraForsidu);
    $("skra-ut").addEventListener("click", utskra);
    $("breyta-pin").addEventListener("click", breytaPin);
    $("opna-toflu").addEventListener("click", synaStigatoflu);
    $("lok-tafla").addEventListener("click", synaStigatoflu);
    $("tafla-aftur").addEventListener("click", uppfaeraForsidu);
    Array.prototype.forEach.call(document.querySelectorAll(".flipi"), function (f) {
      f.addEventListener("click", function () { toflutegund = f.dataset.tegund; teiknaToflu(); });
    });
    $("opna-domstol").addEventListener("click", synaDomstol);
    $("fela-daemd").addEventListener("change", function () {
      var gogn = lesa();
      gogn.felaDaemd = $("fela-daemd").checked;
      vista(gogn);
      if (domstollGogn) teiknaDomstol(domstollGogn);
    });
    $("domstoll-aftur").addEventListener("click", uppfaeraForsidu);

    hladaSamthykktum();
    sendaOsent();
    uppfaeraForsidu();
  });
})();
