"use strict";

/* ---------- Datos que usan varias páginas ---------- */

const SIMBOLO_PLATO = {
  Cabrito: "f-cabrito", Pepitoria: "f-pepitoria", "Mute santandereano": "f-mute",
  "Hormigas culonas": "f-hormiga", "Carne oreada": "f-carne", "Bocadillo veleño": "f-bocadillo"
};

const SELLO_CATEGORIA = { aventura: "a-parapente", patrimonio: "a-camino", naturaleza: "a-senderismo" };

// "etiqueta" es el valor que guarda el formulario de contacto; "base" el precio por noche de referencia
const ALOJAMIENTOS = {
  hostal: { etiqueta: "Hostal", img: "hostal", ico: "bi-backpack2", titulo: "Hostal económico", base: 45000, texto: "Habitaciones sencillas y ambiente de viajeros, ideal para presupuestos ajustados.", incluye: ["Cama o habitación privada", "Cocina compartida", "Wi-Fi"] },
  hotel: { etiqueta: "Hotel", img: "hotel", ico: "bi-building", titulo: "Hotel confortable", base: 130000, texto: "Habitación privada con baño, desayuno y atención todo el día.", incluye: ["Baño privado", "Desayuno", "Aire o ventilador"] },
  boutique: { etiqueta: "Casa boutique", img: "barichara", ico: "bi-house-heart", titulo: "Casa boutique", base: 230000, texto: "Casas coloniales restauradas con patio, detalles locales y mucho encanto.", incluye: ["Patio interior", "Desayuno típico", "Decoración local"] },
  glamping: { etiqueta: "Glamping", img: "glamping", ico: "bi-moon-stars", titulo: "Glamping", base: 260000, texto: "Noche en carpa con cama, vista al paisaje y fogata.", incluye: ["Carpa con cama", "Vista panorámica", "Desayuno"] },
  finca: { etiqueta: "Finca cafetera", img: "finca", ico: "bi-cup-hot", titulo: "Finca cafetera", base: 190000, texto: "Alojamiento rural entre cafetales, con tour del café y comida casera.", incluye: ["Tour del café", "Comidas caseras", "Zonas verdes"] },
  cabana: { etiqueta: "Cabaña", img: "cabana", ico: "bi-tree", titulo: "Cabaña rural", base: 150000, texto: "Cabaña cerca de la naturaleza, perfecta para desconectarse en familia.", incluye: ["Cabaña privada", "Zona de fogata", "Parqueadero"] }
};

const ALOJAMIENTO_POR_CATEGORIA = { aventura: ["hostal", "hotel", "cabana"], patrimonio: ["hostal", "boutique", "hotel"], naturaleza: ["cabana", "glamping", "finca"] };

const plural = (n, uno, varios) => `${n} ${Number(n) === 1 ? uno : varios}`;

// Enlace al mapa con la ruta desde Bucaramanga
const rutaGoogle = d => `https://www.google.com/maps/dir/?api=1&origin=Bucaramanga,Santander&destination=${d.lat},${d.lon}`;

const enlaceWhatsApp = (numero, mensaje) => `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;


/* ---------- Efectos de todas las páginas ---------- */

class Efectos {
  static init() {
    Efectos.menu();
    Efectos.barraProgreso();
    Efectos.botonSubir();
    SelectUI.montar();
    FechaUI.montar();
    Efectos.observar(document);
    $("[data-anio]").text(new Date().getFullYear());
  }

  // Marca la página actual en el menú y cierra el menú móvil al elegir un enlace
  static menu() {
    const pagina = $("body").data("page") === "destino" ? "destinos" : $("body").data("page");
    $(`.navbar-bs .nav-link[data-nav="${pagina}"]`).addClass("active").attr("aria-current", "page");
    $(".navbar-collapse .nav-link").on("click", () => $(".navbar-collapse").collapse("hide"));
  }

  // Línea dorada arriba que avanza mientras se hace scroll
  static barraProgreso() {
    $(window).on("scroll", () => {
      const h = document.documentElement;
      document.body.style.setProperty("--progreso", (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + "%");
    });
  }

  static botonSubir() {
    const $b = $(".btn-top");
    $(window).on("scroll", () => $b.toggleClass("show", window.scrollY > 600));
    $b.on("click", () => $("html, body").animate({ scrollTop: 0 }, 700));
  }

  // Los elementos .reveal aparecen al entrar en pantalla; los [data-count] cuentan hasta su número
  static observar(raiz) {
    const io = Efectos._io || (Efectos._io = new IntersectionObserver(entradas => {
      entradas.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add("visible");
        if (e.target.dataset.count) Efectos.contar(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: .15, rootMargin: "0px 0px -40px 0px" }));
    $(raiz).find(".reveal, [data-count]").each((_, el) => io.observe(el));
  }

  static contar(el) {
    const meta = Number(el.dataset.count), duracion = 1800, inicio = performance.now();
    const paso = t => {
      const avance = Math.min((t - inicio) / duracion, 1);
      el.textContent = Math.round(meta * (1 - Math.pow(1 - avance, 3))).toLocaleString("es-CO") + (el.dataset.suffix || "");
      if (avance < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
}

// Tabs que muestran u ocultan elementos según un atributo data-* (actividades y álbum)
function filtrarConTabs($tabs, $contenedor, atributo, valorTodos, retraso) {
  $tabs.on("click", ".act-tab", function () {
    const valor = $(this).data(atributo);
    $tabs.find(".act-tab").removeClass("activo").attr("aria-pressed", "false");
    $(this).addClass("activo").attr("aria-pressed", "true");
    $contenedor.children().each(function (i) {
      const $el = $(this).stop(true, true).hide();
      if (valor === valorTodos || $el.data(atributo) === valor) $el.delay(i * retraso).fadeIn(380);
    });
  });
}


/* ---------- Fichas: todos los botones "ver ficha" llevan a destino.html ---------- */

const Fichas = {
  enlazar() {
    $(document).on("click", "[data-ficha]", e => {
      e.preventDefault();
      location.href = "destino.html?id=" + encodeURIComponent($(e.currentTarget).data("ficha"));
    });
  },

  normalizar(t) { return (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); },

  // ¿El texto ("Girón y la ruta del Chicamocha") habla de este destino?
  menciona(texto, d) {
    const t = Fichas.normalizar(texto);
    const claves = [d.nombreCorto, d.nombre].map(n => Fichas.normalizar(n.replace(/\(.*\)/, "").trim()))
      .concat(d.nombreCorto.split(/[ (]/).filter(w => w.length > 5).map(Fichas.normalizar));
    return claves.some(c => c && t.includes(c));
  }
};


/* ---------- Buscador de la portada: manda los filtros a la página de destinos ---------- */

class BuscadorHero {
  constructor($form) {
    $form.on("submit", e => {
      e.preventDefault();
      const params = new URLSearchParams();
      $form.serializeArray().forEach(({ name, value }) => value && params.set(name, value));
      location.href = "destinos.html" + (params.toString() ? "?" + params : "");
    });
  }
}


/* ---------- Clima de la portada (selector + pronóstico) ---------- */

class ClimaWidget {
  constructor(catalogo) {
    this.catalogo = catalogo;
    this.$sel = $("#climaDestino");
    this.$sel.html(catalogo.destinos.map(d => `<option value="${d.id}">${d.nombreCorto}</option>`).join(""));
    this.$sel.on("change", () => this.mostrar());
    this.mostrar();
  }

  async mostrar() {
    const d = this.catalogo.porId(this.$sel.val());
    const $panel = $("#climaContenido").css("opacity", .35);
    try {
      const c = await ClimaService.obtener(d);
      $("#climaTemp").text(c.actual.temp + "°");
      $("#climaIcono").attr("class", `bi ${c.actual.icono} clima-icon`);
      $("#climaTexto").text(c.actual.texto);
      $("#climaDetalle").text(`Sensación ${c.actual.sensacion}° · Humedad ${c.actual.humedad}% · Viento ${c.actual.viento} km/h`);
      $("#climaPron").html(ClimaService.pronosticoHTML(c));
      $("#climaConsejo").text(`Rango típico en ${d.nombreCorto}: ${d.temp}. Lleva: ${d.llevar.slice(0, 3).join(", ").toLowerCase()}.`);
      $("#climaEstado").html('<i class="bi bi-broadcast"></i> Datos en vivo · Open-Meteo');
    } catch (e) {
      $("#climaEstado").html('<i class="bi bi-wifi-off"></i> Sin conexión con la API de clima');
    }
    $panel.css("opacity", 1);
  }
}


/* ==========================================================
   Desplegables con diseño propio (select y calendario).
   El campo original queda oculto pero sigue guardando el valor,
   así que las validaciones del formulario no cambian.
   ========================================================== */

class Desplegable {
  static cerrarTodos(excepto) {
    $(".ss.open").not(excepto ? excepto.$w : null).removeClass("open").find(".ss-btn").attr("aria-expanded", "false");
  }

  constructor($campo, claseExtra, claseBoton, aria) {
    this.$campo = $campo.addClass("ss-nativo").attr("tabindex", "-1");
    this.$w = $campo.wrap(`<div class="ss ${claseExtra}"></div>`).parent();
    this.$b = $(`<button type="button" class="ss-btn ${claseBoton}" aria-haspopup="${aria}" aria-expanded="false"><span class="ss-txt"></span></button>`);
    this.$w.append(this.$b);
    const id = $campo.attr("id");
    if (id) $(`label[for="${id}"]`).on("click", e => { e.preventDefault(); this.$b.trigger("focus"); });
    this.$b.on("click", () => this.abierto() ? this.cerrar() : this.abrir());
  }

  abierto() { return this.$w.hasClass("open"); }

  // Se abre hacia abajo; si no cabe, hacia arriba (sin pasar por debajo del menú) o, si tampoco cabe, sube el campo para dejarle espacio
  mostrar(altoNecesario) {
    Desplegable.cerrarTodos(this);
    const r = this.$w[0].getBoundingClientRect();
    const cabeAbajo = innerHeight - r.bottom >= altoNecesario, cabeArriba = r.top - 100 >= altoNecesario;
    this.$w.toggleClass("arriba", !cabeAbajo && cabeArriba).addClass("open");
    this.$b.attr("aria-expanded", "true");
    if (!cabeAbajo && !cabeArriba) this.$w[0].scrollIntoView({ block: "start", behavior: "smooth" });
  }

  cerrar() { this.$w.removeClass("open"); this.$b.attr("aria-expanded", "false"); }

  // Dispara los mismos eventos que una selección normal del navegador
  avisarCambio() {
    ["input", "change"].forEach(tipo => this.$campo[0].dispatchEvent(new Event(tipo, { bubbles: true })));
  }

  alResetear(fn) { this.$campo.closest("form").on("reset", () => setTimeout(fn, 0)); }
}

// Clic fuera de un desplegable lo cierra (si el elemento ya se redibujó, se ignora)
$(document).on("click.ss", e => {
  if (e.target.isConnected && !$(e.target).closest(".ss").length) Desplegable.cerrarTodos();
});


class SelectUI extends Desplegable {
  static montar(raiz = document) {
    if (!SelectUI._listo) {
      // Cuando otro script hace $("#x").val("..."), el desplegable se actualiza solo
      const hook = $.valHooks.select, original = hook.set;
      hook.set = function (el) { const r = original.apply(this, arguments); $(el).trigger("ss:refrescar"); return r; };
      SelectUI._listo = true;
    }
    $(raiz).find("select.form-select").not(".ss-nativo").each((_, el) => new SelectUI($(el)));
  }

  constructor($s) {
    super($s, $s.hasClass("form-select-sm") ? "ss-sm" : $s.hasClass("form-select-lg") ? "ss-lg" : "", "", "listbox");
    this.$s = $s;
    this.$l = $('<ul class="ss-lista" role="listbox" tabindex="-1"></ul>');
    this.$w.append(this.$l);
    this.construir();

    new MutationObserver(() => this.construir()).observe($s[0], { childList: true });
    $s.on("ss:refrescar", () => this.marcar());
    this.alResetear(() => this.marcar());
    this.$l.on("click", ".ss-op", e => this.elegir(Number($(e.currentTarget).data("i"))));
    this.$l.on("mouseenter", ".ss-op", e => { this.$l.children().removeClass("foco"); $(e.currentTarget).addClass("foco"); });
    this.$b.on("keydown", e => this.teclado(e));
  }

  construir() {
    this.$l.html(Array.from(this.$s[0].options).map((o, i) => `<li class="ss-op${o.disabled ? " dis" : ""}" role="option" data-i="${i}">${o.text}</li>`).join(""));
    this.marcar();
  }

  // Muestra el texto de la opción elegida y la resalta en la lista
  marcar() {
    const s = this.$s[0], o = s.options[s.selectedIndex];
    this.$b.find(".ss-txt").text(o ? o.text : "").toggleClass("vacio", !o || o.value === "");
    this.$l.children().removeClass("sel").attr("aria-selected", "false").eq(s.selectedIndex).addClass("sel").attr("aria-selected", "true");
  }

  abrir() {
    this.mostrar(280);
    const $sel = this.$l.children(".sel");
    if ($sel.length) this.$l.scrollTop($sel[0].offsetTop - 60);
  }

  cerrar() { super.cerrar(); this.$l.children().removeClass("foco"); }

  elegir(i) {
    if (this.$s[0].options[i]?.disabled) return;
    this.$s[0].selectedIndex = i;
    this.avisarCambio();
    this.marcar(); this.cerrar(); this.$b.trigger("focus");
  }

  resaltar(i) {
    this.$l.children().removeClass("foco").eq(i).addClass("foco");
    this.$l.children().get(i)?.scrollIntoView({ block: "nearest" });
  }

  teclado(e) {
    const s = this.$s[0];
    const mover = paso => {
      const foco = this.$l.children(".foco");
      const actual = this.abierto() && foco.length ? foco.index() : s.selectedIndex;
      const i = Math.max(0, Math.min(s.options.length - 1, actual + paso));
      this.resaltar(i);
      if (!this.abierto()) this.elegir(i);
    };
    switch (e.key) {
      case "ArrowDown": case "ArrowUp":
        e.preventDefault();
        this.abierto() ? mover(e.key === "ArrowDown" ? 1 : -1) : this.abrir();
        break;
      case "Enter": case " ": {
        e.preventDefault();
        if (!this.abierto()) { this.abrir(); break; }
        const foco = this.$l.children(".foco");
        foco.length ? this.elegir(foco.index()) : this.cerrar();
        break;
      }
      case "Escape": case "Tab": this.cerrar(); break;
      default:
        // Escribir una letra salta a la primera opción que empiece con ella
        if (e.key.length === 1) {
          const i = Array.from(s.options).findIndex(o => o.text.toLowerCase().startsWith(e.key.toLowerCase()));
          if (i >= 0) this.resaltar(i);
        }
    }
  }
}


class FechaUI extends Desplegable {
  static MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  // Fecha local en formato AAAA-MM-DD (toISOString usa la hora UTC y puede dar el día siguiente)
  static iso(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
  static fecha(iso) { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); }

  static montar(raiz = document) {
    $(raiz).find('input[type="date"]').not(".ss-nativo").each((_, el) => new FechaUI($(el)));
  }

  constructor($i) {
    super($i, "fx", "fx-btn", "dialog");
    this.$i = $i;
    this.$c = $('<div class="cal" role="dialog" aria-label="Elegir fecha"></div>');
    this.$w.append(this.$c);
    this.vista = new Date(); this.vista.setDate(1);
    this.texto();

    this.$b.on("keydown", e => { if (e.key === "Escape") this.cerrar(); });
    this.$c.on("click", ".cal-nav", e => {
      e.stopPropagation();
      this.vista.setMonth(this.vista.getMonth() + Number($(e.currentTarget).data("d")));
      this.pintar();
    });
    this.$c.on("click", ".cal-dia:not(:disabled)", e => this.elegir($(e.currentTarget).data("f")));
    this.$c.on("click", ".cal-hoy", () => { const hoy = FechaUI.iso(new Date()); if (!this.min() || hoy >= this.min()) this.elegir(hoy); });
    this.$c.on("click", ".cal-borrar", () => this.elegir(""));
    this.alResetear(() => this.texto());
    $i.on("ss:refrescar", () => this.texto());
  }

  min() { return this.$i.attr("min") || ""; }

  texto() {
    const v = this.$i.val();
    const t = v ? FechaUI.fecha(v).toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Selecciona una fecha";
    this.$b.find(".ss-txt").text(t.charAt(0).toUpperCase() + t.slice(1)).toggleClass("vacio", !v);
  }

  abrir() {
    const v = this.$i.val();
    this.vista = v ? FechaUI.fecha(v) : (this.min() ? FechaUI.fecha(this.min()) : new Date());
    this.vista.setDate(1);
    this.pintar();
    this.mostrar(400);
  }

  elegir(iso) {
    this.$i.val(iso);
    this.avisarCambio();
    this.texto(); this.cerrar(); this.$b.trigger("focus");
  }

  pintar() {
    const y = this.vista.getFullYear(), m = this.vista.getMonth();
    const min = this.min(), elegida = this.$i.val(), hoy = FechaUI.iso(new Date());
    const huecos = (new Date(y, m, 1).getDay() + 6) % 7;          // la semana empieza el lunes
    const total = new Date(y, m + 1, 0).getDate();
    const sinMesAnterior = min && FechaUI.iso(new Date(y, m, 0)) < min;

    let dias = "<span></span>".repeat(huecos);
    for (let d = 1; d <= total; d++) {
      const fecha = new Date(y, m, d), f = FechaUI.iso(fecha);
      const clases = ["cal-dia", f === elegida && "sel", f === hoy && "hoy", fecha.getDay() === 0 && "dom"].filter(Boolean).join(" ");
      dias += `<button type="button" class="${clases}" data-f="${f}" ${min && f < min ? "disabled" : ""} aria-label="${d} de ${FechaUI.MESES[m]} de ${y}">${d}</button>`;
    }
    this.$c.html(`
      <div class="cal-cab">
        <button type="button" class="cal-nav" data-d="-1" aria-label="Mes anterior" ${sinMesAnterior ? "disabled" : ""}><i class="bi bi-chevron-left"></i></button>
        <strong>${FechaUI.MESES[m]} <span>${y}</span></strong>
        <button type="button" class="cal-nav" data-d="1" aria-label="Mes siguiente"><i class="bi bi-chevron-right"></i></button>
      </div>
      <div class="cal-sem"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
      <div class="cal-grid">${dias}</div>
      <div class="cal-pie"><button type="button" class="cal-borrar">Borrar</button><button type="button" class="cal-hoy">Hoy</button></div>`);
  }
}


/* ---------- Calculadora de presupuesto de la portada ---------- */

class Presupuesto {
  // Gasto por persona y por día según el estilo de viaje (el hospedaje es por habitación)
  static ESTILOS = {
    mochilero: { hospedaje: 60000, comida: 35000, transporte: 35000, actividades: 40000 },
    comodo: { hospedaje: 150000, comida: 70000, transporte: 80000, actividades: 90000 },
    premium: { hospedaje: 320000, comida: 140000, transporte: 170000, actividades: 200000 }
  };

  constructor(divisa, actividades) {
    this.divisa = divisa;
    this.estilo = "comodo";
    this.extras = actividades.filter(a => ["parapente", "rafting", "teleferico", "senderismo"].includes(a.id));
  }

  iniciar() {
    if (!$("#calc").length) return;
    $("#calcExtras").html(this.extras.map(a => `<label><input type="checkbox" value="${a.id}"><span><i class="bi bi-plus-circle"></i> ${a.titulo.split(" ")[0]}</span></label>`).join(""));
    $("#calcMoneda").val(this.divisa.moneda);

    $("#calc .estilo").on("click", e => {
      $("#calc .estilo").removeClass("activo").attr("aria-pressed", "false");
      $(e.currentTarget).addClass("activo").attr("aria-pressed", "true");
      this.estilo = $(e.currentTarget).data("estilo");
      this.pintar();
    });
    $("#calcDias, #calcPers").on("input", () => this.pintar());
    $("#calcExtras").on("change", "input", () => this.pintar());
    $("#calcMoneda").on("change", e => { this.divisa.cambiar(e.target.value); this.pintar(); });
    this.pintar();
  }

  calcular() {
    const dias = Number($("#calcDias").val()), pers = Number($("#calcPers").val());
    const e = Presupuesto.ESTILOS[this.estilo];
    const extras = $("#calcExtras input:checked").map((_, i) => this.extras.find(a => a.id === i.value).precio).get().reduce((a, b) => a + b, 0);
    const partes = {
      hospedaje: e.hospedaje * dias * Math.ceil(pers / 2),
      comida: e.comida * dias * pers,
      transporte: e.transporte * dias * pers,
      actividades: e.actividades * dias * pers * .5 + extras * pers
    };
    return { dias, pers, partes, total: Object.values(partes).reduce((a, b) => a + b, 0) };
  }

  pintar() {
    const { dias, pers, partes, total } = this.calcular();
    const f = v => this.divisa.formatear(v);
    $("#calcDiasVal").text(plural(dias, "día", "días"));
    $("#calcPersVal").text(plural(pers, "persona", "personas"));
    const $total = $("#calcTotal").text(f(total)).addClass("pulso");
    setTimeout(() => $total.removeClass("pulso"), 220);
    $("#calcPorPers").text(`${f(total / pers)} por persona · ${plural(dias, "día", "días")}`);
    Object.entries(partes).forEach(([clave, valor]) => {
      const $barra = $(`#calc .barra[data-k="${clave}"]`);
      $barra.find(".monto").text(f(valor));
      $barra.find(".riel span").css("width", Math.max(4, (valor / total) * 100) + "%");
    });
  }
}


/* ==========================================================
   Portada
   ========================================================== */

class PaginaInicio {
  async iniciar() {
    new BuscadorHero($("#buscadorHero"));
    try {
      const [{ categorias, catalogo }, extras, divisa] = await Promise.all([
        Repositorio.cargarCatalogo(), Repositorio.cargarExtras(), new DivisaService().cargar()
      ]);
      Fichas.enlazar();
      this.categorias(categorias, catalogo);
      this.actividades(extras.actividades, divisa);
      this.destacados(catalogo);
      new Presupuesto(divisa, extras.actividades).iniciar();
      this.gastronomia(extras.gastronomia, extras.mosaico, divisa);
      new ClimaWidget(catalogo);
      this.rutas(extras.rutas);
      this.guia(extras.consejos);
      Efectos.observar(document);
    } catch (e) {
      console.error(e);
      $("main").prepend(`<div class="alert alert-danger m-4"><strong>No se pudieron cargar los datos.</strong> Revisa que la carpeta <code>data/</code> y <code>js/datos-respaldo.js</code> existan.</div>`);
    }
  }

  // Imagen con versión pequeña y grande para que el navegador elija
  static img(clave, sizes, alt) {
    return `<img src="img/thumb/${clave}.webp" srcset="img/thumb/${clave}.webp 960w, img/${clave}.webp 2400w" sizes="${sizes}" alt="${alt}" loading="lazy" width="960" height="640">`;
  }

  categorias(categorias, catalogo) {
    const fotos = { aventura: "chicamocha", patrimonio: "barichara", naturaleza: "gachas" };
    const colores = { aventura: ["#B4470A", "#C8963E"], patrimonio: ["#8A5A44", "#C8963E"], naturaleza: ["#1B4332", "#7E9B6B"] };
    $("#gridCategorias").html(Object.entries(categorias).map(([id, c], i) => {
      const chips = catalogo.destinos.filter(d => d.categoria === id)
        .map(d => `<a class="chip" href="destinos.html?categoria=${id}" data-ficha="${d.id}">${d.nombreCorto}</a>`).join("");
      return `<div class="reveal" style="--d:${i * .12}s"><article class="cat-card h-100" data-num="0${i + 1}" style="--c1:${colores[id][0]};--c2:${colores[id][1]}">
        <div class="cat-foto">${PaginaInicio.img(fotos[id], "(min-width:992px) 33vw, 100vw", c.nombre)}<span class="cat-sticker"><svg viewBox="0 0 120 120" aria-hidden="true"><use href="#${SELLO_CATEGORIA[id]}"/></svg></span></div>
        <div class="cat-info"><h3>${c.nombre}</h3><p>${c.descripcion}</p>
          <div class="chips">${chips}</div>
          <a class="btn-cta" href="destinos.html?categoria=${id}">Explorar ${c.nombre.split(" ")[0].toLowerCase()} <i class="bi bi-arrow-right"></i></a></div>
      </article></div>`;
    }).join(""));
  }

  actividades(lista, divisa) {
    const $g = $("#gridActividades");
    $g.html(lista.map((a, i) => {
      const fondo = a.img
        ? PaginaInicio.img(a.img, "(min-width:1200px) 25vw, (min-width:576px) 50vw, 100vw", a.titulo)
        : `<div class="act-ilus" style="--c1:${a.c1};--c2:${a.c2}"><svg viewBox="0 0 120 120" aria-hidden="true"><use href="#${a.sello}"/></svg></div>`;
      return `<div class="act-w reveal" data-tipo="${a.tipo}" style="--d:${(i % 4) * .08}s"><article class="act" tabindex="0" data-precio="${a.precio ? "Desde " + divisa.formatear(a.precio) : "Gratis"}" aria-label="${a.titulo}">
        ${fondo}<span class="act-sello"><svg viewBox="0 0 120 120" aria-hidden="true"><use href="#${a.sello}"/></svg></span>
        <div class="act-info"><small>${a.lugar}</small><h3>${a.titulo}</h3>
          <div class="act-meta"><span><i class="bi bi-clock"></i>${a.duracion}</span><span><i class="bi bi-speedometer2"></i>${a.dificultad}</span></div>
          <div class="act-det">${a.desc}<br><a href="destino.html?id=${a.destino}" data-ficha="${a.destino}">Ver destino →</a></div></div></article></div>`;
    }).join(""));

    // Al pasar el mouse sobre una tarjeta, las demás se apagan un poco; en pantallas táctiles un toque la abre
    $g.on("mouseenter", ".act", function () { $g.find(".act").not(this).addClass("tenue"); })
      .on("mouseleave", ".act", () => $g.find(".act").removeClass("tenue"))
      .on("click keypress", ".act", function (e) {
        if ((e.type === "keypress" && e.key !== "Enter") || $(e.target).closest("a").length) return;
        $(this).toggleClass("abierta");
      });

    filtrarConTabs($("#actTabs"), $g, "tipo", "todas", 40);
  }

  destacados(catalogo) {
    const $s = $("#sliderDestacados");
    $s.html(catalogo.destacados.map(d => d.slideHTML()).join(""));
    const paso = () => $s.find(".slide-card").outerWidth(true) || 340;
    $("#slidePrev").on("click", () => $s[0].scrollBy({ left: -paso(), behavior: "smooth" }));
    $("#slideNext").on("click", () => $s[0].scrollBy({ left: paso(), behavior: "smooth" }));
  }

  gastronomia(platos, mosaico, divisa) {
    $("#gridPlatos").html(platos.map((p, i) => `
      <div class="col-md-6 col-lg-4 reveal zoom" style="--d:${(i % 3) * .1}s">
        <div class="plato"><svg class="plato-svg" viewBox="0 0 120 120" aria-hidden="true"><use href="#${SIMBOLO_PLATO[p.nombre]}"/></svg>
          <h3>${p.nombre}</h3><p>${p.descripcion}</p>
          <span class="precio-plato">${divisa.formatear(p.precio)}<small>aprox. porción</small></span>
          <span class="donde">${p.dondeProbar}</span></div></div>`).join(""));
    $("#mosaicoComida").html(mosaico.map((m, i) => `<div class="reveal" style="--d:${i * .1}s"><figure>${PaginaInicio.img(m.foto, "(min-width:992px) 25vw, 50vw", m.titulo)}<figcaption>${m.titulo}<small>${m.sub}</small></figcaption></figure></div>`).join(""));
  }

  // Itinerarios con pestañas: al cambiar de ruta se actualizan la foto y el detalle día a día
  rutas(rutas) {
    const fotos = { colonial: "barichara", extremo: "rafting", naturaleza: "santurban" };
    const $nav = $("#navRutas"), $detalle = $("#contenidoRuta");
    $nav.html(rutas.map((r, i) => `<li><button class="nav-link ${i === 0 ? "active" : ""}" data-ruta="${r.id}">${r.titulo}</button></li>`).join(""));

    const mostrar = id => {
      const r = rutas.find(x => x.id === id);
      $("#rutaImg").stop(true).fadeTo(200, .2, function () { $(this).attr({ src: `img/${fotos[id]}.webp`, alt: r.titulo }).fadeTo(400, 1); });
      $detalle.stop(true).fadeOut(180, function () {
        $(this).html(`<p class="lead-s mb-4">${r.resumen}</p><div class="timeline">${r.dias.map(d => `
          <div class="tl-item"><span class="dia">${d.dia}</span><h4>${d.titulo}</h4><p>${d.detalle}</p></div>`).join("")}</div>`).fadeIn(350);
      });
    };
    $nav.on("click", ".nav-link", function () {
      $nav.find(".nav-link").removeClass("active");
      $(this).addClass("active");
      mostrar($(this).data("ruta"));
    });
    mostrar(rutas[0].id);
  }

  guia(consejos) {
    $("#gridGuia").html(consejos.map((c, i) => `<div class="reveal" style="--d:${i * .1}s"><div class="guia-item h-100" data-n="0${i + 1}"><i class="bi ${c.icono}"></i><h3>${c.titulo}</h3><p>${c.texto}</p></div></div>`).join(""));
  }
}


/* ==========================================================
   Listado de destinos: filtros, tarjetas y mapa
   ========================================================== */

class PaginaDestinos {
  async iniciar() {
    try {
      const [{ catalogo }, divisa] = await Promise.all([Repositorio.cargarCatalogo(), new DivisaService().cargar()]);
      this.catalogo = catalogo; this.divisa = divisa;
      Fichas.enlazar();
      this.poblarControles();
      this.leerURL();
      this.eventos();
      this.mapa();
      this.render();
      // Enlaces viejos con ?ficha=... pasan a la página del destino
      const ficha = new URLSearchParams(location.search).get("ficha");
      if (ficha) location.replace("destino.html?id=" + encodeURIComponent(ficha));
    } catch (e) {
      console.error(e);
      $("#gridDestinos").html(`<div class="alert alert-danger"><strong>No se pudieron cargar los datos.</strong> Revisa que <code>js/datos-respaldo.js</code> y la carpeta <code>data/</code> existan.</div>`);
    }
  }

  poblarControles() {
    $("#fProvincia").append(this.catalogo.provincias.map(p => `<option>${p}</option>`).join(""));
    $("#fMoneda").val(this.divisa.moneda);
    $("#estadoDivisa").html(this.divisa.enVivo
      ? '<i class="bi bi-broadcast text-success"></i> Tasas en vivo · ExchangeRate-API'
      : '<i class="bi bi-exclamation-triangle text-warning"></i> Tasas de referencia (sin conexión)');
  }

  // Los filtros que llegan en la URL (desde el buscador de la portada) se aplican al abrir la página
  leerURL() {
    const p = new URLSearchParams(location.search);
    ["plan", "presupuesto", "tiempo", "provincia"].forEach(k => { if (p.get(k)) $("#f" + k[0].toUpperCase() + k.slice(1)).val(p.get(k)); });
    if (p.get("texto")) $("#fTexto").val(p.get("texto"));
    if (p.get("categoria")) $(".chip-filtro").removeClass("activo").filter(`[data-cat="${p.get("categoria")}"]`).addClass("activo");
  }

  filtros() {
    return {
      texto: $("#fTexto").val().trim(),
      categoria: $(".chip-filtro.activo").data("cat"),
      provincia: $("#fProvincia").val(), plan: $("#fPlan").val(),
      presupuesto: $("#fPresupuesto").val(), tiempo: $("#fTiempo").val(), dificultad: $("#fDificultad").val()
    };
  }

  eventos() {
    $(".chip-filtro").on("click", e => {
      $(".chip-filtro").removeClass("activo");
      $(e.currentTarget).addClass("activo");
      this.render();
    });
    $("#fTexto").on("input", () => { clearTimeout(this.espera); this.espera = setTimeout(() => this.render(), 200); });
    $("#fProvincia, #fPlan, #fPresupuesto, #fTiempo, #fDificultad").on("change", () => this.render());
    $("#fMoneda").on("change", e => { this.divisa.cambiar(e.target.value); this.render(false); });
    $("#btnLimpiar, #btnLimpiar2").on("click", () => {
      $("#formFiltros")[0].reset();
      $(".chip-filtro").removeClass("activo").first().addClass("activo");
      $("#fMoneda").val(this.divisa.moneda);
      history.replaceState(null, "", location.pathname);
      this.render();
    });
  }

  render(animar = true) {
    this.lista = this.catalogo.filtrar(this.filtros());
    $("#contadorResultados").text(this.lista.length);
    const $g = $("#gridDestinos");
    if (!this.lista.length) {
      $g.html(`<div class="col-12 sin-resultados"><i class="bi bi-compass"></i><h3 class="mt-3">Sin destinos con esos filtros</h3><p>Prueba ampliando tu presupuesto o tiempo disponible.</p><button class="btn-cta" id="btnLimpiar2">Limpiar filtros</button></div>`);
      $("#btnLimpiar2").on("click", () => $("#btnLimpiar").trigger("click"));
    } else {
      $g.html(this.lista.map((d, i) => `<div class="col-md-6 col-xl-4 ${animar ? "reveal" : "visible"}" style="--d:${(i % 3) * .08}s">${d.tarjetaHTML(this.divisa)}</div>`).join(""));
      Efectos.observar($g[0]);
      if (animar) $g.children().hide().each((i, el) => $(el).delay(i * 70).fadeIn(450));
    }
    this.pintarMarcadores();
  }

  mapa() {
    if (!window.L) return;
    this.map = L.map("mapa", { scrollWheelZoom: false, closePopupOnClick: false }).setView([6.75, -73.2], 8);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 18, attribution: "Tiles © Esri — Esri, HERE, Garmin, OpenStreetMap contributors" }).addTo(this.map);
    this.capa = L.layerGroup().addTo(this.map);
    this.map.once("focus", () => this.map.scrollWheelZoom.enable());
  }

  // Un marcador por destino filtrado; al tocarlo se abre una tarjeta con sus datos
  pintarMarcadores() {
    if (!this.map) return;
    this.capa.clearLayers();
    this.lista.forEach(d => {
      L.circleMarker([d.lat, d.lon], { radius: 11, color: "#fff", weight: 3, fillColor: d.colorPrincipal, fillOpacity: 1 })
        .bindPopup(`<div class="mapa-pop">
          <img src="img/thumb/${d.img}.webp" alt="${d.nombre}" width="280" height="150">
          <div class="mp-cuerpo">
            <span class="mp-cat">${d.categoriaInfo.nombre}</span>
            <h4>${d.nombreCorto}</h4>
            <p>${d.resumen}</p>
            <ul>
              <li><i class="bi bi-geo-alt"></i> ${d.provincia}</li>
              <li><i class="bi bi-thermometer-half"></i> ${d.temp}</li>
              <li><i class="bi bi-clock"></i> ${d.tiempoTexto}</li>
              <li><i class="bi bi-activity"></i> ${d.dificultad}</li>
            </ul>
            <div class="mp-pie"><span>Desde <strong>${this.divisa.formatear(d.precioCop)}</strong></span>
            <button class="btn-cta" data-ficha="${d.id}">Ver ficha</button></div>
          </div></div>`, { maxWidth: 290, minWidth: 260, keepInView: true, autoPanPaddingTopLeft: [30, 100], autoPanPaddingBottomRight: [30, 30], closeOnClick: false })
        .addTo(this.capa);
    });
    const puntos = this.lista.map(d => [d.lat, d.lon]);
    if (puntos.length) this.map.fitBounds(puntos, { padding: [40, 40], maxZoom: 10 });
  }
}


/* ==========================================================
   Formulario de contacto
   ========================================================== */

class FormularioContacto {
  constructor($form, catalogo, divisa) {
    this.$f = $form;
    this.catalogo = catalogo; this.divisa = divisa;
    this.hoy = FechaUI.iso(new Date());
    $form.find("[name=fecha]").attr("min", this.hoy);

    const marcado = nombre => $form.find(`[name=${nombre}]:checked`).length > 0;
    // Cada regla recibe el valor del campo y devuelve el mensaje de error ("" si está bien)
    this.reglas = {
      nombre: v => !v ? "Escribe tu nombre completo." : !/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü' .-]{3,60}$/.test(v) ? "Solo letras, entre 3 y 60 caracteres." : "",
      correo: v => !v ? "El correo es obligatorio." : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "Ingresa un correo válido (ej. nombre@correo.com)." : "",
      telefono: v => {
        const n = v.replace(/[\s()-]/g, "");
        return !n ? "Ingresa un teléfono de contacto." : !(/^(\+?57)?3\d{9}$/.test(n) || /^\+\d{8,15}$/.test(n)) ? "Celular colombiano de 10 dígitos (3XX XXX XXXX) o formato internacional +…" : "";
      },
      destino: v => !v ? "Selecciona un destino de interés." : "",
      fecha: v => !v ? "Elige una fecha tentativa." : v < this.hoy ? "La fecha no puede estar en el pasado." : "",
      tipo: () => marcado("tipo") ? "" : "Elige el tipo de viaje.",
      intereses: () => marcado("intereses") ? "" : "Marca al menos un interés.",
      presupuesto: () => marcado("presupuesto") ? "" : "Elige un rango de presupuesto.",
      hospedaje: () => marcado("hospedaje") ? "" : "Elige dónde te gustaría dormir (o \"Aún no sé\").",
      mensaje: v => v.length > 500 ? "Máximo 500 caracteres." : "",
      archivo: () => {
        const f = $form.find("[name=archivo]")[0].files[0];
        if (!f) return "";
        if (!/\.(jpe?g|png|pdf)$/i.test(f.name)) return "Formato no permitido. Usa JPG, PNG o PDF.";
        return f.size > 2 * 1024 * 1024 ? "El archivo supera los 2 MB." : "";
      },
      terminos: () => $form.find("[name=terminos]").is(":checked") ? "" : "Debes aceptar el tratamiento de datos."
    };
    this.enlazar();
    this.cargarHistorial();
  }

  valor(campo) { return (this.$f.find(`[name=${campo}]`).val() || "").toString().trim(); }

  elegido(campo) { return this.$f.find(`[name=${campo}]:checked`).val(); }

  elegidos(campo) { return this.$f.find(`[name=${campo}]:checked`).map((_, el) => el.value).get(); }

  validarCampo(campo) {
    const mensaje = this.reglas[campo](this.valor(campo));
    const $caja = this.$f.find(`[data-campo="${campo}"]`);
    const $control = $caja.find(`[name=${campo}]`);
    const $error = $caja.find(".msg-error");
    const esOpcion = ["tipo", "intereses", "terminos", "presupuesto", "hospedaje"].includes(campo);
    if (mensaje) {
      $control.removeClass("is-valid").addClass("is-invalid");
      $error.text(mensaje).stop(true, true).slideDown(180);
    } else {
      $control.removeClass("is-invalid");
      if (!esOpcion && (this.valor(campo) || campo === "archivo")) $control.addClass("is-valid");
      $error.stop(true, true).slideUp(120);
    }
    return !mensaje;
  }

  enlazar() {
    const f = this.$f;
    Object.keys(this.reglas).forEach(campo => {
      const $c = f.find(`[name=${campo}]`);
      $c.on("blur change", () => this.validarCampo(campo));
      $c.on("input", () => { if ($c.hasClass("is-invalid")) this.validarCampo(campo); });
    });

    f.find("[name=mensaje]").on("input", e => {
      const n = e.target.value.length;
      $("#contador").text(`${n}/500`).css("color", n > 500 ? "#c1121f" : "");
    });
    f.find("[name=personas]").on("input", e => $("#personasVal").text(e.target.value));

    // Zona para soltar el archivo adjunto
    const textoArchivo = "Arrastra un archivo o haz clic (JPG, PNG o PDF · máx. 2 MB)";
    const $zona = $("#dropZona"), $archivo = f.find("[name=archivo]");
    $zona.on("click keypress", e => { if (e.type === "click" || e.key === "Enter") $archivo.trigger("click"); });
    $zona.on("dragover", e => { e.preventDefault(); $zona.addClass("arrastre"); })
      .on("dragleave drop", () => $zona.removeClass("arrastre"))
      .on("drop", e => { e.preventDefault(); $archivo[0].files = e.originalEvent.dataTransfer.files; $archivo.trigger("change"); });
    $archivo.on("change", () => {
      const a = $archivo[0].files[0];
      $("#archivoNombre").html(a ? `<i class="bi bi-file-earmark-check-fill text-success"></i> ${a.name} <small class="opacity-75">(${(a.size / 1024).toFixed(0)} KB)</small>` : textoArchivo);
    });

    f.on("submit", e => { e.preventDefault(); this.enviar(); });
    f.on("reset", () => setTimeout(() => {
      f.find(".is-valid, .is-invalid").removeClass("is-valid is-invalid");
      f.find(".msg-error").hide();
      $("#contador").text("0/500");
      $("#personasVal").text("2");
      $("#archivoNombre").text(textoArchivo);
    }));
  }

  enviar() {
    const $alerta = $("#alertaForm").removeClass("ok error").hide();
    const conError = Object.keys(this.reglas).filter(c => !this.validarCampo(c));
    if (conError.length) {
      $alerta.addClass("error").html(`<i class="bi bi-exclamation-octagon-fill"></i><div><strong>Revisa ${plural(conError.length, "campo", "campos")}.</strong><br>Corrige los mensajes en rojo para continuar.</div>`).show();
      this.$f.find(`[data-campo="${conError[0]}"]`)[0].scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const $boton = this.$f.find("[type=submit]").prop("disabled", true).html('<span class="spinner-border spinner-border-sm"></span> Enviando…');
    // No hay servidor: la solicitud se guarda en el navegador y se simula el envío
    setTimeout(() => {
      const consulta = {
        codigo: "BS-" + Math.random().toString(36).slice(2, 7).toUpperCase(),
        nombre: this.valor("nombre"), correo: this.valor("correo"), telefono: this.valor("telefono"),
        destinoId: this.valor("destino"), destino: this.$f.find("[name=destino] option:selected").text(), fecha: this.valor("fecha"),
        personas: this.valor("personas"), tipo: this.elegido("tipo"), intereses: this.elegidos("intereses"),
        presupuesto: this.elegido("presupuesto"), hospedaje: this.elegido("hospedaje"), ritmo: this.elegido("ritmo") || null,
        necesidades: this.elegidos("necesidades"),
        mensaje: this.valor("mensaje"), archivo: this.$f.find("[name=archivo]")[0].files[0]?.name || null,
        creada: new Date().toISOString()
      };
      const guardadas = this.solicitudes();
      guardadas.unshift(consulta);
      localStorage.setItem("consultas", JSON.stringify(guardadas.slice(0, 10)));

      $alerta.addClass("ok").html(`<i class="bi bi-check-circle-fill"></i><div><strong>¡Gracias, ${consulta.nombre.split(" ")[0]}!</strong><br>Recibimos tu solicitud <b>${consulta.codigo}</b> para <b>${consulta.destino}</b>.${this.textoEstimado(consulta)} Te escribiremos a ${consulta.correo} en menos de 24 horas.</div>`).hide().slideDown(400);
      this.$f[0].reset();
      $boton.prop("disabled", false).html('Enviar solicitud <i class="bi bi-send-fill"></i>');
      this.cargarHistorial();
      $alerta[0].scrollIntoView({ behavior: "smooth", block: "center" });
    }, 1200);
  }

  solicitudes() { return JSON.parse(localStorage.getItem("consultas") || "[]"); }

  // Precio de referencia: actividad + hospedaje + comida + transporte
  estimar(c) {
    const d = this.catalogo && (this.catalogo.porId(c.destinoId) || this.catalogo.destinos.find(x => x.nombre === c.destino));
    if (!d) return null;
    const personas = Math.max(1, Number(c.personas) || 1);
    const noches = { dia: 0, finde: 2, largo: 3 }[d.tiempo] ?? 1;
    const dias = noches + 1;
    const nivel = { "Económico": 0, "Moderado": 1, "Premium": 2 }[c.presupuesto] ?? 1;
    const estilo = Presupuesto.ESTILOS[["mochilero", "comodo", "premium"][nivel]];
    const alojamiento = Object.values(ALOJAMIENTOS).find(a => a.etiqueta === c.hospedaje) || [ALOJAMIENTOS.hostal, ALOJAMIENTOS.hotel, ALOJAMIENTOS.boutique][nivel];

    const partes = {
      actividad: d.precioCop * personas,
      hospedaje: alojamiento.base * Math.ceil(personas / 2) * noches,
      comida: estilo.comida * personas * dias,
      transporte: estilo.transporte * personas
    };
    const total = Object.values(partes).reduce((a, b) => a + b, 0);
    return { partes, total, porPersona: total / personas, noches, dias };
  }

  textoEstimado(c) {
    const e = this.estimar(c);
    return e && this.divisa ? ` Precio estimado: <b>${this.divisa.formatear(e.total)}</b> para ${plural(c.personas, "persona", "personas")}.` : "";
  }

  // Pinta la lista de solicitudes guardadas, con su precio estimado
  cargarHistorial() {
    const lista = this.solicitudes();
    const $lista = $("#historial");
    $("#regCuenta").text(`(${lista.length})`);
    $("#regVacio").toggle(lista.length === 0);
    $("#btnJson, #btnBorrarTodo").prop("disabled", lista.length === 0);
    if (!lista.length) $("#registroJson").hide();

    const pagar = v => this.divisa ? this.divisa.formatear(v) : "$" + Math.round(v).toLocaleString("es-CO");
    const fechaLarga = iso => new Date(iso + "T12:00:00").toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
    const rubros = { actividad: ["bi-lightning-charge", "Actividad"], hospedaje: ["bi-house-heart", "Hospedaje"], comida: ["bi-cup-hot", "Comida"], transporte: ["bi-bus-front", "Transporte"] };

    $lista.html(lista.map((c, i) => {
      const e = this.estimar(c);
      const chips = [
        ["bi-calendar-event", fechaLarga(c.fecha)], ["bi-people", plural(c.personas, "persona", "personas")], ["bi-signpost", c.tipo],
        c.presupuesto && ["bi-wallet2", c.presupuesto], c.hospedaje && ["bi-moon-stars", c.hospedaje], c.ritmo && ["bi-speedometer2", c.ritmo]
      ].filter(Boolean).map(([ico, t]) => `<span><i class="bi ${ico}"></i>${t}</span>`).join("");
      const etiquetas = [...(c.intereses || []), ...(c.necesidades || [])].map(t => `<span class="mini">${t}</span>`).join("");
      const barras = e ? Object.entries(e.partes).map(([k, v]) => `
        <div class="rb"><div class="rb-fila"><span><i class="bi ${rubros[k][0]}"></i>${rubros[k][1]}</span><b>${pagar(v)}</b></div><div class="rb-riel"><span style="width:${Math.max(4, v / e.total * 100)}%"></span></div></div>`).join("") : "";

      return `
      <article class="reg-card">
        <header><span class="reg-cod">${c.codigo}</span><button class="reg-borrar" data-borrar="${i}" aria-label="Eliminar solicitud ${c.codigo}"><i class="bi bi-trash3"></i></button></header>
        <h3>${c.destino}</h3>
        <p class="reg-quien"><i class="bi bi-person"></i> ${c.nombre} · ${c.correo}</p>
        <div class="reg-chips">${chips}</div>
        ${etiquetas ? `<div class="reg-extra">${etiquetas}</div>` : ""}
        ${e ? `<div class="reg-precio">
          <small>Precio estimado</small>
          <div class="reg-total">${pagar(e.total)}</div>
          <div class="reg-sub">${pagar(e.porPersona)} por persona · ${plural(e.dias, "día", "días")}${e.noches ? ` / ${e.noches} noches` : ""}</div>
          <div class="reg-barras">${barras}</div>
        </div>` : ""}
        ${c.mensaje ? `<p class="reg-msg"><i class="bi bi-chat-quote"></i> ${$("<div>").text(c.mensaje).html()}</p>` : ""}
      </article>`;
    }).join(""));

    $lista.off("click").on("click", "[data-borrar]", e => {
      const restantes = this.solicitudes();
      restantes.splice($(e.currentTarget).data("borrar"), 1);
      $(e.currentTarget).closest(".reg-card").fadeOut(250, () => {
        localStorage.setItem("consultas", JSON.stringify(restantes));
        this.cargarHistorial();
      });
    });
    $("#btnJson").off("click").on("click", () => {
      const $json = $("#registroJson");
      $json.find("pre").text(JSON.stringify(this.solicitudes(), null, 2));
      $json.slideToggle(250);
    });
    $("#btnBorrarTodo").off("click").on("click", () => {
      if (confirm("¿Borrar todas las solicitudes guardadas en este navegador?")) {
        localStorage.removeItem("consultas");
        this.cargarHistorial();
      }
    });
  }
}


/* ---------- Página de contacto ---------- */

class PaginaContacto {
  async iniciar() {
    let catalogo = null, divisa = null;
    try {
      const [datos, extras, tasas] = await Promise.all([Repositorio.cargarCatalogo(), Repositorio.cargarExtras(), new DivisaService().cargar()]);
      catalogo = datos.catalogo; divisa = tasas;
      $("#selDestino").append(catalogo.destinos.map(d => `<option value="${d.id}">${d.nombre}</option>`).join(""));
      const elegido = new URLSearchParams(location.search).get("destino");
      if (elegido) $("#selDestino").val(elegido);
      $("#gridAliados").html(extras.aliados.map((a, i) => `
        <div class="col-md-6 col-lg-3 reveal" style="--d:${i * .1}s"><div class="aliado">
          <div class="ico"><i class="bi ${a.icono}"></i></div><h3 class="h5">${a.nombre}</h3>
          <p class="mb-1 small">${a.tipo}</p><p class="small opacity-75"><i class="bi bi-geo-alt"></i> ${a.ciudad} · <span title="Registro Nacional de Turismo">${a.rnt}</span></p>
          <a class="btn-wa d-inline-block" target="_blank" rel="noopener" href="${enlaceWhatsApp(a.whatsapp, "Hola, vi su negocio en Beyond Santander y quiero más información.")}"><i class="bi bi-whatsapp"></i> WhatsApp</a>
        </div></div>`).join(""));
      Efectos.observar(document);
    } catch (e) { console.error(e); }
    new FormularioContacto($("#formContacto"), catalogo, divisa);
    this.estadoAbierto();
  }

  // Atención de lunes a sábado, 8 a. m. a 6 p. m. (hora de Colombia)
  estadoAbierto() {
    const ahora = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Bogota" }));
    const abierto = ahora.getDay() !== 0 && ahora.getHours() >= 8 && ahora.getHours() < 18;
    $("#estadoAbierto").text(abierto ? "Abierto ahora" : "Cerrado ahora").toggleClass("abierto", abierto);
  }
}


/* ---------- Multimedia ---------- */

class PaginaMultimedia {
  iniciar() {
    // El ecualizador se anima solo mientras suena la música
    const $tarjeta = $(".audio-card");
    $("#audioAmbiente").on("play", () => $tarjeta.addClass("reproduciendo")).on("pause ended", () => $tarjeta.removeClass("reproduciendo"));
    this.album();
    Efectos.observar(document);
  }

  album() {
    const fotos = [
      ["canon", "Cañón del Chicamocha", "Guanentá", "paisajes"],
      ["rafting", "Rafting en el Fonce", "San Gil", "actividades"],
      ["barichara", "Barichara", "Pueblo patrimonio", "pueblos"],
      ["cabrito", "Cabrito asado", "Plato insignia", "sabores"],
      ["santurban", "Páramo de Santurbán", "Frailejones y lagunas", "paisajes"],
      ["parapente", "Parapente", "Sobre el cañón", "actividades"],
      ["giron", "Girón", "Casco colonial", "pueblos"],
      ["mute", "Mute santandereano", "Sopa de maíz y carnes", "sabores"],
      ["gachas", "Las Gachas", "Pozos de colores", "paisajes"],
      ["teleferico", "Teleférico", "Parque del Chicamocha", "actividades"],
      ["zapatoca", "Zapatoca", "Clima de seda", "pueblos"],
      ["pepitoria", "Pepitoria", "Arroz de menudencias", "sabores"],
      ["topocoro", "Embalse de Topocoro", "Espejo de agua", "paisajes"],
      ["camino", "Camino Real a Guane", "Sendero empedrado", "actividades"],
      ["socorro", "El Socorro", "Cuna comunera", "pueblos"],
      ["hormiga", "Hormiga culona", "Sabor ancestral", "sabores"],
      ["mesa", "Mesa de los Santos", "Café y cañón", "paisajes"],
      ["curiti", "Curití", "Capital del fique", "paisajes"]
    ];
    const $album = $("#galeria");
    $album.html(fotos.map(([img, titulo, sub, cat], i) => `
      <figure class="album-item reveal zoom" data-cat="${cat}" style="--d:${(i % 4) * .07}s">
        <img src="img/thumb/${img}.webp" srcset="img/thumb/${img}.webp 960w, img/${img}.webp 2400w" sizes="(min-width:992px) 30vw, 100vw" loading="lazy" alt="${titulo}, ${sub}" width="960" height="640">
        <figcaption><small>${sub}</small>${titulo}</figcaption>
      </figure>`).join(""));
    filtrarConTabs($("#albumTabs"), $album, "cat", "todo", 35);
  }
}


/* ==========================================================
   Página de un destino (ficha completa)
   ========================================================== */

class PaginaDestino {
  async iniciar() {
    const id = new URLSearchParams(location.search).get("id");
    try {
      const [{ catalogo }, extras, divisa] = await Promise.all([Repositorio.cargarCatalogo(), Repositorio.cargarExtras(), new DivisaService().cargar()]);
      const d = catalogo.porId(id) || catalogo.destinos[0];
      document.title = `${d.nombre} · Beyond Santander`;
      $("#destinoRoot").html(this.plantilla(d, extras, catalogo, divisa));
      Efectos.observar(document);
      this.mapa(d);
      this.clima(d);
    } catch (e) {
      console.error(e);
      $("#destinoRoot").html(`<div class="container py-5 mt-5"><div class="alert alert-danger">No se pudo cargar el destino. <a href="destinos.html">Volver a destinos</a></div></div>`);
    }
  }

  // Las tres capas de ondas que separan las secciones
  static onda() {
    const capas = [
      ["lejos", "M0 40 C300 96 600 4 720 44 C900 100 1200 10 1440 40 C1740 96 2040 4 2160 44 C2340 100 2640 10 2880 40 V120 H0Z"],
      ["atras", "M0 70 C200 110 520 20 720 70 C940 118 1180 24 1440 70 C1640 110 1960 20 2160 70 C2380 118 2620 24 2880 70 V120 H0Z"],
      ["", "M0 60 C240 8 480 112 720 60 C960 8 1200 112 1440 60 C1680 8 1920 112 2160 60 C2400 8 2640 112 2880 60 V120 H0Z"]
    ];
    return `<div class="onda" aria-hidden="true">${capas.map(([clase, trazo]) => `<svg ${clase ? `class="${clase}" ` : ""}viewBox="0 0 2880 120" preserveAspectRatio="none"><path d="${trazo}"/></svg>`).join("")}</div>`;
  }

  // Dibujo de "qué llevar" según lo que dice el texto
  static simboloLlevar(texto) {
    const n = Fichas.normalizar(texto);
    const reglas = [
      [/sombrero/, "l-sombrero"], [/gorra|gafas/, "l-gorra"], [/protector|solar/, "l-protector"], [/agua|botella/, "l-agua"],
      [/sandalia|zapatos de agua|calzado|zapato/, "l-calzado"], [/bota|trekking/, "l-botas"], [/impermeable/, "l-impermeable"], [/bolsa/, "l-bolsa"],
      [/toalla|vestido de bano|bano/, "l-toalla"], [/termica|abrigo|guantes|gorro/, "l-termica"], [/chaqueta|chaleco/, "l-chaqueta"], [/cambio|ropa/, "l-ropa"],
      [/linterna|casco/, "l-linterna"], [/repelente/, "l-repelente"], [/camara/, "l-camara"], [/libreta|apuntes/, "l-libreta"],
      [/apetito/, "f-cabrito"], [/efectivo|artesan/, "l-efectivo"]
    ];
    const encontrada = reglas.find(([regla]) => regla.test(n));
    return encontrada ? encontrada[1] : "l-bolsa";
  }

  static deco(simbolo, clase, estilo, vista = "0 0 80 120") {
    return `<div class="deco ${clase}" style="${estilo}" aria-hidden="true"><svg viewBox="${vista}"><use href="#${simbolo}"/></svg></div>`;
  }

  static hormigas() {
    return `<div class="sendero-h" aria-hidden="true">${[1, 2, 3].map(i => `<svg class="h${i}" viewBox="0 0 120 120"><use href="#f-hormiga"/></svg>`).join("")}</div>`;
  }

  // Tres opciones de alojamiento según el tipo de destino, con el precio ajustado a su nivel
  static alojamientos(d) {
    const factor = [1, 1.15, 1.35][(d.presupuesto || 2) - 1] || 1.15;
    const claves = d.id === "mesa-de-los-santos" ? ["finca", "glamping", "hotel"] : ALOJAMIENTO_POR_CATEGORIA[d.categoria] || ["hostal", "hotel", "boutique"];
    return claves.map(k => ({ ...ALOJAMIENTOS[k], precio: Math.round(ALOJAMIENTOS[k].base * factor / 1000) * 1000 }));
  }

  plantilla(d, extras, catalogo, divisa) {
    const O = PaginaDestino.onda, deco = PaginaDestino.deco, hormigas = PaginaDestino.hormigas;
    const pagar = v => divisa.formatear(v);
    const precios = (extras.actividades || []).filter(a => a.destino === d.id);
    const platos = (extras.gastronomia || []).filter(g => Fichas.menciona(g.dondeProbar, d));
    const aliados = (extras.aliados || []).filter(a => Fichas.menciona(a.ciudad, d));
    const posicion = catalogo.destinos.findIndex(x => x.id === d.id), total = catalogo.destinos.length;
    const anterior = catalogo.destinos[(posicion - 1 + total) % total], siguiente = catalogo.destinos[(posicion + 1) % total];
    const dato = (ico, t, v, extra = "") => `<div class="fd"><i class="bi ${ico}"></i><small>${t}</small><strong>${v}</strong>${extra}</div>`;
    const filaPrecio = (a) => `<div class="precio-fila"><div><strong>${a.titulo}</strong><small>${a.duracion} · Dificultad ${a.dificultad.toLowerCase()}</small></div><span>${a.precio ? "Desde " + pagar(a.precio) : "Gratis"}</span></div>`;

    return `
    <section class="dest-hero">
      <svg class="dh-sol" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="#EBCB86" opacity=".25"/><circle cx="100" cy="100" r="58" fill="#EBCB86"/></svg>
      <div class="container position-relative">
        <div class="row g-5 align-items-center">
          <div class="col-lg-7">
            <nav class="breadcrumb-bs mb-3" aria-label="Migas de pan"><a href="index.html">Inicio</a> &nbsp;/&nbsp; <a href="destinos.html">Destinos</a> &nbsp;/&nbsp; ${d.nombreCorto}</nav>
            <span class="chip-cat">${d.categoriaInfo.nombre}</span>
            <h1 class="reveal">${d.nombre}</h1>
            <p class="lead-s reveal" style="--d:.1s">${d.resumen}</p>
            <p class="dh-prov reveal" style="--d:.15s"><i class="bi bi-geo-alt-fill"></i> Provincia ${d.provincia}</p>
            <div class="d-flex flex-wrap gap-3 mt-4 reveal" style="--d:.2s">
              <a class="btn-cta" href="contacto.html?destino=${d.id}">Planear este viaje <i class="bi bi-arrow-right"></i></a>
              <a class="btn-ghost" href="#hacer">Ver qué hacer</a>
            </div>
          </div>
          <div class="col-lg-5 reveal der">
            <div class="dest-arco"><img src="img/${d.img}.webp" alt="Paisaje de ${d.nombre}"><span class="cat-sticker"><svg viewBox="0 0 120 120" aria-hidden="true"><use href="#${SELLO_CATEGORIA[d.categoria] || "a-camino"}"/></svg></span></div>
          </div>
        </div>
      </div>
    </section>
    <section class="sec" style="padding:0 0 clamp(6rem,9vw,8rem)">${O()}<div class="container dest-datos-wrap"><div class="dest-datos reveal">
      ${dato("bi-activity", "Dificultad", d.dificultad)}
      ${dato("bi-clock", "Duración ideal", d.tiempoTexto)}
      ${dato("bi-cash-coin", "Desde", pagar(d.precioCop), "<em>por persona</em>")}
      ${dato("bi-thermometer-half", "Clima", d.temp, `<em>${d.clima}</em>`)}
    </div></div></section>

    <section class="sec sec-crema" id="hacer">${O()}${deco("d-hoja", "mece", "right:2%;top:6%;width:clamp(50px,6vw,90px)", "0 0 80 80")}${deco("d-cafe", "flota-s", "left:1%;bottom:4%;width:clamp(70px,8vw,120px)", "0 0 140 120")}${hormigas()}
      <div class="container">
        <div class="reveal"><span class="eyebrow">Actividades</span><h2 class="titulo mt-3">Qué hacer en <em>${d.nombreCorto}</em></h2></div>
        <div class="row g-5 mt-1">
          <div class="col-lg-7"><ul class="act-lista act-grande">${d.actividades.map((x, k) => `<li class="reveal" style="--d:${k * .06}s"><i class="bi bi-check2-circle"></i><span>${x}</span></li>`).join("")}</ul></div>
          <div class="col-lg-5 reveal der">
            <h6 class="ficha-sub">Precios de referencia</h6>
            <div class="precio-lista">
              <div class="precio-fila"><div><strong>Entrada o plan base</strong><small>Por persona</small></div><span>${pagar(d.precioCop)}</span></div>
              ${precios.map(filaPrecio).join("")}
            </div>
            <p class="small opacity-75 mt-3 mb-0"><i class="bi bi-info-circle"></i> Valores estimados; pueden variar según temporada y operador.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="sec sec-cafe" id="llegar">${O()}${deco("d-condor", "vuela", "left:0;top:8%;width:100px;color:#C8963E;opacity:.55", "-100 -30 200 60")}${deco("d-frailejon", "mece", "right:2%;bottom:-6px;width:clamp(50px,6vw,90px)")}
      <div class="container">
        <div class="reveal"><span class="eyebrow">Ubicación</span><h2 class="titulo mt-3">Cómo <em>llegar</em></h2></div>
        <div class="row g-4 mt-1 align-items-stretch">
          <div class="col-lg-5 reveal izq">
            <div class="ruta-card mb-3"><i class="bi bi-car-front-fill"></i><small>Desde Bucaramanga</small><strong>${d.desdeBucaramanga}</strong></div>
            <div class="ruta-card mb-3"><i class="bi bi-car-front-fill"></i><small>Desde Bogotá</small><strong>${d.desdeBogota}</strong></div>
            <p class="small mb-3" style="color:rgba(245,239,226,.6)"><i class="bi bi-info-circle"></i> Tiempos aproximados. Consulta el estado de las vías antes de salir.</p>
            <a class="btn-cta btn-oro" target="_blank" rel="noopener" href="${rutaGoogle(d)}"><i class="bi bi-map"></i> Abrir ruta en Google Maps</a>
          </div>
          <div class="col-lg-7 reveal der"><div id="miniMapa" role="application" aria-label="Mapa de ${d.nombre}"></div></div>
        </div>
      </div>
    </section>

    <section class="sec" id="clima-d">${O()}${deco("d-nube", "flota-s", "right:6%;top:8%;width:clamp(90px,10vw,150px)", "-4 -4 120 50")}${deco("d-nube", "flota-s l2", "left:3%;bottom:10%;width:clamp(70px,8vw,120px)", "-4 -4 120 50")}${hormigas()}
      <div class="container">
        <div class="reveal"><span class="eyebrow">Clima en tiempo real</span><h2 class="titulo mt-3">¿Qué tiempo <em>hace</em>?</h2></div>
        <div class="dest-clima reveal mt-4" id="fichaClima"><div class="text-center py-4"><div class="spinner-border text-warning" role="status"></div><div class="small mt-2">Consultando Open-Meteo…</div></div></div>
      </div>
    </section>

    <section class="sec sec-selva" id="llevar">${O()}${deco("d-frailejon", "mece", "right:3%;bottom:-6px;width:clamp(60px,8vw,120px)")}${deco("d-frailejon", "mece l2", "right:11%;bottom:-6px;width:clamp(40px,5vw,76px)")}
      <div class="container">
        <div class="reveal"><span class="eyebrow">Equipaje</span><h2 class="titulo mt-3">Qué <em>llevar</em></h2></div>
        <div class="llevar-grid mt-4">${d.llevar.map((x, k) => `<div class="reveal" style="--d:${k * .07}s"><div class="llevar-item"><svg class="li-svg" viewBox="0 0 120 120" aria-hidden="true"><use href="#${PaginaDestino.simboloLlevar(x)}"/></svg><h3>${x}</h3></div></div>`).join("")}</div>
      </div>
    </section>

    <section class="sec sec-bosque" id="comer">${O()}${deco("d-cafe", "flota-s", "left:2%;top:4%;width:clamp(70px,9vw,130px)", "0 0 140 120")}
      <div class="container">
        <div class="reveal"><span class="eyebrow">Sabores</span><h2 class="titulo mt-3">Qué <em>comer</em></h2>
          <p class="lead-s mt-3">${platos.length ? "Platos típicos para probar cerca de " + d.nombreCorto + "." : "Los sabores imperdibles de Santander, que encuentras en casi todo el departamento."}</p></div>
        <div class="row g-4 mt-2">${(platos.length ? platos : extras.gastronomia.slice(0, 3)).map((g, k) => `
          <div class="col-md-6 col-lg-4 reveal zoom" style="--d:${(k % 3) * .1}s">
            <div class="plato"><svg class="plato-svg" viewBox="0 0 120 120" aria-hidden="true"><use href="#${SIMBOLO_PLATO[g.nombre] || "f-cabrito"}"/></svg>
              <h3>${g.nombre}</h3><p>${g.descripcion}</p>
              <span class="precio-plato">${pagar(g.precio)}<small>aprox. porción</small></span>
              <span class="donde">${g.dondeProbar}</span></div></div>`).join("")}</div>
      </div>
    </section>

    <section class="sec sec-arena" id="dormir">${O()}${deco("d-hoja", "mece", "left:1%;top:6%;width:clamp(50px,6vw,90px)", "0 0 80 80")}${hormigas()}
      <div class="container">
        <div class="reveal"><span class="eyebrow">Hospedaje</span><h2 class="titulo mt-3">Dónde <em>dormir</em></h2>
          <p class="lead-s mt-3">Opciones típicas de alojamiento en la zona, con precio estimado por noche.</p></div>
        <div class="hosp-grid mt-4">${PaginaDestino.alojamientos(d).map((h, k) => `
          <div class="reveal" style="--d:${k * .1}s"><article class="hosp">
            <div class="hosp-foto"><div class="hosp-img"><img src="img/thumb/${h.img}.webp" alt="${h.titulo}" loading="lazy" width="960" height="640" onerror="this.onerror=null;this.src='img/thumb/${d.img}.webp'"></div><span class="hosp-ico"><i class="bi ${h.ico}"></i></span></div>
            <div class="hosp-cuerpo"><h3>${h.titulo}</h3><p>${h.texto}</p>
            <ul>${h.incluye.map(x => `<li><i class="bi bi-check2"></i>${x}</li>`).join("")}</ul>
            <div class="hosp-pie"><span>Desde<strong>${pagar(h.precio)}</strong><em>por noche</em></span><a class="btn-cta" href="contacto.html?destino=${d.id}">Consultar</a></div></div>
          </article></div>`).join("")}</div>
        ${aliados.length ? `<h6 class="ficha-sub mt-5">Aliados con WhatsApp</h6><div class="precio-lista">${aliados.map(a => `<div class="precio-fila"><div><strong>${a.nombre}</strong><small>${a.tipo} · ${a.ciudad}</small></div><a class="btn-wa" target="_blank" rel="noopener" href="${enlaceWhatsApp(a.whatsapp, "Hola, vi su negocio en Beyond Santander.")}"><i class="bi bi-whatsapp"></i> Escribir</a></div>`).join("")}</div>` : ""}
        <p class="small opacity-75 mt-4 mb-0"><i class="bi bi-info-circle"></i> Precios estimados por noche en temporada media. Confirma tarifas y disponibilidad con cada alojamiento.</p>
      </div>
    </section>

    <section class="sec" style="padding-bottom:clamp(5rem,9vw,8rem)">${O()}
      <div class="container">
        <div class="row g-3 dest-nav">
          <div class="col-md-6"><a class="dn" href="destino.html?id=${anterior.id}"><i class="bi bi-arrow-left"></i><span><small>Anterior</small>${anterior.nombreCorto}</span></a></div>
          <div class="col-md-6"><a class="dn der" href="destino.html?id=${siguiente.id}"><span><small>Siguiente</small>${siguiente.nombreCorto}</span><i class="bi bi-arrow-right"></i></a></div>
        </div>
        <div class="cta-final reveal zoom mt-5">
          <svg class="cta-sol" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="#C8963E" opacity=".18"/><circle cx="100" cy="100" r="62" fill="#E2B35C" opacity=".9"/></svg>
          <span class="eyebrow justify-content-center" style="color:var(--ocre)">Tu próxima aventura</span>
          <h2 class="mt-3">¿Te animas a ir a <em>${d.nombreCorto}</em>?</h2>
          <p class="lead-s mx-auto my-4" style="color:rgba(245,239,226,.82)">Cuéntanos tus fechas y te ayudamos a armar el plan completo.</p>
          <div class="d-flex flex-wrap justify-content-center gap-3"><a class="btn-cta btn-oro" href="contacto.html?destino=${d.id}">Planear este viaje <i class="bi bi-arrow-right"></i></a><a class="btn-ghost" href="destinos.html">Ver más destinos</a></div>
          ${hormigas()}<svg class="cta-montes" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200 V128 L110 76 L230 136 L370 44 L510 146 L650 86 L790 156 L950 52 L1110 138 L1250 72 L1440 148 V200Z"/><path opacity=".55" d="M0 200 V160 L170 110 L330 166 L520 98 L700 170 L880 120 L1060 172 L1240 112 L1440 168 V200Z"/></svg>
        </div>
      </div>
    </section>`;
  }

  mapa(d) {
    if (!window.L || !$("#miniMapa").length) return;
    const mapa = L.map("miniMapa", { scrollWheelZoom: false }).setView([d.lat, d.lon], 10);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 18, attribution: "Tiles © Esri — Esri, HERE, Garmin, OpenStreetMap contributors" }).addTo(mapa);
    L.circleMarker([d.lat, d.lon], { radius: 12, color: "#fff", weight: 3, fillColor: d.colorPrincipal, fillOpacity: 1 })
      .addTo(mapa).bindTooltip(d.nombreCorto, { permanent: true, direction: "top", offset: [0, -12], className: "mini-tip" });
    mapa.once("focus", () => mapa.scrollWheelZoom.enable());
  }

  async clima(d) {
    try {
      const c = await ClimaService.obtener(d);
      $("#fichaClima").hide().html(`
        <div class="clima-ahora">
          <i class="bi ${c.actual.icono}"></i>
          <div><div class="grados">${c.actual.temp}°C</div><div>${c.actual.texto}</div></div>
          <ul><li><i class="bi bi-thermometer-half"></i> Sensación ${c.actual.sensacion}°</li><li><i class="bi bi-droplet"></i> Humedad ${c.actual.humedad}%</li><li><i class="bi bi-wind"></i> Viento ${c.actual.viento} km/h</li></ul>
        </div>
        <h6 class="ficha-sub">Próximos 5 días</h6>
        <div class="pronostico">${ClimaService.pronosticoHTML(c)}</div>`).fadeIn(400);
    } catch (e) {
      $("#fichaClima").html(`<div class="alert alert-warning mb-0"><i class="bi bi-wifi-off"></i> No se pudo obtener el clima en este momento.</div>`);
    }
  }
}


/* ---------- Arranque: cada página tiene su clase, se elige con data-page del <body> ---------- */

$(function () {
  Efectos.init();
  const paginas = { inicio: PaginaInicio, destinos: PaginaDestinos, contacto: PaginaContacto, multimedia: PaginaMultimedia, destino: PaginaDestino };
  const Pagina = paginas[$("body").data("page")];
  if (Pagina) new Pagina().iniciar();
});
