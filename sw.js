/* ══════════════════════════════════════════════════════════════════
   ComuniCAP — Service Worker (App Shell offline)
   ──────────────────────────────────────────────────────────────────
   BLOQUEANTE 6 — CAUSA RAÍZ REAL:
   app.html nunca tenía un sw.js real desplegado (el propio código lo
   admitía en un comentario: "Para activar SW offline completo, crear
   archivo sw.js separado en el repo" — nunca se hizo), y además tenía
   meta tags Cache-Control/Pragma/Expires en "no-cache, no-store" que
   le prohibían al navegador guardar cualquier copia de la página.
   Resultado: sin internet, la app ni siquiera podía CARGAR — no es que
   perdiera datos, es que no arrancaba. Para un dispositivo de
   comunicación de una persona no verbal, eso es el peor escenario
   posible.

   IMPORTANTE — ESTO REQUIERE UN PASO DE DESPLIEGUE:
   Este archivo debe subirse a la MISMA carpeta/origen donde vive
   app.html (ComuniCAP ya lo busca automáticamente en esa ruta — ver
   el bloque "Service Worker: modo offline para CAA" al final de
   app.html). Un archivo HTML solo no puede registrarse a sí mismo
   como Service Worker; necesita este archivo separado, servido por
   HTTPS, en el mismo path. Si se sube tal cual con el nombre "sw.js"
   junto a app.html, el registro ya existente en app.html lo detecta
   solo (hace un HEAD request a sw.js antes de registrar).
   ══════════════════════════════════════════════════════════════════ */

// Subir este número cada vez que se publique una nueva versión de
// index.html — fuerza a los dispositivos ya instalados a bajar la nueva
// versión en vez de quedarse pegados en una copia vieja en caché.
const CACHE_VERSION = 'comunicap-pictogramas-v20261213';
const APP_SHELL = [
  './',
  './index.html',
  './license-status.js?v=20261206',
  './felt-pictograms.js',
  './felt-pictograms.js?v=20261213',
  './fieltro/abrazo.jpg',
  './fieltro/aburrido.jpg',
  './fieltro/aca.jpg',
  './fieltro/agua.jpg',
  './fieltro/alla.jpg',
  './fieltro/arroz.jpg',
  './fieltro/ayuda.jpg',
  './fieltro/banarse.jpg',
  './fieltro/bano.jpg',
  './fieltro/barbaro.jpg',
  './fieltro/basta.jpg',
  './fieltro/beber.jpg',
  './fieltro/bo.jpg',
  './fieltro/buenasnoches.jpg',
  './fieltro/buendia.jpg',
  './fieltro/calor.jpg',
  './fieltro/cansado.jpg',
  './fieltro/carne.jpg',
  './fieltro/cepillarse_dientes.jpg',
  './fieltro/chau.jpg',
  './fieltro/che.jpg',
  './fieltro/chiquilin.jpg',
  './fieltro/comer.jpg',
  './fieltro/contento.jpg',
  './fieltro/cuando.jpg',
  './fieltro/dale.jpg',
  './fieltro/dame.jpg',
  './fieltro/denada.jpg',
  './fieltro/desayunar.jpg',
  './fieltro/descansar.jpg',
  './fieltro/deuna.jpg',
  './fieltro/donde.jpg',
  './fieltro/dormir.jpg',
  './fieltro/elegir.jpg',
  './fieltro/enfermo.jpg',
  './fieltro/enojado.jpg',
  './fieltro/escuchar.jpg',
  './fieltro/escuela.jpg',
  './fieltro/espera.jpg',
  './fieltro/frio.jpg',
  './fieltro/fruta.jpg',
  './fieltro/galletitas.jpg',
  './fieltro/gracias.jpg',
  './fieltro/guri.jpg',
  './fieltro/hablar.jpg',
  './fieltro/hambre.jpg',
  './fieltro/hola.jpg',
  './fieltro/huevo.jpg',
  './fieltro/ir.jpg',
  './fieltro/joya.jpg',
  './fieltro/jugar.jpg',
  './fieltro/lavarse_manos.jpg',
  './fieltro/leche.jpg',
  './fieltro/mas.jpg',
  './fieltro/mate.jpg',
  './fieltro/meduele.jpg',
  './fieltro/megusta.jpg',
  './fieltro/miedo.jpg',
  './fieltro/mirar.jpg',
  './fieltro/mochila.jpg',
  './fieltro/necesito.jpg',
  './fieltro/no.jpg',
  './fieltro/nomegusta.jpg',
  './fieltro/noquiero.jpg',
  './fieltro/nosvemos.jpg',
  './fieltro/ordenar.jpg',
  './fieltro/otravez.jpg',
  './fieltro/pan.jpg',
  './fieltro/peinarse.jpg',
  './fieltro/perdon.jpg',
  './fieltro/pijama.jpg',
  './fieltro/porfavor.jpg',
  './fieltro/pucha.jpg',
  './fieltro/que.jpg',
  './fieltro/quien.jpg',
  './fieltro/quiero.jpg',
  './fieltro/salir.jpg',
  './fieltro/sed.jpg',
  './fieltro/si.jpg',
  './fieltro/sorprendido.jpg',
  './fieltro/tabien.jpg',
  './fieltro/tarea.jpg',
  './fieltro/tele.jpg',
  './fieltro/terminar.jpg',
  './fieltro/tranquilo.jpg',
  './fieltro/triste.jpg',
  './fieltro/venir.jpg',
  './fieltro/vestirse.jpg',
  './fieltro/vos.jpg',
  './fieltro/ya.jpg',
  './fieltro/yo.jpg',
  './fieltro/yogur.jpg',
  './manifest.json',
  './icon-192.png',
  './tablero-comunicap-adriana.jpg',
  './pictograms/alto.png',
  './pictograms/ayuda.png',
  './pictograms/descanso.png',
  './pictograms/espera.png',
  './pictograms/informacion.png',
  './pictograms/no-quiero.png',
  './pictograms/quiero.png',
  './pictograms/seguridad.png',
  './pictograms/terminar.png'
];

APP_SHELL.push(...["./fieltro-v2/002ad206d30a3acb.jpg", "./fieltro-v2/0031ebd0983dbe97.jpg", "./fieltro-v2/0038515e30840dba.jpg", "./fieltro-v2/00593e60fefcb1b2.jpg", "./fieltro-v2/0187a4e50a18a0d2.jpg", "./fieltro-v2/0189ba6f2d36c780.jpg", "./fieltro-v2/02736b8a36ed61e7.jpg", "./fieltro-v2/0292abb7939dae70.jpg", "./fieltro-v2/036baec6e7990f52.jpg", "./fieltro-v2/0391f4f28b145eef.jpg", "./fieltro-v2/058e6fd7ba7764af.jpg", "./fieltro-v2/05914c55f0da4181.jpg", "./fieltro-v2/05b277cfbe7c108d.jpg", "./fieltro-v2/05eaeaf30fb667ae.jpg", "./fieltro-v2/061fcb6b328579a9.jpg", "./fieltro-v2/06a260385c7dc59c.jpg", "./fieltro-v2/0707fde422356d86.jpg", "./fieltro-v2/0728e5ca47a11069.jpg", "./fieltro-v2/073a0509b9fb5c70.jpg", "./fieltro-v2/077764f632e63bff.jpg", "./fieltro-v2/0783007ab97b2c33.jpg", "./fieltro-v2/07fe0917d6dbfbd0.jpg", "./fieltro-v2/0816099fc964291d.jpg", "./fieltro-v2/08230d2488bdd104.jpg", "./fieltro-v2/083047647d5909b6.jpg", "./fieltro-v2/08a213738020da8d.jpg", "./fieltro-v2/096bda9c3569d0f0.jpg", "./fieltro-v2/097a6a26bfce7c53.jpg", "./fieltro-v2/099b277209a713cb.jpg", "./fieltro-v2/0a110fd37b1396f3.jpg", "./fieltro-v2/0a8480701088b14a.jpg", "./fieltro-v2/0af51422ee951ec0.jpg", "./fieltro-v2/0b140ffabd0c2d71.jpg", "./fieltro-v2/0b1d3bcefa5a4939.jpg", "./fieltro-v2/0c1108ea2b4b6392.jpg", "./fieltro-v2/0cbd4e19a13ed3b0.jpg", "./fieltro-v2/0d3b60abb4bc7814.jpg", "./fieltro-v2/0e5dcd8035698436.jpg", "./fieltro-v2/0ec9b85c2a394fde.jpg", "./fieltro-v2/0f23bcce16894fc1.jpg", "./fieltro-v2/0f306b81d81af814.jpg", "./fieltro-v2/0f590b7602b36754.jpg", "./fieltro-v2/0f6c6e833301ab80.jpg", "./fieltro-v2/0faf5ee2ce43a419.jpg", "./fieltro-v2/0fd9a9292257b754.jpg", "./fieltro-v2/10a31c1de849e1d3.jpg", "./fieltro-v2/10d1dfc807e92f08.jpg", "./fieltro-v2/10f631b3b7292349.jpg", "./fieltro-v2/11e2efe0889ce844.jpg", "./fieltro-v2/11f2bacd39ea510e.jpg", "./fieltro-v2/127aab7382795b5f.jpg", "./fieltro-v2/12975d679b871f2d.jpg", "./fieltro-v2/13555bf9c19f0293.jpg", "./fieltro-v2/138448ed0bd8e7de.jpg", "./fieltro-v2/13bc5fcf1bd8f1be.jpg", "./fieltro-v2/1476f1e3746863ac.jpg", "./fieltro-v2/1479601d58a8a67a.jpg", "./fieltro-v2/169bab07be312907.jpg", "./fieltro-v2/16d7645a27566fc3.jpg", "./fieltro-v2/170a441c0eff7c65.jpg", "./fieltro-v2/173c1654c0cc4e7e.jpg", "./fieltro-v2/17658433ab462609.jpg", "./fieltro-v2/1777a9c579452c53.jpg", "./fieltro-v2/1782ace7b5b3e4eb.jpg", "./fieltro-v2/178f4045eee7f839.jpg", "./fieltro-v2/17f53cbf18565bd9.jpg", "./fieltro-v2/1887d761adc604c4.jpg", "./fieltro-v2/18955fa894822a20.jpg", "./fieltro-v2/1897535063eda7a4.jpg", "./fieltro-v2/18c702ab1abad085.jpg", "./fieltro-v2/18e4fcebda3c50f0.jpg", "./fieltro-v2/192d75aa5c179fde.jpg", "./fieltro-v2/19ae5584d7026378.jpg", "./fieltro-v2/1a0fa8d2e5524da6.jpg", "./fieltro-v2/1a9d2175432d5b4a.jpg", "./fieltro-v2/1ac640bce0ef76ab.jpg", "./fieltro-v2/1c9832c526d1fcaf.jpg", "./fieltro-v2/1cabb640d693c270.jpg", "./fieltro-v2/1d5928d59dce9dbd.jpg", "./fieltro-v2/1e08e4581aadcab9.jpg", "./fieltro-v2/1f13d69539aae4b6.jpg", "./fieltro-v2/1fa9ffe49d7506a5.jpg", "./fieltro-v2/1fff77fd257a8e95.jpg", "./fieltro-v2/209ba37078444ef3.jpg", "./fieltro-v2/21343215fe23435c.jpg", "./fieltro-v2/21d2e8ff7a2615c7.jpg", "./fieltro-v2/21d8fe746a37b325.jpg", "./fieltro-v2/223722365b855002.jpg", "./fieltro-v2/224195ec61244ac2.jpg", "./fieltro-v2/226539e90f3bb8b1.jpg", "./fieltro-v2/229b61effc556da4.jpg", "./fieltro-v2/22b7c06ac2868c68.jpg", "./fieltro-v2/23169e000350dc46.jpg", "./fieltro-v2/23248a5803093dfd.jpg", "./fieltro-v2/235db7d60129647f.jpg", "./fieltro-v2/23803ec2aaa1152b.jpg", "./fieltro-v2/23a70c7f425dd42f.jpg", "./fieltro-v2/23e51c5087841a19.jpg", "./fieltro-v2/24201b6b15c8f4e1.jpg", "./fieltro-v2/24b4b8e52af740df.jpg", "./fieltro-v2/2500cf82dd391cfe.jpg", "./fieltro-v2/2562f351367b5aa8.jpg", "./fieltro-v2/25d36ef0d26966aa.jpg", "./fieltro-v2/263f1d791323c4fb.jpg", "./fieltro-v2/26c9cc23cb881513.jpg", "./fieltro-v2/26f537f4dda8a07d.jpg", "./fieltro-v2/2872a1c72d49e4c8.jpg", "./fieltro-v2/2886d74389434c7c.jpg", "./fieltro-v2/28a03596786176c1.jpg", "./fieltro-v2/28bd9cfe1099ffb3.jpg", "./fieltro-v2/28c3f26c3c044b79.jpg", "./fieltro-v2/28ec396d8a10226b.jpg", "./fieltro-v2/28f8cb476287a53c.jpg", "./fieltro-v2/2aa79389146ee424.jpg", "./fieltro-v2/2aab85a946e45758.jpg", "./fieltro-v2/2acdd48669f5acae.jpg", "./fieltro-v2/2b75bd97ebc31c96.jpg", "./fieltro-v2/2bfd1e8b97eca517.jpg", "./fieltro-v2/2c49fcaef59cb626.jpg", "./fieltro-v2/2c9b8bd20b3937f3.jpg", "./fieltro-v2/2cf77f26be65ccf9.jpg", "./fieltro-v2/2d153e288ea226f8.jpg", "./fieltro-v2/2db020eb0b81ea17.jpg", "./fieltro-v2/2e57499e9df10ade.jpg", "./fieltro-v2/2f7ed4aa18750e69.jpg", "./fieltro-v2/301f396f2cc9727f.jpg", "./fieltro-v2/3031de29f672a2f4.jpg", "./fieltro-v2/3075002690a2f99e.jpg", "./fieltro-v2/3085a656ff3271a5.jpg", "./fieltro-v2/309932ed196a94a4.jpg", "./fieltro-v2/30adc748ae32ea7e.jpg", "./fieltro-v2/30cb1151272b3a84.jpg", "./fieltro-v2/31824fcc156fff19.jpg", "./fieltro-v2/31a4c213c1f1f5d2.jpg", "./fieltro-v2/32ac2d97c789553a.jpg", "./fieltro-v2/331883530116240f.jpg", "./fieltro-v2/34120fc52f01a75f.jpg", "./fieltro-v2/343c9849ad1a2795.jpg", "./fieltro-v2/345e8a95b3acf75b.jpg", "./fieltro-v2/34ad97a540cf9d07.jpg", "./fieltro-v2/35172b50f2418631.jpg", "./fieltro-v2/35895f10b72a7237.jpg", "./fieltro-v2/35c4c46e75756a92.jpg", "./fieltro-v2/366352fde2aab4cc.jpg", "./fieltro-v2/36e5f8d4e9caf35d.jpg", "./fieltro-v2/374d38714d6830d7.jpg", "./fieltro-v2/37860fec9bfd5373.jpg", "./fieltro-v2/3789b71eaf87825b.jpg", "./fieltro-v2/37b0b320881b4fd9.jpg", "./fieltro-v2/390caeda9a92f45d.jpg", "./fieltro-v2/3a3188ceb57abafb.jpg", "./fieltro-v2/3b22340a7eead5ba.jpg", "./fieltro-v2/3b274472c796d4da.jpg", "./fieltro-v2/3b5e2ab21085407e.jpg", "./fieltro-v2/3baa94b23cf32b01.jpg", "./fieltro-v2/3bc6f3bebd5f53b0.jpg", "./fieltro-v2/3bd86dc93580b81d.jpg", "./fieltro-v2/3bde4be52bd0c7a1.jpg", "./fieltro-v2/3c0ff0c51a1f2ffe.jpg", "./fieltro-v2/3c8bb7efc4395ecd.jpg", "./fieltro-v2/3cce344c89a0a6e9.jpg", "./fieltro-v2/3d814d9b5b9ee001.jpg", "./fieltro-v2/3e65aefbf0811dbb.jpg", "./fieltro-v2/3e7cc1f85599b8df.jpg", "./fieltro-v2/3e8afc23462543ce.jpg", "./fieltro-v2/3e9033bdb9de010b.jpg", "./fieltro-v2/3f20d0585465c05c.jpg", "./fieltro-v2/3fa3f7d863d79cb1.jpg", "./fieltro-v2/40a0dd6119e62935.jpg", "./fieltro-v2/40aa3e4fe8326a1d.jpg", "./fieltro-v2/426a237a91f95b76.jpg", "./fieltro-v2/42a7e8242cc4349d.jpg", "./fieltro-v2/42eb70e042036908.jpg", "./fieltro-v2/43265a46734b9c45.jpg", "./fieltro-v2/441fd0956b2a5262.jpg", "./fieltro-v2/44bf5377eb4153f2.jpg", "./fieltro-v2/44d8a9c37679d982.jpg", "./fieltro-v2/4575dce140369d4d.jpg", "./fieltro-v2/4577579edb8bc008.jpg", "./fieltro-v2/45ee31d2e1e71020.jpg", "./fieltro-v2/46846e60c0c1bf8b.jpg", "./fieltro-v2/46dc0a4e1b4dc7e5.jpg", "./fieltro-v2/4735c05907f36034.jpg", "./fieltro-v2/47baf8d6297261b3.jpg", "./fieltro-v2/482893aedfe2da50.jpg", "./fieltro-v2/485314b8e401cf17.jpg", "./fieltro-v2/485f03bb1f45ccc7.jpg", "./fieltro-v2/4890d911fb92bdef.jpg", "./fieltro-v2/48d308680c344af3.jpg", "./fieltro-v2/48f01ff2a28b1c13.jpg", "./fieltro-v2/491c3e191d8e74d1.jpg", "./fieltro-v2/4a918aa24443b5be.jpg", "./fieltro-v2/4aceaea6e1f123a8.jpg", "./fieltro-v2/4b08fafbebeb6bd5.jpg", "./fieltro-v2/4b8de982c42a20c2.jpg", "./fieltro-v2/4ba4486f00191bf5.jpg", "./fieltro-v2/4c2c7e17c39de49a.jpg", "./fieltro-v2/4c6bb81793080917.jpg", "./fieltro-v2/4cc8dc6ec6efe35e.jpg", "./fieltro-v2/4d08990637566d0d.jpg", "./fieltro-v2/4d24a848c14baf69.jpg", "./fieltro-v2/4d459a2ca3ca1676.jpg", "./fieltro-v2/4d56e02591dde3bb.jpg", "./fieltro-v2/4dc3e133d2d37c81.jpg", "./fieltro-v2/4e069df79b93d9c1.jpg", "./fieltro-v2/4f67b7383ec9a78c.jpg", "./fieltro-v2/4fe2134fe05374d3.jpg", "./fieltro-v2/500755e36663d3ff.jpg", "./fieltro-v2/5056ff5bfa1139a9.jpg", "./fieltro-v2/50a1b2a348ba48e6.jpg", "./fieltro-v2/50c98066ba279f82.jpg", "./fieltro-v2/51402acbd08e3bcc.jpg", "./fieltro-v2/5190eb0bf944d0a7.jpg", "./fieltro-v2/51a2f18840bdc7b1.jpg", "./fieltro-v2/51b3ca555786e65b.jpg", "./fieltro-v2/51eb5c7f68df81b9.jpg", "./fieltro-v2/524c683c69c11afe.jpg", "./fieltro-v2/52eefe243c564a60.jpg", "./fieltro-v2/539382c10fe12d85.jpg", "./fieltro-v2/542637becb3a4e32.jpg", "./fieltro-v2/54bcc31927adbcbd.jpg", "./fieltro-v2/54fc63b8647bec60.jpg", "./fieltro-v2/5550bb21844ad0d7.jpg", "./fieltro-v2/5558bcf078e32875.jpg", "./fieltro-v2/5570f18e25bb5bb5.jpg", "./fieltro-v2/5714e224d1b58515.jpg", "./fieltro-v2/572e8566d6fc33bf.jpg", "./fieltro-v2/57f4e1e69c3e8951.jpg", "./fieltro-v2/586eca89e28d5c69.jpg", "./fieltro-v2/5885553cf478d64d.jpg", "./fieltro-v2/59a9bec7ff0a5022.jpg", "./fieltro-v2/59ac07b87b57b32d.jpg", "./fieltro-v2/5b285fa85e3a6792.jpg", "./fieltro-v2/5bd6900481adda42.jpg", "./fieltro-v2/5ce0ea2e6da31120.jpg", "./fieltro-v2/5ce9d51e1f1a8ba1.jpg", "./fieltro-v2/5d80601972672aa1.jpg", "./fieltro-v2/5d89bff034227601.jpg", "./fieltro-v2/5ddb7d9cc03af481.jpg", "./fieltro-v2/5ea5180f65d99a1c.jpg", "./fieltro-v2/5ea75d64aa18692a.jpg", "./fieltro-v2/5ee45135f64af702.jpg", "./fieltro-v2/5f4b125f25b7bc46.jpg", "./fieltro-v2/5fcb2f872140fb22.jpg", "./fieltro-v2/6001ae7ca2194016.jpg", "./fieltro-v2/60d149473617a38c.jpg", "./fieltro-v2/60d71ebb1d11f796.jpg", "./fieltro-v2/61176cd22cae4f39.jpg", "./fieltro-v2/61638f148802fca7.jpg", "./fieltro-v2/61c53b3555e35513.jpg", "./fieltro-v2/6270105a5c1f7879.jpg", "./fieltro-v2/627c71eadd59e9ea.jpg", "./fieltro-v2/62c55d72807c1547.jpg", "./fieltro-v2/62d6bdc3e96541d0.jpg", "./fieltro-v2/631b497ae6c6f0ce.jpg", "./fieltro-v2/632fd5ae318f2be2.jpg", "./fieltro-v2/63961d8dcf743e4d.jpg", "./fieltro-v2/63d41f34657203cd.jpg", "./fieltro-v2/64a9fc629acc7e25.jpg", "./fieltro-v2/64ba17e65c79afa1.jpg", "./fieltro-v2/64e9be6635442d9f.jpg", "./fieltro-v2/654617435d3439b1.jpg", "./fieltro-v2/6555a8173344ff43.jpg", "./fieltro-v2/65ba986060b84f63.jpg", "./fieltro-v2/66b41fd0e4d3d6dd.jpg", "./fieltro-v2/6782328660737ba7.jpg", "./fieltro-v2/678bdf7b8c6299a3.jpg", "./fieltro-v2/67ba76d9ae6501b7.jpg", "./fieltro-v2/68884cc29165ad19.jpg", "./fieltro-v2/68fe5d19e7b79933.jpg", "./fieltro-v2/6915ab2e6302e174.jpg", "./fieltro-v2/695dbdfeb93c3260.jpg", "./fieltro-v2/6968752e16537086.jpg", "./fieltro-v2/6a375ecb0edc9c95.jpg", "./fieltro-v2/6b29156a2b2be5f5.jpg", "./fieltro-v2/6ba0d268f3d37199.jpg", "./fieltro-v2/6cd4fe16147ae50d.jpg", "./fieltro-v2/6cd7d86b7f83e670.jpg", "./fieltro-v2/6d279f5644b4d8fc.jpg", "./fieltro-v2/6d3da100a1e60ae6.jpg", "./fieltro-v2/6dcc596db2104f7d.jpg", "./fieltro-v2/6dd3b1aa94560fdf.jpg", "./fieltro-v2/6eae77ada7250650.jpg", "./fieltro-v2/6f5ba64f2f2f0104.jpg", "./fieltro-v2/6f6b76e9e06b8136.jpg", "./fieltro-v2/6faecb751b633ce5.jpg", "./fieltro-v2/70d81489e50a6ec7.jpg", "./fieltro-v2/70f6e83e1cd04cc1.jpg", "./fieltro-v2/7288486fa0595e0e.jpg", "./fieltro-v2/7295a05064f24752.jpg", "./fieltro-v2/72f842a9d8068e3f.jpg", "./fieltro-v2/736e2cd2ac2277da.jpg", "./fieltro-v2/73bdc624a689eb76.jpg", "./fieltro-v2/7415e6a715fe4129.jpg", "./fieltro-v2/74c24f92fe28757a.jpg", "./fieltro-v2/7570063d09c9a11f.jpg", "./fieltro-v2/75b42d68df580acb.jpg", "./fieltro-v2/76823b9fbc89da20.jpg", "./fieltro-v2/769654249e123bf2.jpg", "./fieltro-v2/7705b12caa0c7b4d.jpg", "./fieltro-v2/770745a63732ca70.jpg", "./fieltro-v2/777a00efd5110ef8.jpg", "./fieltro-v2/77b9e3b53a592e1b.jpg", "./fieltro-v2/77e474034630b1c8.jpg", "./fieltro-v2/7895c30d1cffc9fb.jpg", "./fieltro-v2/78b12abea389890c.jpg", "./fieltro-v2/79cefcf6b5d1348c.jpg", "./fieltro-v2/7a6a7644ed7eefd4.jpg", "./fieltro-v2/7a920c2fa43ca5be.jpg", "./fieltro-v2/7b8360a319514e1b.jpg", "./fieltro-v2/7bc2cf6adaa71950.jpg", "./fieltro-v2/7c7affd91c8a1e09.jpg", "./fieltro-v2/7cfde709d740f242.jpg", "./fieltro-v2/7d2dbad09c13bbd0.jpg", "./fieltro-v2/7d9a06dcb21bb27b.jpg", "./fieltro-v2/7da14f050110b60f.jpg", "./fieltro-v2/7dd0fe5cc3245a6a.jpg", "./fieltro-v2/7e9d09e8258ac798.jpg", "./fieltro-v2/7ea71cc70c892a8c.jpg", "./fieltro-v2/7eed2c268291335b.jpg", "./fieltro-v2/7f573ad2f4b9e745.jpg", "./fieltro-v2/7f9c310bb9d7ebb3.jpg", "./fieltro-v2/7fb7218bd372a4ff.jpg", "./fieltro-v2/80786c219376266b.jpg", "./fieltro-v2/812638e126ecd49c.jpg", "./fieltro-v2/813b21acc5f74801.jpg", "./fieltro-v2/815e87320b2be58e.jpg", "./fieltro-v2/8173b3110d49afc3.jpg", "./fieltro-v2/817943d22193ce17.jpg", "./fieltro-v2/81b837d950004c83.jpg", "./fieltro-v2/81e8b4e28c44d196.jpg", "./fieltro-v2/826fc47c33ffcf0e.jpg", "./fieltro-v2/8472bfae7b4d9f67.jpg", "./fieltro-v2/8536ddf2c5b79f5c.jpg", "./fieltro-v2/8553fbc411b3ebe7.jpg", "./fieltro-v2/8565659f2aa70ede.jpg", "./fieltro-v2/85917285df02fb22.jpg", "./fieltro-v2/86339caadd952ab3.jpg", "./fieltro-v2/868eb4a6ddde207a.jpg", "./fieltro-v2/8736b101612ac389.jpg", "./fieltro-v2/878f104d6168e94d.jpg", "./fieltro-v2/88b8f5510bda0a45.jpg", "./fieltro-v2/88ec5baa6007717c.jpg", "./fieltro-v2/892d0fdeaf79d005.jpg", "./fieltro-v2/893c513f22abbe0e.jpg", "./fieltro-v2/89ee485811dfe211.jpg", "./fieltro-v2/8a71290cb999775a.jpg", "./fieltro-v2/8a89acc17ae4ee77.jpg", "./fieltro-v2/8b07415406711f65.jpg", "./fieltro-v2/8b562fcca8d3e4ca.jpg", "./fieltro-v2/8b837da0cc21d66a.jpg", "./fieltro-v2/8b86124ce6ca9450.jpg", "./fieltro-v2/8bc779e47dfaca18.jpg", "./fieltro-v2/8c43e83f748e648c.jpg", "./fieltro-v2/8ce0d9c17da7b56d.jpg", "./fieltro-v2/8d195fcb89106e26.jpg", "./fieltro-v2/8d79260455717c23.jpg", "./fieltro-v2/8e26d27976af36d0.jpg", "./fieltro-v2/8f7f05a2948cc287.jpg", "./fieltro-v2/8fd546ea13711c10.jpg", "./fieltro-v2/8fe465409b4bc49e.jpg", "./fieltro-v2/904c658cd841fad6.jpg", "./fieltro-v2/91129b5d1628fd33.jpg", "./fieltro-v2/919886b001a4450a.jpg", "./fieltro-v2/91de5553b77a8d0f.jpg", "./fieltro-v2/920bc9224ff38cfd.jpg", "./fieltro-v2/92242375951bd16c.jpg", "./fieltro-v2/924f486fe1c8b172.jpg", "./fieltro-v2/925a43055fe19bb4.jpg", "./fieltro-v2/92c3ed7a2994d5d7.jpg", "./fieltro-v2/93c96cde59f9dc56.jpg", "./fieltro-v2/943430fc50e0e9ac.jpg", "./fieltro-v2/94b1f1acffaa5acb.jpg", "./fieltro-v2/94b251a5c1de5c9a.jpg", "./fieltro-v2/956071e5f486295c.jpg", "./fieltro-v2/95941f6b4b43919e.jpg", "./fieltro-v2/95a1753b6743aa90.jpg", "./fieltro-v2/95a6d55bcdd2c0fd.jpg", "./fieltro-v2/9714f723de0556ee.jpg", "./fieltro-v2/979d09053e081283.jpg", "./fieltro-v2/97afa43fa79b6109.jpg", "./fieltro-v2/97c6da4a6a6fa056.jpg", "./fieltro-v2/97c8b4ce430943e5.jpg", "./fieltro-v2/97fd39159417fe21.jpg", "./fieltro-v2/98873095caf80586.jpg", "./fieltro-v2/98e7e3b9f0c55c42.jpg", "./fieltro-v2/9943baff4c0564ac.jpg", "./fieltro-v2/9978006be9c480cc.jpg", "./fieltro-v2/99b2c0641013ff2a.jpg", "./fieltro-v2/9a70fd05682bfaec.jpg", "./fieltro-v2/9aa08e7d05fb1fec.jpg", "./fieltro-v2/9acdb8a282a78f67.jpg", "./fieltro-v2/9b0b30597641c67a.jpg", "./fieltro-v2/9b1842cc2f028318.jpg", "./fieltro-v2/9be961ea7171850a.jpg", "./fieltro-v2/9bf1947546d3c9b2.jpg", "./fieltro-v2/9c01e6abac39c73e.jpg", "./fieltro-v2/9c0d6628e85d8353.jpg", "./fieltro-v2/9c7eb7c0ca4be85f.jpg", "./fieltro-v2/9cd326291db7aa3b.jpg", "./fieltro-v2/9ce8f8bb16ca3265.jpg", "./fieltro-v2/9d2ae57d1bccac64.jpg", "./fieltro-v2/9d3b9f20e750ad37.jpg", "./fieltro-v2/9d56bb785e01cd01.jpg", "./fieltro-v2/9e7932f2b2d403b4.jpg", "./fieltro-v2/9ee1db6b637ad365.jpg", "./fieltro-v2/9f7dc54fed9042d0.jpg", "./fieltro-v2/9f8285a49d664ec3.jpg", "./fieltro-v2/a06a9c6ed7764382.jpg", "./fieltro-v2/a088678f4052f33a.jpg", "./fieltro-v2/a0a3f09b4f1be4e6.jpg", "./fieltro-v2/a16ad87541336af9.jpg", "./fieltro-v2/a175aaf3e4f4b519.jpg", "./fieltro-v2/a178b216c1a7233b.jpg", "./fieltro-v2/a1b3dcc4fbc9b751.jpg", "./fieltro-v2/a1bd49d44bdbd645.jpg", "./fieltro-v2/a35d452317decb3e.jpg", "./fieltro-v2/a37816ad41718d38.jpg", "./fieltro-v2/a382cfd4d81abfc1.jpg", "./fieltro-v2/a4078f85f44c66a0.jpg", "./fieltro-v2/a44e3a437d28798b.jpg", "./fieltro-v2/a4bce891ed3909b4.jpg", "./fieltro-v2/a55a7d10142ccd0d.jpg", "./fieltro-v2/a55ef5c23d978004.jpg", "./fieltro-v2/a5d51978f4ac4d95.jpg", "./fieltro-v2/a72d39076f189af7.jpg", "./fieltro-v2/a8059c20dfacf20b.jpg", "./fieltro-v2/a83f1cfa802ae3bc.jpg", "./fieltro-v2/aa66cd0fef77a9d9.jpg", "./fieltro-v2/aa782eb14d189b24.jpg", "./fieltro-v2/aa846dd2ac207ae6.jpg", "./fieltro-v2/aa9c2ac78eebae08.jpg", "./fieltro-v2/aaa7705e7b3a3c80.jpg", "./fieltro-v2/aaaa381fa7155405.jpg", "./fieltro-v2/aae9bb52d8255266.jpg", "./fieltro-v2/ac0188eac7e22dae.jpg", "./fieltro-v2/aca0f6c2d13887b4.jpg", "./fieltro-v2/ad1c4d52cb083fde.jpg", "./fieltro-v2/ad24f6ca136577a8.jpg", "./fieltro-v2/ad89f4840e97b17c.jpg", "./fieltro-v2/ae2466ec8883e8db.jpg", "./fieltro-v2/ae54e55d45b5f18d.jpg", "./fieltro-v2/ae8ac3e9b50e576d.jpg", "./fieltro-v2/ae9a1b14a1d4ed73.jpg", "./fieltro-v2/aeca10363384b538.jpg", "./fieltro-v2/af09294a0da25d35.jpg", "./fieltro-v2/af373675cdbb87eb.jpg", "./fieltro-v2/af4925c73f4d90b1.jpg", "./fieltro-v2/af67f7eaf923f568.jpg", "./fieltro-v2/af722839ffb84fbf.jpg", "./fieltro-v2/afcc38b7b070f217.jpg", "./fieltro-v2/afff6db1842ea14a.jpg", "./fieltro-v2/b03aacabd000b733.jpg", "./fieltro-v2/b03f71a33e8bd5d8.jpg", "./fieltro-v2/b0659ed572001358.jpg", "./fieltro-v2/b0fa1629581da20b.jpg", "./fieltro-v2/b117a346f382e134.jpg", "./fieltro-v2/b1cbb72c069d1bd9.jpg", "./fieltro-v2/b1d39003f6f5b649.jpg", "./fieltro-v2/b297c8872de8f53f.jpg", "./fieltro-v2/b2d5cb76f037fc71.jpg", "./fieltro-v2/b3233456576d4830.jpg", "./fieltro-v2/b32b783a5c5b8987.jpg", "./fieltro-v2/b366e37143282dd2.jpg", "./fieltro-v2/b415531fdd6bf09c.jpg", "./fieltro-v2/b47d9dc045397bd4.jpg", "./fieltro-v2/b48bc4810cec0ff6.jpg", "./fieltro-v2/b632e695220518f5.jpg", "./fieltro-v2/b692771ff3df9e79.jpg", "./fieltro-v2/b740271c1775cb70.jpg", "./fieltro-v2/b75d95501d360782.jpg", "./fieltro-v2/b795fb198d96e164.jpg", "./fieltro-v2/b7968bf3b66980be.jpg", "./fieltro-v2/b7f45d9a9671d246.jpg", "./fieltro-v2/b81116d2aa399175.jpg", "./fieltro-v2/b8250a69aae6ece8.jpg", "./fieltro-v2/b87ec6f3411ce868.jpg", "./fieltro-v2/b9474467af669e0c.jpg", "./fieltro-v2/b98861eba5cd6b8d.jpg", "./fieltro-v2/ba1be460df4a30ad.jpg", "./fieltro-v2/baa2083399e46bd8.jpg", "./fieltro-v2/bb4d3b6e7a25595a.jpg", "./fieltro-v2/bbe5165ff15ed5a8.jpg", "./fieltro-v2/bc229e3e42f3c0ba.jpg", "./fieltro-v2/bc348833e98f7276.jpg", "./fieltro-v2/bc3df82086f76c1f.jpg", "./fieltro-v2/bcc3d1a56d6dd585.jpg", "./fieltro-v2/bed761cc2e182287.jpg", "./fieltro-v2/bee8039b26b2b66e.jpg", "./fieltro-v2/bf7de158255f0a6c.jpg", "./fieltro-v2/bfc945b183c3b7b4.jpg", "./fieltro-v2/bff75658a267b15b.jpg", "./fieltro-v2/c032c2c7570b1b77.jpg", "./fieltro-v2/c0357fe2d1b16437.jpg", "./fieltro-v2/c21b7b832414800d.jpg", "./fieltro-v2/c2359d84af86cdde.jpg", "./fieltro-v2/c3628cdb1c31c5b0.jpg", "./fieltro-v2/c3cb926a6cab6988.jpg", "./fieltro-v2/c492594a13df4be1.jpg", "./fieltro-v2/c4b1c239f58bfff9.jpg", "./fieltro-v2/c528f55604bb1f0f.jpg", "./fieltro-v2/c54adac717f4bb99.jpg", "./fieltro-v2/c56be2242a8b222b.jpg", "./fieltro-v2/c5a4e0514b6f05f5.jpg", "./fieltro-v2/c5dba185b671af46.jpg", "./fieltro-v2/c616bb1c3070f957.jpg", "./fieltro-v2/c738ab2e0d4349d7.jpg", "./fieltro-v2/c74af6f72986076f.jpg", "./fieltro-v2/c8169799ceb21861.jpg", "./fieltro-v2/c8a0b3d08e2b6626.jpg", "./fieltro-v2/c8fa3af3be35f073.jpg", "./fieltro-v2/c9700bcf04a615ce.jpg", "./fieltro-v2/c9a34d11a8cee0e0.jpg", "./fieltro-v2/c9d73c8745e442c1.jpg", "./fieltro-v2/ca1d5406bf0b0669.jpg", "./fieltro-v2/ca67958dfeea28db.jpg", "./fieltro-v2/cadb190c54c0cd18.jpg", "./fieltro-v2/cb26e5f03d4ac546.jpg", "./fieltro-v2/cbb0e2c10fffbd41.jpg", "./fieltro-v2/cc2a820e1b77e869.jpg", "./fieltro-v2/ccc3595339060f2c.jpg", "./fieltro-v2/cce07a0d9be2f5b6.jpg", "./fieltro-v2/ccf61faf45c84cfc.jpg", "./fieltro-v2/cd77aae8dd5e0b67.jpg", "./fieltro-v2/cda7af88145750da.jpg", "./fieltro-v2/cddfedf3ec51fafc.jpg", "./fieltro-v2/cdfb7f6de649b939.jpg", "./fieltro-v2/ce0f673eb0c959f2.jpg", "./fieltro-v2/ce5d1baed67066aa.jpg", "./fieltro-v2/ce7e1ec34021b74f.jpg", "./fieltro-v2/ce8e1c5c83c1ab43.jpg", "./fieltro-v2/ce8f1e6cb9b8da3c.jpg", "./fieltro-v2/cebf0ce8f32af12e.jpg", "./fieltro-v2/cf3b9bef24c1ad2b.jpg", "./fieltro-v2/cfaf2c11a7969159.jpg", "./fieltro-v2/cfccd398f030f769.jpg", "./fieltro-v2/d051bc8a101eb158.jpg", "./fieltro-v2/d11e96bf7afc4060.jpg", "./fieltro-v2/d140f66dfcddaea8.jpg", "./fieltro-v2/d15730cbcae48fa6.jpg", "./fieltro-v2/d251ecd32dd394c6.jpg", "./fieltro-v2/d2fe2ae272ffa745.jpg", "./fieltro-v2/d36930df837ca166.jpg", "./fieltro-v2/d36abcdfefcb35ef.jpg", "./fieltro-v2/d3d9b0e9b1d4e890.jpg", "./fieltro-v2/d43b174cac682dd7.jpg", "./fieltro-v2/d54c820e4d2dcdcf.jpg", "./fieltro-v2/d5ed8e702c162082.jpg", "./fieltro-v2/d617cb2965ec0793.jpg", "./fieltro-v2/d648a1a42d2f9e33.jpg", "./fieltro-v2/d69956229e4107b0.jpg", "./fieltro-v2/d6cb631648594826.jpg", "./fieltro-v2/d702059970559e93.jpg", "./fieltro-v2/d71baf99e4979b2f.jpg", "./fieltro-v2/d7cde7b1fd8ca3a0.jpg", "./fieltro-v2/d8386230739751a0.jpg", "./fieltro-v2/d862ba8fa36ae642.jpg", "./fieltro-v2/d8817f10062338e5.jpg", "./fieltro-v2/d8bd4a66b8e5a0dd.jpg", "./fieltro-v2/d9201de4fb80f780.jpg", "./fieltro-v2/d963a791a6c6df07.jpg", "./fieltro-v2/d97ed8fd721aa00b.jpg", "./fieltro-v2/d9c5d28fca3ca057.jpg", "./fieltro-v2/da9e3976bc6e9377.jpg", "./fieltro-v2/db04846e61a40cf9.jpg", "./fieltro-v2/db46e050b0c31575.jpg", "./fieltro-v2/db6c87a5ae50c9c1.jpg", "./fieltro-v2/db812e565a809a2c.jpg", "./fieltro-v2/dbf0c7a9d4f20c80.jpg", "./fieltro-v2/dc07b364ae72d63e.jpg", "./fieltro-v2/dcb7e023e9992c0c.jpg", "./fieltro-v2/dcf509346682ae22.jpg", "./fieltro-v2/dd453386604d9d5e.jpg", "./fieltro-v2/dd55624f49ea345e.jpg", "./fieltro-v2/ddbb13121e168c3c.jpg", "./fieltro-v2/ddefb702e4f782b1.jpg", "./fieltro-v2/de9415e70cf90dee.jpg", "./fieltro-v2/deb510c870ed1c12.jpg", "./fieltro-v2/df6607802514d51e.jpg", "./fieltro-v2/df959fa763ae4c1c.jpg", "./fieltro-v2/e0076e37b16b3d78.jpg", "./fieltro-v2/e09c7a1382e35f55.jpg", "./fieltro-v2/e0a8f75982c554ca.jpg", "./fieltro-v2/e10f99d52b758791.jpg", "./fieltro-v2/e1a538d889fe071a.jpg", "./fieltro-v2/e202d68f734bb912.jpg", "./fieltro-v2/e2860393304c3efd.jpg", "./fieltro-v2/e28ea3a40c977997.jpg", "./fieltro-v2/e30f503f5f4c1bd5.jpg", "./fieltro-v2/e3385a9c9de490d5.jpg", "./fieltro-v2/e33b025f141ed9ca.jpg", "./fieltro-v2/e3779e390191626d.jpg", "./fieltro-v2/e377f490e8f85ce1.jpg", "./fieltro-v2/e3e0b363d6023c06.jpg", "./fieltro-v2/e49982f7476de777.jpg", "./fieltro-v2/e50e77dc0175daa8.jpg", "./fieltro-v2/e5406c11acc16609.jpg", "./fieltro-v2/e59fec71a5783a6f.jpg", "./fieltro-v2/e5b904f6f72b4d41.jpg", "./fieltro-v2/e5c043f71118f4d4.jpg", "./fieltro-v2/e5e879ed6d401946.jpg", "./fieltro-v2/e64deae0efa0051a.jpg", "./fieltro-v2/e683e9065cb0dc75.jpg", "./fieltro-v2/e6a0f23926f1a0a7.jpg", "./fieltro-v2/e7a53c0d7dcab68b.jpg", "./fieltro-v2/e804017ddf86fe24.jpg", "./fieltro-v2/e83101e0883c5b8c.jpg", "./fieltro-v2/e97c7f7bd4a3136d.jpg", "./fieltro-v2/eaac55d16ef42ef9.jpg", "./fieltro-v2/eac4c7fde4b1394c.jpg", "./fieltro-v2/eacb1f3b7add6e8f.jpg", "./fieltro-v2/eb3dd04eff5d542f.jpg", "./fieltro-v2/eb6927d266d85ec1.jpg", "./fieltro-v2/ec83c282e206ad54.jpg", "./fieltro-v2/ece2328b34fdc386.jpg", "./fieltro-v2/ececbc76a8839195.jpg", "./fieltro-v2/ef2b405b63deb2aa.jpg", "./fieltro-v2/ef572d788e591a9e.jpg", "./fieltro-v2/ef70a2c43b035d54.jpg", "./fieltro-v2/f019cc85c10d4b59.jpg", "./fieltro-v2/f03026f8b4557049.jpg", "./fieltro-v2/f0d71ba812bbf3e9.jpg", "./fieltro-v2/f1928634bb7b4e66.jpg", "./fieltro-v2/f2acdcfecaf0e08a.jpg", "./fieltro-v2/f32c92f7646cea55.jpg", "./fieltro-v2/f36ed13493cc19d3.jpg", "./fieltro-v2/f39646d8056e05ec.jpg", "./fieltro-v2/f3f9789bf7b4c7fb.jpg", "./fieltro-v2/f4076882e50f8a81.jpg", "./fieltro-v2/f458681164ef6df0.jpg", "./fieltro-v2/f481a2e35558cd96.jpg", "./fieltro-v2/f4cb01364dcb1ace.jpg", "./fieltro-v2/f5286296d17a78fb.jpg", "./fieltro-v2/f57894ac277834bb.jpg", "./fieltro-v2/f5a202b99f93fc12.jpg", "./fieltro-v2/f6034a51fb7bfd91.jpg", "./fieltro-v2/f678c9f9b3367740.jpg", "./fieltro-v2/f69f6a650f56df9e.jpg", "./fieltro-v2/f7f8fd33a90a8cb2.jpg", "./fieltro-v2/f968b572eafd88d3.jpg", "./fieltro-v2/f99f140ca7462aae.jpg", "./fieltro-v2/f9ddde350747662a.jpg", "./fieltro-v2/fa240e9d7cdd8b24.jpg", "./fieltro-v2/fa328b8d41f47697.jpg", "./fieltro-v2/fa39d26873d8015a.jpg", "./fieltro-v2/fa5d1826384864b9.jpg", "./fieltro-v2/fb1756db3b79ef37.jpg", "./fieltro-v2/fb75836c6e72f777.jpg", "./fieltro-v2/fb8120c1c784a5ac.jpg", "./fieltro-v2/fbaa7e86e8c57ad2.jpg", "./fieltro-v2/fbc89154dca6e4b2.jpg", "./fieltro-v2/fc3d8f0dba59f0c2.jpg", "./fieltro-v2/fc5bdf89ff26a17c.jpg", "./fieltro-v2/fd9ecc9c05a42058.jpg", "./fieltro-v2/fe2932239b46b7d5.jpg", "./fieltro-v2/fe569b3711a6ee2d.jpg", "./fieltro-v2/fe7c8aa6827a5b3c.jpg", "./fieltro-v2/ff0815b66dfc1e5a.jpg", "./fieltro-v2/ff5eb0a4154edbac.jpg", "./fieltro-v2/ff8581be5f5d6bba.jpg", "./fieltro-v2/fffc206ce4fbcae3.jpg"]);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => {
      // No falla la instalación entera si alguna de las rutas no existe
      // (por ejemplo si el archivo real no se llama index.html) —
      // cachea las que sí resuelven.
      return Promise.all(
        APP_SHELL.map((url) =>
          cache.add(url).catch(() => {})
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k.startsWith('comunicap-') && k !== CACHE_VERSION).map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Solo cachear GET — nunca interceptar POST/PATCH (login, guardado en
  // Supabase, etc.) para no interferir con la sincronización real.
  if (req.method !== 'GET') return;

  // Llamadas a Supabase / APIs externas: siempre red, nunca caché —
  // los datos clínicos y de licencia deben ser lo más frescos posible
  // cuando hay conexión, y si no hay conexión el código de la app ya
  // maneja el error de red de forma segura (ver verificarSesionActiva).
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // HTML y lógica: actualizar primero desde la red, conservando la copia offline.
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('.js')) {
    event.respondWith(caches.open(CACHE_VERSION).then(async cache => {
      try { const res=await fetch(req); if(res.ok) await cache.put(req,res.clone()); return res; }
      catch(e) { return (await cache.match(req)) || new Response('Sin conexión',{status:503}); }
    }));
    return;
  }
  // App shell (HTML/CSS/JS/imágenes propias): cache-first con
  // actualización en segundo plano (stale-while-revalidate). Así la
  // app abre INSTANTÁNEAMENTE incluso sin red, y se actualiza sola en
  // cuanto vuelve la conexión.
  event.respondWith(
    caches.open(CACHE_VERSION).then((cache) =>
      cache.match(req).then((cached) => {
        const networkFetch = fetch(req)
          .then((res) => {
            if (res && res.status === 200) cache.put(req, res.clone());
            return res;
          })
          .catch(() => cached); // sin red y sin caché: no hay nada más que ofrecer
        return cached || networkFetch;
      })
    )
  );
});
