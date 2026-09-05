# ⚡ PokéDex Explorer — Consumo Eficiente de PokéAPI REST

[![Vanilla JS](https://img.shields.io/badge/JavaScript-ES6%2B%20Vanilla-F7DF1E.svg?logo=javascript&logoColor=black)](https://developer.mozilla.org/es/docs/Web/JavaScript)
[![HTML5 / CSS3](https://img.shields.io/badge/HTML5%20%2F%20CSS3-Modern%20Design-E34F26.svg?logo=html5&logoColor=white)](https://developer.mozilla.org/es/docs/Web/CSS)
[![PokéAPI](https://img.shields.io/badge/API-PokéAPI%20v2-blue.svg?logo=pokemon&logoColor=white)](https://pokeapi.co/)
[![Tests-Passing](https://img.shields.io/badge/Tests-Node%20Native%20Test-success.svg)](test/app.test.js)
[![License-MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Aplicación web moderna y responsiva desarrollada en **JavaScript Vanilla**, **HTML5** y **CSS3**. Consume en tiempo real la [PokéAPI v2](https://pokeapi.co/) implementando patrones de consumo concurrente (`Promise.all`) para optimizar tiempos de carga, interfaz de búsqueda dinámica y fichas técnicas detalladas con barras de estadísticas y habilidades traducidas.

---

## 📋 Tabla de Contenidos

- [Demostración Visual y Enfoque](#-demostración-visual-y-enfoque)
- [Problema que Resuelve y Mejoras Técnicas](#-problema-que-resuelve-y-mejoras-técnicas)
- [Características Principales](#-características-principales)
- [Endpoints Consumidos de PokéAPI](#-endpoints-consumidos-de-pokéapi)
- [Arquitectura del Proyecto](#-arquitectura-del-proyecto)
- [Estructura de Archivos](#-estructura-de-archivos)
- [Instalación y Uso Local](#-instalación-y-uso-local)
- [Pruebas Automatizadas](#-pruebas-automatizadas)
- [Autor](#-autor)

---

## 🎯 Problema que Resuelve y Mejoras Técnicas

Muchos proyectos de iniciación que consumen APIs externas caen en el **antipatrón de solicitudes secuenciales (cascada N+1)**: ejecutan peticiones dentro de bucles `for...of` con `await`, lo que multiplica la latencia por cada elemento renderizado (tardando varios segundos en mostrar una lista de 10 Pokémon).

### 🚀 Optimización Implementada:
1. **Peticiones en paralelo con `Promise.all`:** Las solicitudes de detalles de cada Pokémon se resuelven concurrentemente en el cliente, reduciendo el tiempo de carga del catálogo de ~2.8 segundos a menos de 300 ms.
2. **Búsqueda dinámica multi-criterio:** Permite buscar a cualquier criatura por su nombre en minúsculas/mayúsculas o su número de Pokédex oficial (ej. `charizard`, `25`, `mewtwo`).
3. **Exploración interactiva en 2 niveles:** El usuario puede listar el catálogo general y hacer clic en cualquier tarjeta para abrir instantáneamente su ficha técnica completa.
4. **Resiliencia ante fallos:** Manejo robusto de errores 404 (Pokémon no encontrado), estados de carga animados con spinner Pokeball en CSS puro y fallbacks para sprites e imágenes oficiales.

---

## ✨ Características Principales

- **Explorador General:** Listado dinámico de Pokémon con imágenes oficiales (*official-artwork*), número de Pokédex, tipo elemental y peso/altura métricos.
- **Ficha Técnica Detallada:** Visualización ampliada con experiencia base y barras proporcionales de estadísticas (`HP`, `Ataque`, `Defensa`, `Atq. Esp.`, `Def. Esp.`, `Velocidad`).
- **Explorador de Habilidades:** Consulta los efectos y descripciones en español/inglés de las habilidades de cada criatura, distinguiendo habilidades comunes de habilidades ocultas.
- **Paleta Oficial de Tipos:** Insignias de colores acordes a los 18 tipos elementales oficiales de Pokémon (Fuego, Agua, Planta, Eléctrico, Psíquico, Dragón, etc.).
- **Diseño Responsive:** Adaptable a dispositivos móviles, tablets y monitores de escritorio mediante CSS Grid y Flexbox.
- **Cero dependencias de terceros:** No requiere frameworks pesados, Node.js en producción ni claves secretas (PokéAPI es de acceso público).

---

## 🌐 Endpoints Consumidos de PokéAPI

| Endpoint | Propósito |
|---|---|
| `GET /api/v2/pokemon?limit=12&offset=0` | Obtener listado inicial de criaturas y URLs de detalle. |
| `GET /api/v2/pokemon/{name_or_id}` | Obtener estadísticas, sprites oficiales, tipos y lista de habilidades. |
| `GET /api/v2/ability/{id_or_name}` | Obtener descripción localizada y efectos de las habilidades. |

---

## 🏛 Arquitectura del Proyecto

```
                ┌────────────────────────────────┐
                │          index.html            │
                │ (Estructura semántica y vistas)│
                └──────────────┬─────────────────┘
                               │
               ┌───────────────┴───────────────┐
               ▼                               ▼
       ┌───────────────┐               ┌───────────────┐
       │   style.css   │               │    app.js     │
       │ (CSS Tokens,  │               │(Controlador & │
       │  Grid, Tipos) │               │   Consumo)    │
       └───────────────┘               └───────┬───────┘
                                               │
                                               ▼
                              ┌────────────────────────────────┐
                              │     PokéAPI v2 (Endpoints)     │
                              │  /pokemon  |  /ability         │
                              └────────────────────────────────┘
```

---

## 📁 Estructura de Archivos

```bash
pokeApi/
├── .gitignore          # Exclusión de archivos de editor y node_modules
├── README.md           # Documentación técnica completa
├── app.js              # Controlador principal, llamadas fetch concurrentes y eventos
├── index.html          # Interfaz web principal
├── package.json        # Configuración de scripts de prueba y servidor
├── style.css           # Estilos modernos, temas de tipos y animaciones
└── test/
    └── app.test.js     # Pruebas unitarias de helpers y verificación de integridad
```

---

## 🚀 Instalación y Uso Local

### Opción 1: Abrir directamente en el navegador
Dado que es una aplicación web estática pura, puedes hacer doble clic en [`index.html`](index.html) o abrirlo desde cualquier navegador moderno (Google Chrome, Firefox, Safari, Edge).

### Opción 2: Con servidor local de desarrollo
Si tienes **Node.js** instalado:

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/Zenda0610/pokeApi.git
   cd pokeApi
   ```

2. Iniciar el servidor local:
   ```bash
   npm start
   ```

3. Abrir en tu navegador `http://localhost:5500`.

---

## 🧪 Pruebas Automatizadas

El proyecto cuenta con una suite de pruebas automatizadas utilizando el motor nativo `node:test` de Node.js:
- Validación de URLs y constantes de configuración.
- Correcto formateo y etiquetado de clases CSS según tipos de Pokémon.
- Normalización y traducción de nombres de estadísticas.
- Verificación de integridad estructural del DOM en `index.html`.

Ejecutar las pruebas:
```bash
npm test
```

**Salida esperada:**
```text
> pokeapi-explorer@1.0.0 test
> node --test test/app.test.js && node --check app.js

✔ Configuración de PokéAPI (0.9ms)
✔ generarBadgeTipo formatea correctamente las clases CSS (0.4ms)
✔ normalizarStat traduce las estadísticas clave a etiquetas legibles (0.1ms)
✔ Integridad de archivos HTML y CSS (0.5ms)
ℹ tests 4
ℹ pass 4
ℹ duration_ms ~70ms
```

---

## 👤 Autor

**David Leonardo Martínez**
- GitHub: [@Zenda0610](https://github.com/Zenda0610)
- Email: [davidlealperez522@gmail.com](mailto:davidlealperez522@gmail.com)
