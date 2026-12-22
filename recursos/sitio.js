/* Dibuja el sitio a partir de datos/contenido.json. Todo lo editable vive en ese archivo. */
(function () {
  "use strict";
  var raiz = window.SITIO_RAIZ || "";
  var rutaPagina = window.SITIO_RUTA || function (id) { return id + ".html"; };
  /* Enlace a un tratamiento dentro de su página (ancla #t-nombre) */
  var rutaAncla = window.SITIO_RUTA_ANCLA || function (id, ancla) { return id + ".html#" + ancla; };
  function slug(t) { return "t-" + String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  /* A qué servicio lleva una pieza del carrusel: por su campo «servicio» (página o página|tratamiento) o por el mismo nombre del tratamiento */
  function destinoPieza(c, p) {
    var pag = "", nom = p.nombre;
    if (p.servicio) { var x = String(p.servicio).split("|"); pag = x[0]; nom = x[1] || ""; }
    for (var i = 0; i < c.lineas.length; i++) {
      var l = c.lineas[i]; if (!l.visible || (pag && l.id !== pag)) continue;
      if (!nom) return rutaPagina(l.id);
      for (var g = 0; g < l.grupos.length; g++) for (var k = 0; k < l.grupos[g].tratamientos.length; k++) {
        var t = l.grupos[g].tratamientos[k];
        if (t.visible && t.nombre === nom) return rutaAncla(l.id, slug(t.nombre));
      }
      if (pag) return rutaPagina(l.id);
    }
    return pag ? rutaPagina(pag) : "";
  }

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function enlaceSeguro(u) { return /^https?:\/\//i.test(u || "") ? u : "#"; }
  function foto(p) {
    if (window.SITIO_FOTOS && window.SITIO_FOTOS[p]) return window.SITIO_FOTOS[p];
    return /^(data:image\/|https?:)/.test(p || "") ? p : raiz + (p || "");
  }
  function wa(c, tema) {
    return "https://api.whatsapp.com/send?phone=" + encodeURIComponent(c.contacto.whatsapp) +
      "&text=" + encodeURIComponent(c.contacto.saludo + (tema || "sus tratamientos"));
  }

  var FILTRO = '<filter id="acuarela" x="-10%" y="-20%" width="120%" height="140%">' +
    '<feTurbulence type="fractalNoise" baseFrequency=".012 .09" numOctaves="4" seed="7"/>' +
    '<feDisplacementMap in="SourceGraphic" scale="46"/></filter>';
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + FILTRO +
    '<linearGradient id="oroAro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dcc080"/>' +
    '<stop offset=".5" stop-color="#b89447"/><stop offset="1" stop-color="#d4b673"/></linearGradient></defs></svg>';
  var PINCELADA = '<div class="pincelada" aria-hidden="true"><svg viewBox="0 0 600 220" preserveAspectRatio="none">' +
    '<path filter="url(#acuarela)" fill="currentColor" d="M18 74C120 36 300 30 586 26c10 40 8 118-8 168-190 8-390 14-552 6C6 160 6 112 18 74z"/></svg></div>';
  /* Gestos del logo: arcos abiertos, puntos dorados y rama de hojas */
  var RAMA = '<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M0 0C10-14 20-30 26-52"/>' +
    '<path d="M26-52C14-62 12-80 20-96 32-84 34-66 26-52Z"/><path d="M15-27C2-30-10-42-14-56 2-54 12-42 15-27Z"/><path d="M20-38C32-52 46-58 62-60 56-44 40-34 20-38Z"/><path d="M7-13C18-20 32-22 44-20 36-10 20-6 7-13Z"/></g>';
  /* Aro abierto del logo para los medallones de servicios: se completa al pasar el cursor */
  var ARO_ABIERTO = '<svg class="aro-abierto" viewBox="0 0 200 200" fill="none" aria-hidden="true">' +
    '<circle class="aro-base" cx="100" cy="100" r="96" pathLength="100"/>' +
    '<g fill="#b89447"><circle cx="16" cy="58" r="2"/><circle cx="9" cy="74" r="1.1"/><circle cx="186" cy="140" r="2"/><circle cx="192" cy="124" r="1.1"/></g></svg>';
  var AROS = '<div class="aros" aria-hidden="true"><svg viewBox="0 0 200 200" fill="none" stroke="url(#oroAro)">' +
    '<path class="trazar" pathLength="1" stroke-width="1.1" stroke-linecap="round" d="M112 3.7A97 97 0 0 0 9 134"/>' +
    '<path class="trazar" pathLength="1" stroke-width="1.1" stroke-linecap="round" d="M88 196.300A97 97 0 0 0 191 66"/>' +
    '<g fill="#b89447" stroke="none"><circle cx="20" cy="42" r="1.7"/><circle cx="11" cy="58" r=".9"/><circle cx="35" cy="22" r="1"/><circle cx="180" cy="158" r="1.7"/><circle cx="189" cy="143" r=".9"/><circle cx="165" cy="178" r="1"/></g>' +
    '<g transform="translate(164 40) rotate(28) scale(.62)" stroke-width="1.5">' + RAMA + "</g></svg></div>";
  var HOJITA = '<svg class="hojita" viewBox="-20 -100 90 105" aria-hidden="true" stroke="currentColor" stroke-width="2.4">' + RAMA + "</svg>";
  var ROSTRO = '<svg class="hojita icono-linea" viewBox="12 4 42 54" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M23.5 22C22.5 33 24 41 32 47C40 41 41.5 33 40.5 22"/><path d="M21 31C17 14 27 6 35 7.5C45 9 48 19 44 30C42.5 35 44 40 49 44"/><path d="M24 21C30 20 35 15 36 10C37 15 39 19 41 21"/><path d="M26.5 29.5q2.4 1.6 4.6 0M33 29.5q2.3 1.6 4.6 0"/><path d="M32 31c0 2.5-.4 4-1.6 5h2.6"/><path d="M29 40q3 1.8 6 0"/><path d="M28 46v8M36 46v8"/></svg>';
  var CUERPO = '<svg class="hojita icono-linea" viewBox="14 2 36 60" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="9.5" r="4.6"/><path d="M35.5 6.5c2.5-1.5 4.5 0 4 2.5c-.4 2-2.4 2.4-3.6 1.6"/><path d="M30.3 14v3c-2 1.4-6 1.6-8.2 3.4c-1.4 1.2-1.6 3.6-1.6 6"/><path d="M33.7 14v3c2 1.4 6 1.6 8.2 3.4c1.4 1.2 1.6 3.6 1.6 6"/><path d="M24 22c.4 3 .6 5 2.4 6.4"/><path d="M40 22c-.4 3-.6 5-2.4 6.4"/><path d="M26.6 28.6c.6 3-.4 5.6-1.8 8c-1.8 3-2.6 6-2.2 9c.4 3.4 2 6.6 2.6 9.4c.4 1.8.2 3.6 0 5"/><path d="M37.4 28.6c-.6 3 .4 5.6 1.8 8c1.8 3 2.6 6 2.2 9c-.4 3.4-2 6.6-2.6 9.4c-.4 1.8-.2 3.6 0 5"/><path d="M32 44v15"/><circle cx="32" cy="35.5" r=".7" fill="currentColor"/></svg>';

  /* Carrusel de piezas gráficas: se muestran completas, sin recortar, y se amplían al tocarlas */
  /* Carruseles: piezas gráficas completas (se amplían al tocarlas) o, si no hay imagen, tarjetas de texto */
  function listaCarrusel(c, clave) {
    if (clave === "corporal") {
      var pc = c.piezasCorporales;
      return pc && pc.activa ? (pc.lista || []).filter(function (p) { return p.imagen || p.texto || p.precio; }) : [];
    }
    return (c.piezas || []).filter(function (p) { return p.imagen; });
  }
  function piezasSec(c, clave, etiqueta, titulo, firma) {
    var lista = listaCarrusel(c, clave);
    if (!lista.length) return "";
    var figuras = lista.map(function (p, k) {
      var dest = destinoPieza(c, p);
      var abre = dest ? '<a class="pieza" href="' + esc(dest) + '" data-i="' + k + '" aria-label="Ver el detalle de ' + esc(p.nombre) + '">' : '<button type="button" class="pieza" data-i="' + k + '" aria-label="Ampliar: ' + esc(p.nombre) + '">';
      var cierra = dest ? "</a>" : "</button>";
      if (p.imagen) return abre + '<img src="' + esc(foto(p.imagen)) + '" alt="' + esc(p.alt || p.nombre) + '"' + (k ? ' loading="lazy"' : "") + ">" + cierra;
      return abre.replace('class="pieza"', 'class="pieza ficha"') + HOJITA + "<h3>" + esc(p.nombre) + "</h3>" + (p.texto ? "<p>" + esc(p.texto) + "</p>" : "") + (p.precio ? '<b class="ficha-precio">' + esc(p.precio) + "</b>" : "") + cierra;
    }).join("");
    var puntos = lista.map(function (p, k) {
      return '<button type="button" class="punto" data-i="' + k + '" aria-label="Ver ' + esc(p.nombre) + '"></button>';
    }).join("");
    var mandos = lista.length > 1 ? '<div class="mandos' + (lista.length > 5 ? " muchos" : "") + (lista.length > 9 ? " muchisimos" : "") + '"><button type="button" class="flecha" data-d="-1" aria-label="Anterior">‹</button>' + puntos +
      '<span class="contador" aria-live="polite"></span><button type="button" class="flecha" data-d="1" aria-label="Siguiente">›</button><button type="button" class="pausa"></button></div>' : "";
    return '<section class="piezas" data-carrusel="' + clave + '" aria-roledescription="carrusel" aria-label="' + esc(etiqueta + " " + titulo + " " + firma) + '"><div class="envoltura"><span class="versalitas">' + esc(etiqueta) + "</span><h2>" + esc(titulo) +
      '<span class="firma">' + esc(firma) + '</span></h2></div><div class="escenario">' + figuras + "</div>" + mandos +
      '<div class="pieza-accion"><a class="boton" target="_blank" rel="noopener" href="#">Agendar este tratamiento</a><button type="button" class="ampliar">Ver la pieza completa</button></div>' +
      '<dialog class="visor" aria-label="Pieza ampliada"><button type="button" class="visor-cerrar">Cerrar</button><div class="visor-marco"><img alt=""><a class="visor-wa" target="_blank" rel="noopener" href="#">Agendar por WhatsApp</a></div></dialog></section>';
  }
  function piezas(c) { var i = c.inicio; return piezasSec(c, "facial", i.piezasEtiqueta, i.piezasTitulo, i.piezasFirma); }
  function piezasCorporales(c) { var pc = c.piezasCorporales || {}; return piezasSec(c, "corporal", pc.etiqueta || "", pc.titulo || "", pc.firma || ""); }
  var relojesPiezas = [];
  function activarPiezas(raizEl, c) {
    relojesPiezas.forEach(clearInterval); relojesPiezas = [];
    raizEl.querySelectorAll(".piezas").forEach(function (s) { activarCarrusel(s, c, listaCarrusel(c, s.dataset.carrusel)); });
  }
  function activarCarrusel(s, c, lista) {
    var fs = s.querySelectorAll(".pieza"), ps = s.querySelectorAll(".punto"), bp = s.querySelector(".pausa"), n = fs.length, a = 0;
    var cta = s.querySelector(".pieza-accion a"), visor = s.querySelector(".visor"), vimg = visor.querySelector("img");
    var quieto = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, parado = quieto, sobre = false;
    function mostrar(k) {
      a = (k + n) % n;
      fs.forEach(function (f, j) {
        var d = (j - a + n) % n; if (d > n / 2) d -= n;
        f.classList.remove("centro", "derecha", "izquierda", "oculta");
        f.classList.add(d === 0 ? "centro" : d === 1 ? "derecha" : d === -1 ? "izquierda" : "oculta");
        f.tabIndex = d === 0 ? 0 : -1;
        f.setAttribute("aria-hidden", d === 0 ? "false" : "true");
      });
      ps.forEach(function (b, j) { if (j === a) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
      var bAm = s.querySelector(".ampliar"); if (bAm) bAm.hidden = !lista[a].imagen;
      cta.href = wa(c, lista[a].nombre);
      var ct = s.querySelector(".contador"); if (ct) ct.textContent = (a + 1) + " / " + n;
    }
    function rotulo() { if (!bp) return; bp.textContent = parado ? "Seguir" : "Pausa"; bp.setAttribute("aria-label", parado ? "Reanudar el carrusel" : "Pausar el carrusel"); }
    mostrar(0); rotulo();
    function ampliar() {
      var im = fs[a].querySelector("img"); if (!im) return;
      vimg.src = im.src; vimg.alt = lista[a].alt || lista[a].nombre;
      /* Las piezas del estilo B tienen el botón de WhatsApp abajo a la derecha: encima va un enlace real */
      var vw = visor.querySelector(".visor-wa"); vw.href = wa(c, lista[a].nombre); vw.hidden = !/pieza-b-/.test(lista[a].imagen || "");
      visor.showModal();
    }
    fs.forEach(function (f, j) { f.onclick = function (e) {
      if (j !== a) { e.preventDefault(); e.stopPropagation(); return mostrar(j); }
      if (f.tagName !== "A") ampliar();
    }; });
    var bA = s.querySelector(".ampliar"); if (bA) bA.onclick = ampliar;
    visor.querySelector(".visor-cerrar").onclick = function () { visor.close(); };
    visor.addEventListener("click", function (e) { if (e.target === visor) visor.close(); });
    s.querySelectorAll(".flecha").forEach(function (b) { b.onclick = function () { mostrar(a + Number(b.dataset.d)); }; });
    ps.forEach(function (b) { b.onclick = function () { mostrar(Number(b.dataset.i)); }; });
    if (bp) bp.onclick = function () { parado = !parado; rotulo(); };
    s.addEventListener("mouseenter", function () { sobre = true; });
    s.addEventListener("mouseleave", function () { sobre = false; });
    s.addEventListener("focusin", function () { sobre = true; });
    s.addEventListener("focusout", function () { sobre = false; });
    var x0 = null, esc2 = s.querySelector(".escenario");
    esc2.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    esc2.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) mostrar(a + (dx < 0 ? 1 : -1));
    });
    if (n > 1) relojesPiezas.push(setInterval(function () { if (!parado && !sobre && !visor.open && !document.hidden) mostrar(a + 1); }, 7000));
  }

  /* Testimonios reales de Google, copiados a mano desde el panel */
  function testimonios(c) {
    var t = c.testimonios;
    if (!t || !t.activa) return "";
    var lista = (t.lista || []).filter(function (x) { return x.visible && x.texto; });
    if (!lista.length) return "";
    var valor = parseFloat(String(t.calificacion).replace(",", "."));
    var estrellas = isNaN(valor) ? "" : '<span class="estrellas" role="img" aria-label="' + esc(t.calificacion) + ' de 5 estrellas"><span class="estrellas-llenas" style="width:' + Math.max(0, Math.min(100, valor * 20)) + '%">★★★★★</span>★★★★★</span>';
    var tarjetas = lista.map(function (x) {
      return '<figure class="testimonio"><blockquote>«' + esc(x.texto) + '»</blockquote><figcaption>' + esc(x.autora) + "<span>Reseña en Google</span></figcaption></figure>";
    }).join("");
    return '<section class="seccion testimonios aparece"><div class="envoltura"><span class="versalitas">' + esc(t.etiqueta) + "</span><h2>" + esc(t.titulo) + '<span class="firma">' + esc(t.firma) + "</span></h2>" +
      '<p class="resumen-resenas">' + estrellas + " <b>" + esc(t.calificacion) + "</b> · " + esc(t.total) + ' reseñas en Google</p><div class="testimonios-lista">' + tarjetas + "</div>" +
      '<div class="acciones"><a class="boton linea" href="' + esc(enlaceSeguro(t.enlaceVer)) + '" target="_blank" rel="noopener">Ver todas en Google</a><a class="boton linea" href="' + esc(enlaceSeguro(t.enlaceEscribir)) + '" target="_blank" rel="noopener">Escribir una reseña</a></div></div></section>';
  }

  function cabecera(c, actual) {
    var enl = [{ id: "index", nombre: "Inicio" }].concat(c.lineas.filter(function (l) { return l.visible; }))
      .concat(c.tienda && c.tienda.activa ? [{ id: "tienda", nombre: c.tienda.nombre || "Tienda" }] : [])
      .concat([{ id: "contacto", nombre: "Contacto" }]).map(function (l) {
        return '<a href="' + rutaPagina(l.id) + '"' + (l.id === actual ? ' aria-current="page"' : "") + ">" + esc(l.nombre) + "</a>";
      }).join("");
    var promo = c.promocion && c.promocion.activa && c.promocion.texto
      ? '<div class="promo">' + esc(c.promocion.texto) + ' · <a href="' + wa(c, "la promoción") + '" target="_blank" rel="noopener">Quiero saber más</a></div>' : "";
    return DEFS + '<a class="saltar" href="#contenido">Saltar al contenido</a>' + promo +
      '<header class="cabecera"><div class="envoltura"><a class="logo" href="' + rutaPagina("index") + '">' +
      '<img src="' + foto("recursos/fotos/logo-cabecera.jpg") + '" alt="Jency Gómez SPA"></a>' +
      '<button class="boton-menu" type="button" aria-expanded="false">Menú</button>' +
      '<nav class="menu" aria-label="Principal">' + enl + "</nav></div></header>";
  }

  function urlMapa(k) { return enlaceSeguro(k.mapaEnlace); }
  /* Solo acepta el enlace oficial de inserción; admite pegar el código completo del iframe que da Google Maps */
  function mapaIncrustado(k, clase) {
    var m = String(k.mapaInsertar || "").match(/https:\/\/www\.google\.com\/maps\/embed\?[^"'\s<>]+/);
    /* El mapa se muestra cargado dentro de la tarjeta, con el botón para abrir Google Maps */
    return '<div class="mapa-tarjeta ' + clase + '">' + (m ? '<iframe class="mapa-vivo" src="' + esc(m[0]) + '" title="Mapa de ' + esc(k.direccion) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>') +
      '<p>' + esc(k.direccion) + '</p><div class="mapa-acciones"><a class="boton" href="' + esc(urlMapa(k)) + '" target="_blank" rel="noopener">Ver en Google Maps</a></div></div>';
  }
  function bloquePagos(k) {
    if (!k.pagos && !(k.tarjetas || []).length) return "";
    var chips = (k.tarjetas || []).map(function (t) { return '<li>' + esc(t) + "</li>"; }).join("");
    var enlace = /^https:\/\//i.test(k.enlacePago || "") ? k.enlacePago : "";
    var boton = enlace ? '<a class="boton" href="' + esc(enlace) + '" target="_blank" rel="noopener">Pagar en línea' + (k.plataformaPago ? " con " + esc(k.plataformaPago) : "") + "</a>" +
      '<p class="nota-pago">El pago se procesa en ' + esc(k.plataformaPago || "la plataforma de pago") + ". Nunca te pediremos los datos de tu tarjeta por WhatsApp.</p>" : "";
    return "<div><dt>Formas de pago</dt><dd>" + (k.pagos ? esc(k.pagos) : "") + (chips ? '<ul class="tarjetas" aria-label="Tarjetas aceptadas">' + chips + "</ul>" : "") + boton + "</dd></div>";
  }
  function pie(c, actual) {
    var k = c.contacto;
    var redes = [["Instagram", k.instagram], ["Facebook", k.facebook], ["TikTok", k.tiktok]].filter(function (r) { return r[1]; })
      .map(function (r) { return '<li><a href="' + esc(enlaceSeguro(r[1])) + '" target="_blank" rel="noopener">' + r[0] + "</a></li>"; }).join("");
    return '<footer class="pie"><div class="envoltura"><img src="' + foto("recursos/fotos/logo.jpg") + '" alt="Jency Gómez SPA, cuidado facial y corporal">' +
      "<div><h3>Visítanos</h3><p>" + esc(k.direccion) + "<br>" + esc(k.horario) + '</p>' + (actual === "contacto" ? "" : mapaIncrustado(k, "mapa-pie")) + "</div>" +
      "<div><h3>Síguenos</h3><ul>" + redes + "</ul></div></div>" +
      '<div class="envoltura pie-legal">' + (c.bono && c.bono.activo ? '<a href="' + rutaAncla("tienda", "bono") + '">Bono regalo</a>' : "") + '<a href="' + rutaPagina("privacidad") + '">Política de privacidad y tratamiento de datos</a>' +
      (c.tienda && c.tienda.activa ? '<a href="' + rutaPagina("terminos") + '">Términos y condiciones de compra</a>' : "") +
      (c.contador && c.contador.activo ? '<p class="visitas" hidden>Visitas al sitio: <b></b></p>' : "") + "</div></footer>" +
      '<a class="boton flotante" href="' + wa(c) + '" target="_blank" rel="noopener">WhatsApp</a>';
  }

  function cierre(c, texto, firma) {
    return '<section class="cierre aparece">' + PINCELADA + '<div class="envoltura"><h2>' + esc(texto) +
      '<span class="firma">' + esc(firma) + '</span></h2><a class="boton" href="' + wa(c, "una cita de valoración") +
      '" target="_blank" rel="noopener">Agendar por WhatsApp</a></div></section>';
  }

  /* Bono regalo: tarjeta de muestra que se actualiza y formulario que arma el pedido para WhatsApp */
  /* Tarjeta del bono: un mismo marcado, cada diseño cambia con la clase d-<id> */
  function tarjetaBono(d, valor, mini) {
    return '<div class="bono-tarjeta d-' + esc(d) + (mini ? " mini" : "") + '" aria-hidden="true"><div class="bt-fondo"></div>' + PINCELADA +
      '<svg class="bt-aro" viewBox="0 0 200 200" fill="none"><circle cx="100" cy="100" r="96" pathLength="100" stroke-dasharray="72 28" stroke-dashoffset="-6"/><g><circle cx="10" cy="62" r="1.6"/><circle cx="190" cy="138" r="1.6"/></g></svg>' +
      '<svg class="bt-rama r1" viewBox="-20 -100 90 105">' + RAMA + '</svg><svg class="bt-rama r2" viewBox="-20 -100 90 105">' + RAMA + "</svg>" +
      '<div class="bt-puntos"></div><div class="bt-cinta"></div><div class="bt-marco"></div>' +
      '<span class="bt-logo"><img src="' + esc(foto("recursos/fotos/logo.jpg")) + '" alt=""></span><span class="bt-firma">Bono regalo</span>' +
      (mini ? "" : '<b class="bt-valor">' + esc(valor) + '</b><span class="bt-para">Para: <em>alguien especial</em></span>') + "</div>";
  }
  var PASO_ICONOS = [
    '<svg viewBox="0 0 32 32"><rect x="5" y="9" width="22" height="15" rx="2.5"/><path d="M5 14h22M16 9v15M16 9c-2-4-7-4-6-1s6 1 6 1c2-4 7-4 6-1s-6 1-6 1"/></svg>',
    '<svg viewBox="0 0 32 32"><path d="M16 4a12 12 0 0 0-10.4 18L4 28l6.2-1.6A12 12 0 1 0 16 4z"/><path d="M12 11c0 5 4 9 9 9l1.5-2-3-1.5-1.2 1.2c-1.6-.7-3.2-2.3-3.9-3.9l1.2-1.2L14.1 9.6z"/></svg>',
    '<svg viewBox="0 0 32 32"><rect x="9" y="3" width="14" height="26" rx="3"/><path d="M14 25h4M12.5 14.5l2.5 2.5 4.5-5"/></svg>'];
  function bono(c) {
    var b = c.bono; if (!b || !b.activo) return "";
    var dis = (b.disenos || []).filter(function (d) { return d.activo !== false; });
    if (!dis.length) dis = [{ id: "clasico", nombre: "Clásico" }];
    var trat = []; c.lineas.forEach(function (l) { if (l.visible) l.grupos.forEach(function (g) { g.tratamientos.forEach(function (t) { if (t.visible && t.precio && /\$/.test(t.precio)) trat.push(t.nombre + " · " + t.precio); }); }); });
    var montos = (b.montos || []).map(function (m, i) { return '<label class="chip"><input type="radio" name="bono-valor" value="' + esc(m) + '"' + (i === 1 || (b.montos.length < 2 && !i) ? " checked" : "") + "><span>" + esc(m) + "</span></label>"; }).join("") +
      '<label class="chip"><input type="radio" name="bono-valor" value="tratamiento"><span>Un tratamiento</span></label>';
    var inicial = (b.montos || [])[b.montos && b.montos.length > 1 ? 1 : 0] || "";
    return '<section class="seccion bono aparece" id="bono"><div class="envoltura bono-grid">' +
      '<div class="bono-vista"><div class="bono-carrusel" role="group" aria-roledescription="carrusel" aria-label="Diseños del bono regalo" tabindex="0"><div class="bc-pista">' +
        dis.map(function (d, i) { return '<div class="bc-slide" data-i="' + i + '" data-id="' + esc(d.id) + '" data-nombre="' + esc(d.nombre) + '">' + tarjetaBono(d.id, inicial) + "</div>"; }).join("") + "</div></div>" +
        (dis.length > 1 ? '<div class="mandos bc-mandos"><button type="button" class="flecha bc-flecha" data-d="-1" aria-label="Diseño anterior">‹</button>' +
        dis.map(function (d, i) { return '<button type="button" class="punto bc-punto" data-i="' + i + '" aria-label="Diseño ' + esc(d.nombre) + '"></button>'; }).join("") +
        '<button type="button" class="flecha bc-flecha" data-d="1" aria-label="Diseño siguiente">›</button></div>' : "") +
        '<p class="bono-nombre" aria-live="polite">Diseño <b>' + esc(dis[0].nombre) + "</b> · " + '<span class="bc-num">1 / ' + dis.length + "</span></p></div>" +
      '<form class="cita bono-form" id="bono-form"><span class="versalitas">' + esc(b.etiqueta || "Bono regalo") + '</span><h2>' + esc(b.titulo) + ' <span class="firma">' + esc(b.tituloFirma) + "</span></h2><p>" + esc(b.texto) + "</p>" +
      '<ol class="bono-pasos">' + (b.pasos && b.pasos.length ? b.pasos : ["Elige el diseño y el valor", "Pagas por WhatsApp", "Lo recibe en digital"]).map(function (x, n) { return '<li><span class="bp-icono" aria-hidden="true">' + PASO_ICONOS[n % 3] + "</span><span>" + esc(x) + "</span></li>"; }).join("") + "</ol>" +
      '<input type="hidden" id="bono-diseno" value="' + esc(dis[0].id) + '" data-nombre="' + esc(dis[0].nombre) + '"><p class="bono-pista">Desliza o usa las flechas para elegir el diseño de la tarjeta.</p>' +
      '<fieldset><legend>Elige el valor</legend><div class="chips">' + montos + "</div></fieldset>" +
      '<label class="bono-trat" hidden>Tratamiento <select id="bono-trat">' + trat.map(function (t) { return "<option>" + esc(t) + "</option>"; }).join("") + "</select></label>" +
      '<div class="bono-dos"><label>Para (quien lo recibe) <input id="bono-para" autocomplete="off" required></label><label>De (tu nombre) <input id="bono-de" autocomplete="given-name" required></label></div>' +
      '<label>Mensaje para la tarjeta (opcional) <textarea id="bono-msj" maxlength="200"></textarea></label>' +
      '<label class="acepto"><input type="checkbox" id="bono-acepto" required> <span>Autorizo el tratamiento de mis datos para gestionar el bono, según la <a href="' + rutaPagina("privacidad") + '">Política de privacidad</a>.</span></label>' +
      '<button class="boton" type="submit">Comprar por WhatsApp</button>' +
      ((b.mediosPago || []).length ? '<p class="bono-pagos"><span>Medios de pago</span>' + b.mediosPago.map(function (m) { return "<b>" + esc(m) + "</b>"; }).join("") + "</p>" : "") +
      ((b.condiciones || []).length ? '<ul class="bono-cond">' + b.condiciones.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") + "</form></div></section>";
  }
  function activarBono(raizEl, c) {
    var f = raizEl.querySelector("#bono-form"); if (!f) return;
    var tvs = raizEl.querySelectorAll(".bono-vista .bt-valor"), tps = raizEl.querySelectorAll(".bono-vista .bt-para em"), lt = f.querySelector(".bono-trat"), st = f.querySelector("#bono-trat");
    /* Carrusel de diseños: la tarjeta visible es el diseño elegido */
    var pista = raizEl.querySelector(".bc-pista"), slides = raizEl.querySelectorAll(".bc-slide"), puntos = raizEl.querySelectorAll(".bc-punto"), hd = f.querySelector("#bono-diseno"), act = 0;
    function irDiseno(k) {
      var n = slides.length; if (!n) return; act = (k + n) % n;
      pista.style.transform = "translateX(" + (-100 * act) + "%)";
      slides.forEach(function (sl, j) { sl.setAttribute("aria-hidden", j === act ? "false" : "true"); });
      puntos.forEach(function (b, j) { if (j === act) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
      hd.value = slides[act].dataset.id; hd.dataset.nombre = slides[act].dataset.nombre;
      raizEl.querySelector(".bono-nombre b").textContent = slides[act].dataset.nombre; raizEl.querySelector(".bc-num").textContent = (act + 1) + " / " + n;
    }
    raizEl.querySelectorAll(".bc-flecha").forEach(function (b) { b.onclick = function () { irDiseno(act + Number(b.dataset.d)); }; });
    puntos.forEach(function (b) { b.onclick = function () { irDiseno(Number(b.dataset.i)); }; });
    var car = raizEl.querySelector(".bono-carrusel"), x0 = null;
    if (car) {
      car.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") irDiseno(act + 1); if (e.key === "ArrowLeft") irDiseno(act - 1); });
      car.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      car.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) irDiseno(act + (dx < 0 ? 1 : -1)); });
    }
    irDiseno(0);
    function valor() { var r = f.querySelector('input[name="bono-valor"]:checked'); return !r ? "" : r.value === "tratamiento" ? st.value : r.value; }
    function pintar() {
      var r = f.querySelector('input[name="bono-valor"]:checked'); lt.hidden = !r || r.value !== "tratamiento";
      var v = valor(), para = f.querySelector("#bono-para").value.trim() || "alguien especial";
      tvs.forEach(function (tv) { tv.textContent = v.indexOf(" · ") > 0 ? v.split(" · ")[0] : v; tv.classList.toggle("largo", v.indexOf(" · ") > 0); });
      tps.forEach(function (tp) { tp.textContent = para; });
    }
    f.addEventListener("change", pintar); f.addEventListener("input", pintar); pintar();
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var g = function (id) { return f.querySelector("#" + id).value.trim(); };
      var txt = "Hola💕! Quiero comprar un bono regalo de " + valor() + ", diseño " + hd.dataset.nombre + ". Para: " + g("bono-para") + ". De: " + g("bono-de") + "." + (g("bono-msj") ? " Mensaje para la tarjeta: «" + g("bono-msj") + "»." : "") + " ¿Cómo hago el pago?";
      window.open("https://api.whatsapp.com/send?phone=" + encodeURIComponent(c.contacto.whatsapp) + "&text=" + encodeURIComponent(txt), "_blank", "noopener");
    });
  }

  function inicio(c) {
    var i = c.inicio;
    var arcos = c.lineas.filter(function (l) { return l.visible || l.circulo; }).map(function (l) {
      var destino = l.visible ? rutaPagina(l.id) : rutaAncla(l.circulo.pagina, l.circulo.ancla);
      if (l.imagen) return '<a class="arco con-foto" href="' + destino + '"><span class="medallon-linea">' + ARO_ABIERTO + '<img src="' + esc(foto(l.imagen)) + '" alt="' + esc(l.imagenAlt || "") + '" loading="lazy">' + HOJITA + "</span><h3>" + esc(l.nombre) + "</h3><p>" + esc(l.resumen) + "</p><span class=\"ver\">Ver más</span></a>";
      return '<a class="arco" href="' + destino + '"><span class="medallon-linea">' + ARO_ABIERTO + HOJITA + "<h3>" + esc(l.nombre) + "</h3></span><p>" + esc(l.resumen) + "</p><span class=\"ver\">Ver más</span></a>";
    }).join("");
    var arcosSec = '<section class="seccion centrado aparece"><div class="envoltura"><span class="versalitas">Lo que hacemos</span><div class="arcos">' + arcos + "</div></div></section>";
    return '<section class="portada">' + PINCELADA + '<div class="envoltura"><div>' +
      '<span class="versalitas">Cuidado facial y corporal</span><h1>' + esc(i.titulo) + '<span class="firma">' + esc(i.tituloFirma) + "</span></h1>" +
      '<p class="entrada">' + esc(i.entrada) + '</p><div class="acciones"><a class="boton" href="' + wa(c, "una cita de valoración") +
      '" target="_blank" rel="noopener">Agenda tu valoración</a><a class="boton linea" href="' + rutaPagina(c.lineas[0].id) + '">Ver tratamientos</a></div></div>' +
      '<figure class="medallon">' + AROS + '<img src="' + esc(foto(i.foto)) + '" alt="' + esc(i.fotoAlt) + '"></figure></div></section>' +
      piezas(c) +
      piezasCorporales(c) +
      arcosSec +
      '<section class="valoracion aparece">' + PINCELADA + '<div class="envoltura"><h2>' + esc(i.valoracionTitulo) + '<span class="firma">' + esc(i.valoracionPregunta) +
      "</span></h2><p>" + esc(i.valoracionTexto) + "</p></div></section>" +
      '<section class="seccion historia aparece"><div class="envoltura"><figure class="ventana"><img src="' + esc(foto(i.fotoLocal)) + '" alt="' + esc(i.fotoLocalAlt) + '" loading="lazy"></figure>' +
      "<div><blockquote>«" + esc(i.historia) + '»</blockquote><span class="autora">' + esc(i.historiaFirma) + "</span></div></div></section>" +
      testimonios(c) +
      cierre(c, "Regálate", "un espacio para ti");
  }

  /* Información ampliada de un tratamiento: se despliega al tocar «Ver detalle» */
  function detalleDe(t) {
    var grupos = (t.detalle || []).filter(function (d) { return d.items && d.items.length; });
    if (!t.explicacion && !grupos.length) return "";
    return '<details class="detalle"><summary>Ver detalle</summary>' + (t.explicacion ? "<p>" + esc(t.explicacion) + "</p>" : "") + grupos.map(function (d) {
      return '<h4>' + esc(d.titulo) + "</h4><ul>" + d.items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    }).join("") + "</details>";
  }

  function linea(c, l) {
    if (!l.visible) {
      return '<section class="titular"><div class="envoltura"><h1>Esta página no está disponible</h1><div class="acciones"><a class="boton" href="' + rutaPagina("index") + '">Volver al inicio</a></div></div></section>';
    }
    var boton = l.grupos.length && !l.bloques ? "" : '<div class="acciones"><a class="boton" href="' + wa(c, l.nombreLargo) + '" target="_blank" rel="noopener">Preguntar por WhatsApp</a></div>';
    var cartas = l.grupos.map(function (g) {
      var filas = g.tratamientos.filter(function (t) { return t.visible; }).map(function (t) {
        return '<li id="' + slug(t.nombre) + '"><div class="renglon"><h3>' + esc(t.nombre) + "</h3><i></i>" + (t.precio ? "<b>" + esc(t.precio) + "</b>" : "") +
          '<a href="' + wa(c, (g.prefijoMensaje || l.prefijoMensaje || "") + t.nombre) + '" target="_blank" rel="noopener" aria-label="Preguntar por WhatsApp sobre ' + esc(t.nombre) + '">Preguntar</a></div>' +
          (t.descripcion ? "<p>" + esc(t.descripcion) + "</p>" : "") + detalleDe(t) + "</li>";
      }).join("");
      return filas ? '<section class="carta aparece">' + (l.id === "faciales" ? ROSTRO : l.id === "corporales" ? CUERPO : HOJITA) + "<h2>" + esc(g.nombre) + "</h2><ul>" + filas + "</ul>" + (g.nota ? '<p class="carta-nota">' + esc(g.nota) + "</p>" : "") + "</section>" : "";
    }).join("");
    var bloques = l.bloques ? '<div class="info-bloques aparece">' + l.bloques.map(function (b) {
      return '<section class="info-bloque"><h2>' + esc(b.titulo) + "</h2>" + (b.texto ? "<p>" + esc(b.texto) + "</p>" : "") +
        (b.lista && b.lista.length ? "<ul>" + b.lista.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") + "</section>";
    }).join("") + "</div>" : "";
    return '<section class="titular">' + PINCELADA + '<div class="envoltura"><span class="versalitas">' + esc(l.nombreLargo) + "</span><h1>" + esc(l.titulo) +
      '<span class="firma">' + esc(l.tituloFirma) + '</span></h1><p class="entrada">' + esc(l.entrada) + "</p>" + boton + "</div></section>" +
      '<div class="envoltura">' + bloques + cartas + "</div>" + cierre(c, "Cada cuerpo es distinto:", "empecemos por una valoración");
  }

  function contacto(c) {
    var k = c.contacto;
    var opciones = ["una cita de valoración"].concat(c.lineas.filter(function (l) { return l.visible; }).map(function (l) { return l.nombreLargo; }))
      .map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("");
    return '<section class="titular">' + PINCELADA + '<div class="envoltura"><span class="versalitas">Contacto</span><h1>Separa<span class="firma">tu cita</span></h1></div></section>' +
      '<section class="seccion" style="padding-top:1rem"><div class="envoltura contacto"><div><dl class="datos">' +
      '<div><dt>WhatsApp y celular</dt><dd><a href="' + wa(c) + '" target="_blank" rel="noopener">' + esc(k.telefonoVisible) + "</a></dd></div>" +
      "<div><dt>Horario</dt><dd>" + esc(k.horario) + "</dd></div>" +
      bloquePagos(k) +
      "<div><dt>Dirección</dt><dd>" + esc(k.direccion) + "</dd></div>" +
      '<div><dt>Correo</dt><dd><a href="mailto:' + esc(k.correo) + '">' + esc(k.correo) + "</a></dd></div></dl>" +
      mapaIncrustado(k, "mapa") + '</div>' +
      '<form class="cita" id="formulario"><h2>Escríbenos</h2><label>Tu nombre <input id="nombre" autocomplete="given-name" required></label>' +
      '<label>¿Qué te interesa? <select id="tema">' + opciones + "</select></label>" +
      '<label>Mensaje (opcional) <textarea id="mensaje"></textarea></label><button class="boton" type="submit">Continuar en WhatsApp</button>' +
      '<label class="acepto"><input type="checkbox" id="acepto" required> <span>Autorizo el tratamiento de mis datos para responder mi solicitud, según la <a href="' + rutaPagina("privacidad") + '">Política de privacidad</a>.</span></label>' +
      '<p class="nota">Este formulario no guarda tus datos: solo prepara el mensaje para que lo envíes tú desde WhatsApp. Responsable: Jency Gómez SPA, ' + esc(c.contacto.correo) + '.</p></form></div></section>';
  }

  /* Contador de visitas (servicio gratuito Abacus): suma una vez por sesión del navegador, sin cookies ni datos personales */
  var visitasCache = null;
  function contarVisita(raizEl, c) {
    var k = c.contador, el = raizEl.querySelector(".visitas");
    if (!el || !k || !k.activo || !k.espacio || !window.fetch) return;
    function poner(v) { if (typeof v !== "number") return; visitasCache = v; el.querySelector("b").textContent = v.toLocaleString("es-CO"); el.hidden = false; }
    if (visitasCache !== null) { poner(visitasCache); return; }
    var ya = false; try { ya = sessionStorage.getItem("jg-visita") === "1"; } catch (e) {}
    var base = "https://abacus.jasoncameron.dev/" + (ya ? "get/" : "hit/") + encodeURIComponent(k.espacio) + "/" + encodeURIComponent(k.clave || "visitas");
    fetch(base).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d) return; if (!ya) { try { sessionStorage.setItem("jg-visita", "1"); } catch (e) {} } poner(d.value);
    }).catch(function () {});
  }

  function activar(raizEl, c) {
    contarVisita(raizEl, c);
    var b = raizEl.querySelector(".boton-menu"), m = raizEl.querySelector(".menu");
    if (b) b.addEventListener("click", function () { b.setAttribute("aria-expanded", m.classList.toggle("abierto")); });
    raizEl.querySelectorAll(".filtro").forEach(function (bt) {
      bt.addEventListener("click", function () {
        var k = bt.dataset.cat;
        raizEl.querySelectorAll(".filtro").forEach(function (x) { x.setAttribute("aria-pressed", x === bt ? "true" : "false"); });
        raizEl.querySelectorAll(".producto").forEach(function (p) { p.hidden = !!k && p.dataset.cat !== k; });
      });
    });
    raizEl.querySelectorAll(".mostrar-mapa").forEach(function (bt) {
      bt.addEventListener("click", function () {
        var t = bt.closest(".mapa-tarjeta"), fr = document.createElement("iframe");
        fr.title = "Ubicación de Jency Gómez SPA en Google Maps"; fr.allowFullscreen = true;
        fr.referrerPolicy = "no-referrer-when-downgrade"; fr.src = bt.dataset.src; fr.className = "mapa-vivo";
        t.appendChild(fr); bt.remove();
      });
    });
    var f = raizEl.querySelector("#formulario");
    if (f) f.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (id) { return f.querySelector("#" + id).value.trim(); };
      var txt = "Hola💕! Soy " + v("nombre") + ". Quiero más información sobre " + v("tema") + "." + (v("mensaje") ? " " + v("mensaje") : "");
      window.open("https://api.whatsapp.com/send?phone=" + encodeURIComponent(c.contacto.whatsapp) + "&text=" + encodeURIComponent(txt), "_blank", "noopener");
    });
    activarPiezas(raizEl, c);
    activarBono(raizEl, c);
    var ap = raizEl.querySelectorAll(".aparece");
    if (!("IntersectionObserver" in window)) { ap.forEach(function (e) { e.classList.add("visible"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    ap.forEach(function (e) { io.observe(e); });
  }

  /* Política de tratamiento de datos personales (Ley 1581 de 2012 y Decreto 1377 de 2013) */
  function privacidad(c) {
    var k = c.contacto, v = c.privacidad || {};
    var nombre = v.responsableNombre ? esc(v.responsableNombre) + " (Jency Gómez SPA)" : "Jency Gómez SPA";
    var correo = esc(v.correoSolicitudes || k.correo);
    var sec = function (t, h) { return '<section class="pol-sec"><h2>' + t + "</h2>" + h + "</section>"; };
    var lista = function (xs) { return "<ul>" + xs.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>"; };
    var cuerpo =
      sec("1. Responsable del tratamiento", lista([
        "<b>Responsable:</b> " + nombre + (v.responsableDocumento ? " · " + esc(v.responsableDocumento) : ""),
        "<b>Domicilio y dirección:</b> " + esc(k.direccion) + ", Risaralda, Colombia",
        "<b>Correo electrónico:</b> <a href=\"mailto:" + correo + "\">" + correo + "</a>",
        "<b>Teléfono y WhatsApp:</b> " + esc(k.telefonoVisible)])) +
      sec("2. Qué datos recogemos", "<p>Recogemos los datos que tú nos das al escribirnos, agendar una cita o tomar un servicio:</p>" + lista([
        "Datos de identificación y contacto: nombre, número de celular o WhatsApp y correo electrónico.",
        "Información sobre el servicio que te interesa, tus citas y los pagos que realizas.",
        "Si compras en la tienda: los productos que pides y, para la entrega, tu dirección.",
        "En la valoración y durante los tratamientos, información sobre tu salud y el estado de tu piel o tu cuerpo, y, si lo autorizas, fotografías del proceso."]) +
        "<p><b>Datos sensibles.</b> La información de salud y las fotografías son datos sensibles. No estás obligada u obligado a autorizar su tratamiento ni a responder preguntas sobre ellos: hacerlo es voluntario. Solo los usamos con tu autorización explícita y previa, y para la finalidad que te informemos en ese momento.</p>") +
      sec("3. Para qué usamos tus datos", lista([
        "Responder tus consultas y agendar, confirmar o reprogramar tus citas.",
        "Valorar qué tratamiento es adecuado para ti, prestarlo con seguridad y llevar el registro de tus sesiones.",
        "Gestionar pagos, facturas y garantías, y entregar los productos que compras.",
        "Enviarte información, promociones o recordatorios, solo si nos autorizas. Puedes pedir que dejemos de hacerlo en cualquier momento.",
        "Cumplir obligaciones legales y atender requerimientos de autoridades."]) +
        "<p>No vendemos ni compartimos tus datos con terceros para fines comerciales.</p>") +
      sec("4. Este sitio web", lista([
        "Los formularios de contacto y de bono regalo <b>no guardan tus datos</b>: solo preparan un mensaje que tú decides enviar desde WhatsApp. A partir de ese momento, el mensaje también queda sujeto a las condiciones de WhatsApp (Meta).",
        "En la página se muestra un mapa de Google Maps; al cargarlo, Google recibe datos técnicos de tu conexión.",
        "Los pagos en línea se procesan en la plataforma de pago indicada en la página. Nunca te pediremos los datos de tu tarjeta por WhatsApp.",
        "El sitio está alojado en " + esc(v.plataformaAlojamiento || "un servicio de alojamiento web") + ", que puede registrar datos técnicos de la visita, como la dirección IP, para su funcionamiento y seguridad.",
        (c.contador && c.contador.activo ? "Para mostrar el número de visitas al pie de la página usamos el contador gratuito Abacus (abacus.jasoncameron.dev): cada visita le suma uno a un total. No guarda tu nombre ni datos de contacto, aunque, como cualquier sitio, recibe datos técnicos de la conexión. Tu navegador recuerda durante la sesión que ya fuiste contado, para no sumarte dos veces." : ""),
        "No usamos cookies propias de publicidad ni de seguimiento."].filter(Boolean))) +
      sec("5. Tus derechos", "<p>Como titular de los datos tienes derecho a:</p>" + lista([
        "Conocer, actualizar y rectificar tus datos personales.",
        "Solicitar prueba de la autorización que nos diste.",
        "Ser informado, previa solicitud, sobre el uso que les damos a tus datos.",
        "Presentar quejas ante la Superintendencia de Industria y Comercio (SIC) por infracciones a la ley.",
        "Revocar la autorización y solicitar la supresión de tus datos, cuando proceda.",
        "Acceder gratuitamente a tus datos personales."])) +
      sec("6. Cómo ejercer tus derechos", "<p>Escríbenos a <a href=\"mailto:" + correo + "\">" + correo + "</a> o al WhatsApp " + esc(k.telefonoVisible) + ", indicando tu nombre, tu número de identificación, lo que solicitas y un medio para responderte. Atiende estas solicitudes " + nombre + ".</p>" + lista([
        "<b>Consultas:</b> las respondemos en un máximo de diez (10) días hábiles desde que las recibimos. Si no es posible, te informaremos el motivo y la nueva fecha, que no superará cinco (5) días hábiles adicionales.",
        "<b>Reclamos</b> (corrección, actualización, supresión o incumplimiento): los atendemos en un máximo de quince (15) días hábiles desde el día siguiente a su recibo. Si no es posible, te informaremos el motivo y la nueva fecha, que no superará ocho (8) días hábiles adicionales. Si al reclamo le falta información, te la pediremos dentro de los cinco (5) días siguientes; si no la recibimos en dos (2) meses, entenderemos que desististe."])) +
      sec("7. Seguridad y conservación", "<p>Protegemos tus datos con medidas razonables para evitar su pérdida, uso o acceso no autorizado. Los conservamos mientras sean necesarios para las finalidades descritas y durante el tiempo que exija la ley.</p>") +
      sec("8. Vigencia y cambios", "<p>Esta política rige desde el " + (v.vigenciaDesde ? esc(v.vigenciaDesde) : "momento de su publicación") + ". Las bases de datos estarán vigentes mientras existan las finalidades descritas. Si hacemos cambios importantes, te los informaremos antes de aplicarlos a través de este sitio o de nuestros canales de contacto.</p>" +
        "<p>Marco legal: Ley 1581 de 2012 y Decreto 1377 de 2013 (compilado en el Decreto 1074 de 2015).</p>");
    return '<section class="titular">' + PINCELADA + '<div class="envoltura"><span class="versalitas">Política de privacidad</span><h1>Tratamiento de<span class="firma">datos personales</span></h1></div></section>' +
      '<section class="seccion" style="padding-top:1rem"><div class="envoltura politica">' + cuerpo + "</div></section>";
  }

  /* Tienda: vitrina con pedido por WhatsApp */
  var ICONO_PRODUCTO = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="16" y="6" width="16" height="8" rx="2"/><path d="M14 14h20v26a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z"/><path d="M14 24h20"/></svg>';
  function tienda(c) {
    var t = c.tienda || {}, ps = (t.productos || []).filter(function (p) { return p.visible !== false && p.nombre; });
    var cats = (t.categorias || []).filter(function (k) { return ps.some(function (p) { return p.categoria === k; }); });
    var filtros = cats.length > 1 ? '<div class="filtros" role="group" aria-label="Filtrar productos"><button type="button" class="filtro" data-cat="" aria-pressed="true">Todos</button>' +
      cats.map(function (k) { return '<button type="button" class="filtro" data-cat="' + esc(k) + '" aria-pressed="false">' + esc(k) + "</button>"; }).join("") + "</div>" : "";
    var tarjetas = ps.map(function (p) {
      var agotado = !!p.agotado;
      return '<article class="producto" data-cat="' + esc(p.categoria || "") + '"><div class="producto-foto">' + (p.imagen ? '<img src="' + esc(foto(p.imagen)) + '" alt="' + esc(p.nombre) + '" loading="lazy">' : ICONO_PRODUCTO) +
        (agotado ? '<span class="sello">Agotado</span>' : "") + '</div><div class="producto-cuerpo">' + (p.categoria ? '<span class="versalitas">' + esc(p.categoria) + "</span>" : "") +
        "<h3>" + esc(p.nombre) + "</h3>" + (p.descripcion ? "<p>" + esc(p.descripcion) + "</p>" : "") + (p.presentacion ? '<p class="presentacion">' + esc(p.presentacion) + "</p>" : "") +
        '<div class="producto-pie"><b>' + esc(p.precio || "") + "</b>" + (agotado ? '<span class="boton linea inactivo" aria-disabled="true">Agotado</span>' :
        '<a class="boton" href="' + wa(c, "el producto " + p.nombre + (p.precio ? " (" + p.precio + ")" : "") + ". ¿Está disponible?") + '" target="_blank" rel="noopener">Pedir por WhatsApp</a>') + "</div></div></article>";
    }).join("");
    var cuerpo = ps.length ? filtros + '<div class="productos">' + tarjetas + "</div>" :
      '<div class="pronto">' + HOJITA + "<h2>Próximamente<span class=\"firma\">nuevos productos</span></h2><p>Estamos preparando la tienda. Mientras tanto, pregúntanos por WhatsApp qué productos tenemos disponibles.</p>" +
      '<a class="boton" href="' + wa(c, "los productos de la tienda") + '" target="_blank" rel="noopener">Preguntar por WhatsApp</a></div>';
    return '<section class="titular">' + PINCELADA + '<div class="envoltura"><span class="versalitas">' + esc(t.nombre || "Tienda") + "</span><h1>" + esc(t.titulo || "") + '<span class="firma">' + esc(t.tituloFirma || "") +
      '</span></h1><p class="entrada">' + esc(t.entrada || "") + "</p></div></section>" +
      (ps.length ? "" : bono(c)) + '<section class="seccion" style="padding-top:1rem"><div class="envoltura">' + cuerpo +
      '<p class="nota-tienda">Los pedidos se confirman por WhatsApp. Consulta los <a href="' + rutaPagina("terminos") + '">términos y condiciones de compra</a>.</p></div></section>' + (ps.length ? bono(c) : "");
  }
  function terminos(c) {
    var t = c.tienda || {}, k = c.contacto, v = c.privacidad || {};
    var nombre = v.responsableNombre ? esc(v.responsableNombre) + " (Jency Gómez SPA)" : "Jency Gómez SPA";
    var sec = function (n, h) { return '<section class="pol-sec"><h2>' + n + "</h2>" + h + "</section>"; };
    var cuerpo =
      sec("1. Quién vende", "<p>" + nombre + (v.responsableDocumento ? ", " + esc(v.responsableDocumento) : "") + ". " + esc(k.direccion) + ", Risaralda, Colombia. WhatsApp " + esc(k.telefonoVisible) + ", correo " + esc(k.correo) + ".</p>") +
      sec("2. Cómo comprar", "<p>Eliges el producto en la tienda y lo pides por WhatsApp. Te confirmamos disponibilidad, precio total, forma de entrega y pago. El pedido queda en firme cuando confirmamos el pago.</p>") +
      sec("3. Precios", "<p>" + esc(t.precios || "") + " El precio que te confirmemos por WhatsApp es el que se aplica a tu compra.</p>") +
      sec("4. Pagos", "<p>" + esc(t.pagos || "") + " Nunca te pediremos los datos de tu tarjeta por WhatsApp.</p>") +
      sec("5. Envíos y entregas", "<p>" + esc(t.envios || "") + "</p>") +
      sec("6. Cambios, garantía y derecho de retracto", "<p>" + esc(t.cambios || "") + "</p><p>Tus derechos como consumidor, incluidos la garantía legal y el derecho de retracto en compras a distancia, se rigen por la Ley 1480 de 2011 (Estatuto del Consumidor), con las excepciones que esa ley establece.</p>") +
      sec("7. Productos", "<p>Los productos cosméticos que vendemos cuentan con notificación sanitaria del INVIMA. Las descripciones son informativas y no reemplazan la valoración profesional; si tienes una condición de salud o alergias, consúltanos antes de usarlos.</p>") +
      sec("8. Datos personales", '<p>Los datos que nos des para tu pedido y su entrega se tratan según nuestra <a href="' + rutaPagina("privacidad") + '">Política de privacidad</a>.</p>') +
      sec("9. Vigencia", "<p>Estos términos rigen desde el " + (t.vigenciaDesde ? esc(t.vigenciaDesde) : "momento de su publicación") + " y aplican a las compras realizadas mientras estén publicados.</p>");
    return '<section class="titular">' + PINCELADA + '<div class="envoltura"><span class="versalitas">Tienda</span><h1>Términos y condiciones<span class="firma">de compra</span></h1></div></section>' +
      '<section class="seccion" style="padding-top:1rem"><div class="envoltura politica">' + cuerpo + "</div></section>";
  }

  function dibujar(el, c, id) {
    var l = c.lineas.filter(function (x) { return x.id === id; })[0];
    var cuerpo = id === "contacto" ? contacto(c) : id === "privacidad" ? privacidad(c) : id === "tienda" ? tienda(c) : id === "terminos" ? terminos(c) : l ? linea(c, l) : inicio(c);
    el.innerHTML = cabecera(c, id) + '<main id="contenido">' + cuerpo + "</main>" + pie(c, id);
    activar(el, c);
  }

  /* Lleva al tratamiento pedido en la página: abre su detalle y lo resalta */
  function irAncla(raizEl, ancla) {
    var li = ancla && raizEl.querySelector("#" + ancla.replace(/[^a-z0-9-]/g, ""));
    if (!li) return;
    if (li.tagName === "SECTION") { li.classList.add("visible"); [60, 700].forEach(function (t) { setTimeout(function () { li.scrollIntoView({ block: "start" }); }, t); }); return; }
    var d = li.querySelector("details"); if (d) d.open = true;
    li.classList.add("resaltado");
    setTimeout(function () { li.scrollIntoView({ block: "start" }); }, 60);
    setTimeout(function () { li.classList.remove("resaltado"); }, 2600);
  }

  window.Sitio = { dibujar: dibujar, irAncla: irAncla };

  if (window.SITIO_MANUAL) return;
  var el = document.getElementById("sitio"), id = document.body.dataset.pagina;
  var borrador = null;
  if (/[?&]borrador=1/.test(location.search)) {
    try { borrador = JSON.parse(localStorage.getItem("jg-borrador")); } catch (e) {}
  }
  if (borrador) { raiz = ""; dibujar(el, borrador, id); return; }
  fetch("datos/contenido.json?v=" + Date.now()).then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .catch(function () { return window.CONTENIDO_RESPALDO; })
    .then(function (c) { dibujar(el, c, id); if (/^#[a-z]/.test(location.hash)) irAncla(el, location.hash.slice(1)); });
})();
