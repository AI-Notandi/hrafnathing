// Hrafnaþing: leikjaflæði, tímataka, vistun og deiling.
(function () {
  "use strict";

  var FJOLDI = 7;                       // spurningar í leik
  var STIG = [0, 20, 40, 60, 80, 100];  // stig eftir flokki
  var UMDEILT_STIG = 10;                // svar sem leikmaður stendur við
  var SJALFGEFINN_TIMI = 40;
  var GEYMSLA = "hrafnathing-v1";
  var MERKI = ["⬜", "🟨", "🟧", "🟥", "🟪", "🌟"];
  var FLOKKSHEITI = ["", "Algengt svar", "Nokkuð algengt", "Í meðallagi", "Sjaldgæft svar", "Mjög sjaldgæft!"];

  var BANKI = window.SPURNINGAR || [];
  var BEYGINGAR = window.BEYGINGAR || {};
  var S = window.Samsvorun;

  // ---------- hjálparföll ----------
  function $(id) { return document.getElementById(id); }
  function syna(id) {
    ["forsida", "leikur", "lok"].forEach(function (s) { $(s).hidden = s !== id; });
    window.scrollTo(0, 0);
  }
  function el(tag, cls, texti) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texti !== undefined) e.textContent = texti;
    return e;
  }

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
  function spurningarDagsins(lykill) {
    var N = BANKI.length, valdar = [], i = dagnumer(lykill) * FJOLDI, cache = {};
    while (valdar.length < Math.min(FJOLDI, N)) {
      var umf = Math.floor(i / N);
      if (!cache[umf]) cache[umf] = stokka(BANKI, slembi(umf * 7919 + 13));
      var q = cache[umf][i % N];
      if (valdar.indexOf(q) === -1) valdar.push(q);
      i++;
    }
    return valdar;
  }

  // ---------- vistun ----------
  function lesa() {
    try { return JSON.parse(localStorage.getItem(GEYMSLA)) || { saga: {} }; }
    catch (e) { return { saga: {} }; }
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

  // ---------- staða leiks ----------
  var leikur = null;   // { hamur, dags, spurningar, nidurstodur }
  var umferd = null;   // { spurning, undirbuid, rangt, lokid, timi, byrjun, teljari }

  function byrjaLeik(hamur) {
    var dags = dagsetning();
    if (hamur === "dagur") {
      var vistad = lesa().saga[dags];
      leikur = { hamur: hamur, dags: dags, spurningar: spurningarDagsins(dags),
                 nidurstodur: vistad ? vistad.nidurstodur : [] };
      if (vistad && vistad.lokid) return synaLok();
    } else {
      leikur = { hamur: hamur, dags: dags, nidurstodur: [],
                 spurningar: stokka(BANKI, Math.random).slice(0, FJOLDI) };
    }
    syna("leikur");
    naestaSpurning();
  }

  function vistaLeik() {
    if (leikur.hamur !== "dagur") return;
    var gogn = lesa();
    gogn.saga[leikur.dags] = { nidurstodur: leikur.nidurstodur,
                               lokid: leikur.nidurstodur.length >= leikur.spurningar.length };
    vista(gogn);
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
      var p = el("span", "punktur" + (i === leikur.nidurstodur.length ? " nuna" : ""),
                 r ? (r.umdeilt ? "❓" : MERKI[r.flokkur || 0]) : "");
      bar.appendChild(p);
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
    $("standa").textContent = "Ég stend við „" + gildi + "“ (" + UMDEILT_STIG + " stig, merkt ❓)";
    $("standa").dataset.svar = gildi;
    var kort = $("spurningakort");
    kort.classList.remove("hrista"); void kort.offsetWidth; kort.classList.add("hrista");
    $("svar").select();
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
    leikur.nidurstodur.push({ id: q.id, texti: q.texti, svar: res.svar, birting: res.birting || "",
                              flokkur: res.flokkur, stig: res.stig, umdeilt: !!res.umdeilt });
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
      skyring = "„" + res.svar + "“ fer í dóm fjölskyldunnar þegar þú deilir niðurstöðunum.";
    } else if (res.astaeda === "timi") {
      fyrirsogn = "Tíminn er búinn";
    } else if (res.astaeda === "sleppt") {
      fyrirsogn = "Sleppt";
    } else {
      fyrirsogn = MERKI[res.flokkur] + " " + FLOKKSHEITI[res.flokkur];
      if (res.threp > 1) skyring = "„" + res.svar + "“ var samþykkt sem " + res.birting + ".";
      else skyring = res.birting;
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
  function samtals(n) { return n.reduce(function (a, r) { return a + r.stig; }, 0); }

  function deilitexti() {
    var n = leikur.nidurstodur;
    var titill = leikur.hamur === "dagur" ? "Hrafnaþing " + fallegDags(leikur.dags) : "Hrafnaþing (æfing)";
    var t = titill + ": " + samtals(n) + "/" + (n.length * 100) + " stig\n" +
            n.map(function (r) { return r.umdeilt ? "❓" : MERKI[r.flokkur]; }).join("");
    var umdeild = n.filter(function (r) { return r.umdeilt; });
    if (umdeild.length) {
      t += "\nUmdeilt, á þetta að gilda?\n" + umdeild.map(function (r) {
        return "❓ " + r.texti + ": „" + r.svar + "“";
      }).join("\n");
    }
    return t;
  }

  function synaLok() {
    syna("lok");
    var n = leikur.nidurstodur, alls = samtals(n);
    $("lok-titill").textContent = leikur.hamur === "dagur" ? "Leikur dagsins " + fallegDags(leikur.dags) : "Æfingaleik lokið";
    $("lok-stig").textContent = alls;
    $("lok-af").textContent = "af " + (n.length * 100) + " mögulegum";
    $("lok-merki").textContent = n.map(function (r) { return r.umdeilt ? "❓" : MERKI[r.flokkur]; }).join("");
    $("lok-rod").textContent = leikur.hamur === "dagur" ? rodTexti(rod()) : "";

    var listi = $("lok-listi");
    listi.innerHTML = "";
    n.forEach(function (r) {
      var li = el("li");
      li.appendChild(el("span", "lok-q", r.texti));
      var svar = r.umdeilt ? "❓ " + r.svar : (r.birting || (r.svar ? r.svar : "—"));
      li.appendChild(el("span", "lok-a", svar));
      li.appendChild(el("span", "lok-s", String(r.stig)));
      listi.appendChild(li);
    });
    $("deila-texti").textContent = deilitexti();
    $("afritad").textContent = "";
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
    syna("forsida");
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
    uppfaeraForsidu();
  });
})();
