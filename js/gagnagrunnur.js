// Samskipti við gagnagrunninn (Supabase). Öll köll fara í föll sem
// skilgreind eru í supabase/uppsetning.sql.
(function () {
  "use strict";
  var ST = window.HRAFN_STILLINGAR || {};
  var virkt = !!(ST.supabaseUrl && ST.supabaseLykill);
  var NOTANDI = "hrafnathing-notandi";

  function notandi() {
    try { return JSON.parse(localStorage.getItem(NOTANDI)); } catch (e) { return null; }
  }
  function setjaNotanda(n) {
    try {
      if (n) localStorage.setItem(NOTANDI, JSON.stringify(n));
      else localStorage.removeItem(NOTANDI);
    } catch (e) { /* t.d. huliðsgluggi */ }
  }

  function kalla(fall, gogn) {
    if (!virkt) return Promise.reject(new Error("Gagnagrunnur er ekki tengdur."));
    var haus = { "Content-Type": "application/json", "apikey": ST.supabaseLykill };
    if (/^eyJ/.test(ST.supabaseLykill)) haus.Authorization = "Bearer " + ST.supabaseLykill;
    return fetch(ST.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/rpc/" + fall, {
      method: "POST", headers: haus, body: JSON.stringify(gogn || {})
    }).then(function (svar) {
      return svar.text().then(function (texti) {
        var j = null;
        try { j = texti ? JSON.parse(texti) : null; } catch (e) { /* ekki JSON */ }
        if (!svar.ok) throw new Error((j && (j.message || j.hint)) || ("Villa frá gagnagrunni (" + svar.status + ")."));
        return j;
      });
    }, function () {
      throw new Error("Næ ekki sambandi við gagnagrunninn. Er nettenging?");
    });
  }

  function medNotanda(gogn) {
    var n = notandi();
    if (!n) return null;
    var ut = { kodi: n.kodi, nafn: n.nafn, pin: n.pin };
    for (var k in gogn) ut[k] = gogn[k];
    return ut;
  }
  function kallaInnskrad(fall, gogn) {
    var g = medNotanda(gogn || {});
    if (!g) return Promise.reject(new Error("Ekki innskráð."));
    return kalla(fall, g);
  }

  window.Gagnagrunnur = {
    virkt: virkt,
    notandi: notandi,
    nyskra: function (kodi, nafn, pin) {
      return kalla("nyskra", { kodi: kodi, nafn: nafn, pin: pin }).then(function (r) {
        setjaNotanda({ kodi: kodi, nafn: r.nafn, pin: pin });
        return r;
      });
    },
    innskra: function (kodi, nafn, pin) {
      return kalla("innskra", { kodi: kodi, nafn: nafn, pin: pin }).then(function (r) {
        setjaNotanda({ kodi: kodi, nafn: r.nafn, pin: pin });
        return r;
      });
    },
    utskra: function () { setjaNotanda(null); },
    breytaPin: function (nytt) {
      return kallaInnskrad("breyta_pin", { nytt_pin: nytt }).then(function () {
        var n = notandi(); n.pin = nytt; setjaNotanda(n);
      });
    },
    vistaLeik: function (dags, nidurstodur, lokid) {
      return kallaInnskrad("vista_leik", { dags: dags, nidurstodur: nidurstodur, lokid: lokid });
    },
    sendaUmdeilt: function (dags, spurning, texti, svar, lykill) {
      return kallaInnskrad("senda_umdeilt", { dags: dags, spurning: spurning, texti: texti, svar: svar, lykill: lykill });
    },
    saekjaLeik: function (dags) { return kallaInnskrad("saekja_leik", { dags: dags }); },
    stigatafla: function (dags) { return kallaInnskrad("stigatafla", { dags: dags }); },
    umdeild: function () { return kallaInnskrad("umdeild_svor"); },
    greida: function (id, samthykkt, flokkur, leidrett) {
      var gogn = { umdeilt: id, samthykkt: samthykkt, flokkur: flokkur };
      if (leidrett) gogn.leidrett = leidrett;
      return kallaInnskrad("greida_atkvaedi", gogn);
    },
    samthykktSvor: function () { return kalla("samthykkt_svor"); }
  };
})();
