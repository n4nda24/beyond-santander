"use strict";

// Clima actual y pronóstico de 5 días con la API gratuita Open-Meteo (sin clave)
class ClimaService {
  static BASE = "https://api.open-meteo.com/v1/forecast";
  static cache = new Map();

  // Traduce el código del tiempo de Open-Meteo a un ícono y un texto
  static describir(codigo) {
    if (codigo === 0) return { icono: "bi-sun-fill", texto: "Despejado" };
    if ([1, 2].includes(codigo)) return { icono: "bi-cloud-sun-fill", texto: "Parcialmente nublado" };
    if (codigo === 3) return { icono: "bi-cloud-fill", texto: "Nublado" };
    if ([45, 48].includes(codigo)) return { icono: "bi-cloud-fog2-fill", texto: "Niebla" };
    if (codigo >= 51 && codigo <= 57) return { icono: "bi-cloud-drizzle-fill", texto: "Llovizna" };
    if ((codigo >= 61 && codigo <= 67) || (codigo >= 80 && codigo <= 82)) return { icono: "bi-cloud-rain-heavy-fill", texto: "Lluvia" };
    if (codigo >= 71 && codigo <= 77) return { icono: "bi-snow2", texto: "Nieve" };
    if (codigo >= 95) return { icono: "bi-cloud-lightning-rain-fill", texto: "Tormenta eléctrica" };
    return { icono: "bi-cloud-sun", texto: "Variable" };
  }

  // Cada destino se consulta una sola vez por visita
  static async obtener(destino) {
    if (ClimaService.cache.has(destino.id)) return ClimaService.cache.get(destino.id);
    const q = new URLSearchParams({
      latitude: destino.lat, longitude: destino.lon,
      current: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      timezone: "America/Bogota", forecast_days: 5
    });
    const resp = await fetch(`${ClimaService.BASE}?${q}`);
    if (!resp.ok) throw new Error("Open-Meteo no respondió");
    const d = await resp.json();
    const resultado = {
      actual: {
        temp: Math.round(d.current.temperature_2m),
        sensacion: Math.round(d.current.apparent_temperature),
        humedad: d.current.relative_humidity_2m,
        viento: Math.round(d.current.wind_speed_10m),
        ...ClimaService.describir(d.current.weather_code)
      },
      dias: d.daily.time.map((fecha, i) => ({
        fecha,
        max: Math.round(d.daily.temperature_2m_max[i]),
        min: Math.round(d.daily.temperature_2m_min[i]),
        lluvia: d.daily.precipitation_probability_max[i],
        ...ClimaService.describir(d.daily.weather_code[i])
      }))
    };
    ClimaService.cache.set(destino.id, resultado);
    return resultado;
  }

  static pronosticoHTML(clima) {
    return clima.dias.map((d, i) => {
      const nombre = i === 0 ? "Hoy" : new Date(d.fecha + "T12:00:00").toLocaleDateString("es-CO", { weekday: "short" });
      return `<div class="dia-clima" title="${d.texto}">
        <span class="text-capitalize">${nombre}</span><i class="bi ${d.icono}"></i>
        <strong>${d.max}°</strong><span class="opacity-75">${d.min}°</span>
        <div class="small mt-1"><i class="bi bi-droplet-fill" style="font-size:.8rem;display:inline;color:#48CAE4"></i> ${d.lluvia ?? 0}%</div>
      </div>`;
    }).join("");
  }
}

// Conversión de pesos a dólares y euros con ExchangeRate-API
class DivisaService {
  static URL = "https://open.er-api.com/v6/latest/COP";
  // Tasas aproximadas por si la API no responde
  static RESPALDO = { COP: 1, USD: 1 / 4000, EUR: 1 / 4350 };

  constructor() {
    this.tasas = { ...DivisaService.RESPALDO };
    this.moneda = localStorage.getItem("moneda") || "COP";
    this.enVivo = false;
  }

  async cargar() {
    try {
      const r = await fetch(DivisaService.URL);
      const d = await r.json();
      if (d.result === "success") {
        this.tasas = { COP: 1, USD: d.rates.USD, EUR: d.rates.EUR };
        this.enVivo = true;
      }
    } catch (e) { console.warn("Divisas: usando tasas de respaldo", e); }
    return this;
  }

  cambiar(moneda) {
    this.moneda = moneda;
    localStorage.setItem("moneda", moneda);
  }

  formatear(cop) {
    const valor = cop * this.tasas[this.moneda];
    return new Intl.NumberFormat("es-CO", {
      style: "currency", currency: this.moneda,
      maximumFractionDigits: this.moneda === "COP" ? 0 : 2
    }).format(valor);
  }
}
