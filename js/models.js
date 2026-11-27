"use strict";

// Un destino turístico con sus datos y la forma de dibujar sus tarjetas
class Destino {
  static TIEMPO_RANGO = { dia: 1, finde: 2, largo: 3 };
  static TIEMPO_TEXTO = { dia: "1 día", finde: "Fin de semana", largo: "3+ días" };
  static DIFICULTAD_NIVEL = { Baja: 1, Media: 2, Alta: 3 };

  constructor(datos, categorias) {
    Object.assign(this, datos);
    this.categoriaInfo = categorias[datos.categoria];
    this.nombreCorto = datos.corto || datos.nombre;
  }

  // Qué tan claro es un color (0 negro, 1 blanco)
  static luminancia(hex) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  // Primer color de la paleta lo bastante oscuro para usarlo como acento
  get colorPrincipal() {
    const oscuro = this.paleta.find(p => Destino.luminancia(p.hex) < 0.35);
    return oscuro ? oscuro.hex : "#142838";
  }
  get nivelDificultad() { return Destino.DIFICULTAD_NIVEL[this.dificultad] || 1; }
  get tiempoTexto() { return Destino.TIEMPO_TEXTO[this.tiempo]; }

  imagen() {
    return `<img src="img/thumb/${this.img}.webp"
      srcset="img/thumb/${this.img}.webp 960w, img/${this.img}.webp 2400w"
      sizes="(max-width: 768px) 100vw, 400px" loading="lazy"
      alt="Paisaje de ${this.nombre}, Santander" width="960" height="640">`;
  }

  // ¿Cumple todos los filtros activos? (se ignora el texto sin tildes ni mayúsculas)
  coincide(f) {
    if (f.categoria && f.categoria !== "todas" && this.categoria !== f.categoria) return false;
    if (f.provincia && this.provincia !== f.provincia) return false;
    if (f.plan && !this.plan.includes(f.plan)) return false;
    if (f.presupuesto && this.presupuesto > Number(f.presupuesto)) return false;
    if (f.tiempo && Destino.TIEMPO_RANGO[this.tiempo] > Destino.TIEMPO_RANGO[f.tiempo]) return false;
    if (f.dificultad && this.dificultad !== f.dificultad) return false;
    if (f.texto) {
      const t = f.texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
      const pajar = [this.nombre, this.resumen, this.provincia, ...this.actividades]
        .join(" ").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
      if (!pajar.includes(t)) return false;
    }
    return true;
  }

  // Tarjeta vertical del carrusel de la portada
  slideHTML() {
    return `<button class="slide-card" data-ficha="${this.id}" aria-label="Ver ficha de ${this.nombreCorto}">
      <img src="img/thumb/${this.img}.webp" srcset="img/thumb/${this.img}.webp 960w, img/${this.img}.webp 2400w" sizes="340px" alt="Paisaje de ${this.nombre}">
      <div class="slide-info"><small>${this.provincia}</small><h3>${this.nombreCorto}</h3><p>${this.resumen}</p><span class="mas">Ver ficha <i class="bi bi-arrow-right"></i></span></div></button>`;
  }

  // Tarjeta de la lista de destinos
  tarjetaHTML(divisa) {
    const [, c2, c3] = this.paleta.map(p => p.hex);
    const c1 = this.colorPrincipal;
    const puntos = [1, 2, 3].map(n => `<span class="${n <= this.nivelDificultad ? "on" : ""}"></span>`).join("");
    return `
      <article class="dest-card" style="--c1:${c1};--c2:${c2};--c3:${c3}" data-id="${this.id}">
        <div class="dest-img">
          ${this.imagen()}
          <span class="chip-cat">${{ aventura: "Aventura", patrimonio: "Patrimonio", naturaleza: "Naturaleza" }[this.categoria]}</span>
          <span class="chip-clima"><i class="bi bi-thermometer-half"></i> ${this.temp}</span>
          <span class="chip-prov"><i class="bi bi-geo-alt-fill"></i> ${this.provincia}</span>
        </div>
        <div class="dest-body">
          <h3>${this.nombreCorto}</h3>
          <p>${this.resumen}</p>
          <div class="dest-meta">
            <span><i class="bi bi-clock"></i>${this.tiempoTexto}</span>
            <span><i class="bi bi-signpost-2"></i>${this.desdeBucaramanga.replace("≈ ", "").split(" por")[0].split(" vía")[0]}</span>
            <span title="Dificultad ${this.dificultad}"><i class="bi bi-activity"></i><span class="dificultad">${puntos}</span></span>
          </div>
          <div class="dest-foot">
            <div class="precio"><small>Desde</small><strong>${divisa.formatear(this.precioCop)}</strong></div>
            <button class="btn-ficha" data-ficha="${this.id}" aria-label="Ver ficha de ${this.nombreCorto}">Ver ficha <i class="bi bi-arrow-right"></i></button>
          </div>
        </div>
      </article>`;
  }
}

// Lista de destinos con búsquedas y filtros
class Catalogo {
  constructor(destinos) { this.destinos = destinos; }
  porId(id) { return this.destinos.find(d => d.id === id); }
  filtrar(filtros) { return this.destinos.filter(d => d.coincide(filtros)); }
  get destacados() { return this.destinos.filter(d => d.destacado); }
  get provincias() { return [...new Set(this.destinos.map(d => d.provincia))].sort(); }
}

// Carga los JSON; si el navegador no deja leerlos (archivo abierto con doble clic) usa js/datos-respaldo.js
class Repositorio {
  static async json(url) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`No se pudo cargar ${url} (${r.status})`);
      return await r.json();
    } catch (e) {
      if (window.DATOS_RESPALDO && window.DATOS_RESPALDO[url]) return window.DATOS_RESPALDO[url];
      throw e;
    }
  }
  static async cargarCatalogo() {
    const data = await Repositorio.json("data/destinos.json");
    return {
      categorias: data.categorias,
      catalogo: new Catalogo(data.destinos.map(d => new Destino(d, data.categorias)))
    };
  }
  static cargarExtras() { return Repositorio.json("data/extras.json"); }
}
