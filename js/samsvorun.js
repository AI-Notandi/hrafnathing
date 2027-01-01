// Samsvörun: ber svar leikmanns saman við svaralista spurningar.
//
// Leitað er í þrepum, frá því strangasta til þess mildasta:
//   1. nákvæmlega eins (hástafir, bil og bandstrik skipta ekki máli)
//   2. eins án kommu og sérstafa (á→a, ð→d, þ→th, æ→ae, ý→i ...)
//   3. sami stofn þegar algengar beygingarendingar eru teknar af (kúlur ≈ kúla)
//   4. ein eða tvær innsláttarvillur (eftir lengd orðsins)
// Beygingarmyndir úr BÍN (data/beygingar.js) teljast með í þrepi 1 og 2.
(function (root) {
  "use strict";

  function normalize(s) {
    return String(s)
      .normalize("NFC")
      .toLowerCase()
      .replace(/[\-–—_.,!?;:'"„“”‚‘’()«»/\\]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function compact(s) {
    return normalize(s).replace(/ /g, "");
  }

  var FOLD = { "á": "a", "é": "e", "í": "i", "ó": "o", "ú": "u", "ý": "i", "y": "i",
               "ö": "o", "æ": "ae", "ð": "d", "þ": "th" };

  function fold(s) {
    var c = compact(s), out = "";
    for (var i = 0; i < c.length; i++) out += FOLD[c[i]] !== undefined ? FOLD[c[i]] : c[i];
    // Aðrir kommustafir (ä, ü, ç ...) verða að grunnstaf.
    return out.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  // Algengar beygingarendingar, eftir að fold() hefur verið beitt (ið → id).
  var ENDINGAR = [
    "arinnar", "innar", "unnar", "urnar", "arnir", "irnir", "unum", "anna", "inum", "inni", "inna", "unni",
    "inar", "ana", "ina", "una", "inn", "ins", "sins", "nir", "nar", "num", "nna",
    "ur", "ar", "ir", "um", "an", "in", "na", "nn", "id", "s", "a", "i", "u", "r"
  ].sort(function (a, b) { return b.length - a.length; });

  // Allir mögulegir stofnar orðs (orðið sjálft meðtalið), því ekki er
  // hægt að vita hvaða ending er rétt: svanir → svan, sva; gítar → gítar, gít.
  function stofnar(f) {
    var ut = [f];
    for (var i = 0; i < ENDINGAR.length; i++) {
      var e = ENDINGAR[i];
      if (f.length - e.length >= 3 && f.slice(-e.length) === e) ut.push(f.slice(0, -e.length));
    }
    return ut;
  }

  function sameiginlegt(a, b) {
    for (var i = 0; i < a.length; i++) if (b.indexOf(a[i]) !== -1) return true;
    return false;
  }

  // Lengsti stofninn sem ekki er orðið sjálft (fyrir innsláttarvillur).
  function stofn(f) {
    var s = stofnar(f);
    return s.length > 1 ? s[1] : f;
  }

  function levenshtein(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      var best = i;
      for (j = 1; j <= b.length; j++) {
        var cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        // víxlun tveggja stafa (lnudi → lundi) telst ein villa
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          cur[j] = Math.min(cur[j], prevprev[j - 2] + 1);
        }
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      var prevprev = prev;
      prev = cur;
    }
    return prev[b.length];
  }

  function leyfdarVillur(lengd) {
    if (lengd <= 4) return 0;
    if (lengd <= 8) return 1;
    return 2;
  }

  // Undirbýr spurningu: býr til allar myndir sem bera má saman við.
  function undirbua(spurning, beygingar) {
    beygingar = beygingar || {};
    return spurning.svor.map(function (svar, idx) {
      var nofn = [svar[0]].concat(svar.slice(2), svar.villur || []);
      var myndir = [];
      nofn.forEach(function (n) {
        myndir.push(n);
        var b = beygingar[normalize(n)];
        if (b) myndir = myndir.concat(b);
      });
      var form = myndir.map(function (m) {
        var f = fold(m);
        return { c: compact(m), f: f, st: stofn(f), sts: stofnar(f) };
      });
      return { idx: idx, birting: svar[0], flokkur: svar[1], form: form };
    });
  }

  // Bætir svari sem fjölskyldan samþykkti við svaralista spurningar. Hafi dómari leiðrétt
  // stafsetninguna birtist rétta útgáfan, en ritháttur leikmannsins er áfram tekinn gildur.
  // Hann er geymdur sér (villur) svo að hann verði ekki að uppástungu um stafsetningu.
  function baetaVidSvari(spurning, svar, flokkur, leidrett) {
    function leita(texti) {
      var lykill = fold(texti);
      return spurning.svor.filter(function (a) {
        return [a[0]].concat(a.slice(2), a.villur || []).some(function (n) { return fold(n) === lykill; });
      })[0];
    }
    var rett = leidrett || svar, faersla = leita(rett);
    if (!faersla) {
      faersla = [rett, flokkur || 3];
      spurning.svor.push(faersla);
    }
    if (!leita(svar)) faersla.villur = (faersla.villur || []).concat(svar);
  }

  // Skilar { idx, birting, flokkur, threp, villur } eða null.
  // threp: 1 nákvæmt, 2 án sérstafa, 3 stofn, 4 innsláttarvilla, 5 eitt orð af fleirum
  function finna(innslattur, undirbuid) {
    var c = compact(innslattur);
    if (c.length < 2) return null;
    var f = fold(innslattur), st = stofn(f), sts = stofnar(f), max = leyfdarVillur(f.length);
    var ord = normalize(innslattur).split(" ").filter(function (o) { return o.length >= 3; });
    var ordin = ord.length > 1 ? ord.map(function (o) { return { f: fold(o), sts: stofnar(fold(o)) }; }) : [];
    var besta = null;

    function profa(svar, threp, villur) {
      var stig = threp * 10 + villur;
      if (!besta || stig < besta.stig || (stig === besta.stig && svar.flokkur < besta.flokkur)) {
        besta = { stig: stig, idx: svar.idx, birting: svar.birting, flokkur: svar.flokkur,
                  threp: threp, villur: villur };
      }
    }

    undirbuid.forEach(function (svar) {
      svar.form.forEach(function (m) {
        if (m.c === c) return profa(svar, 1, 0);
        if (m.f === f) return profa(svar, 2, 0);
        if (sameiginlegt(sts, m.sts)) return profa(svar, 3, 0);
        var mx = Math.min(max, leyfdarVillur(m.f.length));
        if (mx > 0) {
          var d = levenshtein(f, m.f, mx);
          if (d <= mx) return profa(svar, 4, d);
          if (st.length >= 4 && m.st.length >= 4) {
            d = levenshtein(st, m.st, mx);
            if (d <= mx) return profa(svar, 4, d);
          }
        }
        // 5: eitt orðanna í lengra svari passar ("rauður litur", "stór gítar")
        for (var i = 0; i < ordin.length; i++) {
          if (ordin[i].f === m.f || sameiginlegt(ordin[i].sts, m.sts)) return profa(svar, 5, 0);
        }
      });
    });
    if (besta) delete besta.stig;
    return besta;
  }

  // ---------- uppástungur um stafsetningu ----------
  // Orðasafn: orð úr öllum svaralistum (og beygingar þeirra) og sérnöfn úr BÍN (data/nofn.js).
  function byggjaOrdasafn(spurningar, beygingar, nofn) {
    var safn = { thekkt: new Set(), nofn: new Set(), ord: [], eftirFold: new Map() };
    function baeta(o, nafn) {
      var n = normalize(o);
      if (nafn) safn.nofn.add(n);
      if (n.length < 4 || n.indexOf(" ") !== -1 || safn.thekkt.has(n)) return;
      var faersla = { ord: o, n: n, f: fold(o), nafn: nafn };
      safn.thekkt.add(n);
      safn.ord.push(faersla);
      if (!safn.eftirFold.has(faersla.f)) safn.eftirFold.set(faersla.f, faersla);
    }
    spurningar.forEach(function (q) {
      q.svor.forEach(function (s) {
        [s[0]].concat(s.slice(2)).forEach(function (n) {
          n.split(/[\s\-–.,!?:()\/"„“]+/).forEach(function (o) { if (o) baeta(o, false); });
        });
      });
    });
    nofn.forEach(function (o) { baeta(o, true); });
    Object.keys(beygingar).forEach(function (k) {
      beygingar[k].forEach(function (m) {
        m.split(" ").forEach(function (o) { safn.thekkt.add(o); });
      });
    });
    return safn;
  }

  // Er spurt um sérnöfn? Annars eiga nöfnin í BÍN ekki erindi í uppástungur.
  function erNafnaspurning(spurning, safn) {
    var n = spurning.svor.filter(function (s) {
      return normalize(s[0]).split(" ").some(function (o) { return safn.nofn.has(o); });
    }).length;
    return n >= spurning.svor.length * 0.4;
  }

  function hastafur(o) { return o.charAt(0).toUpperCase() + o.slice(1); }

  // Skilar réttara orði, eða null ef orðið er þekkt eða ekkert líkt finnst.
  function leidrettaOrd(o, safn, medNofnum) {
    var n = normalize(o);
    if (n.length < 4 || n.indexOf(" ") !== -1) return null;
    // Tómasardóttir → Tómasdóttir, Magnúsarson → Magnússon (hitt er til en fágætt)
    var fodur = medNofnum && /^(.+s)ar(son|dóttir|dottir)$/.exec(n);
    if (fodur) {
      var styttra = safn.eftirFold.get(fold(fodur[1] + fodur[2]));
      if (styttra) return hastafur(styttra.ord);
    }
    if (safn.thekkt.has(n)) return null;
    var f = fold(n), eins = safn.eftirFold.get(f);
    if (eins && (medNofnum || !eins.nafn)) return eins.ord;
    var mx = f.length < 5 ? 0 : f.length < 9 ? 1 : 2, besta = null, bestaStig = Infinity;
    if (!mx) return null;
    safn.ord.forEach(function (x) {
      if (x.nafn && !medNofnum) return;
      var d = levenshtein(f, x.f, mx);
      if (d > mx) return;
      var stig = d * 4 + (x.f[0] === f[0] ? 0 : 2) + (x.nafn ? 1 : 0);
      if (stig < bestaStig) { bestaStig = stig; besta = x; }
    });
    return besta && besta.ord;
  }

  // Líklegt rétt form á svari sem fannst ekki á listanum, eða null.
  function uppastunga(innslattur, spurning, undirbuid, safn) {
    var medNofnum = erNafnaspurning(spurning, safn), breytt = false, othekkt = false;
    var ut = innslattur.trim().split(/\s+/).map(function (o, i) {
      var r = leidrettaOrd(o, safn, medNofnum);
      if (r) { breytt = true; return i === 0 || medNofnum ? hastafur(r) : r.toLowerCase(); }
      if (!safn.thekkt.has(normalize(o))) othekkt = true;
      return i === 0 || (medNofnum && safn.nofn.has(normalize(o))) ? hastafur(o) : o;
    });
    if (breytt) return ut.join(" ");
    if (!othekkt) return null;
    // Svar á listanum sem er einni villu lengra frá en samþykkt er sjálfkrafa.
    var f = fold(innslattur), mx = leyfdarVillur(f.length) + 1, besta = null;
    if (f.length < 7) return null;
    undirbuid.forEach(function (svar) {
      svar.form.forEach(function (m) {
        if (m.f.length < 7) return;
        var d = levenshtein(f, m.f, mx);
        if (d <= mx && (!besta || d < besta.d)) besta = { d: d, birting: svar.birting };
      });
    });
    return besta && besta.birting;
  }

  var api = { normalize: normalize, compact: compact, fold: fold, stofn: stofn, stofnar: stofnar,
              levenshtein: levenshtein, undirbua: undirbua, finna: finna, baetaVidSvari: baetaVidSvari,
              byggjaOrdasafn: byggjaOrdasafn, uppastunga: uppastunga };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.Samsvorun = api;
})(typeof window !== "undefined" ? window : globalThis);
