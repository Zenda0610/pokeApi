/**
 * PokéDex Explorer - Consumo de PokéAPI
 * Implementación optimizada con cargas concurrentes (Promise.all) y búsqueda dinámica.
 */

const API_BASE = 'https://pokeapi.co/api/v2';

// Elementos del DOM (compatibles con navegador)
let btnPokemons, btnDetalle, btnHabilidades, loading, error, results, searchForm, inputSearch;

if (typeof document !== 'undefined') {
    btnPokemons = document.getElementById('btnPokemons');
    btnDetalle = document.getElementById('btnDetalle');
    btnHabilidades = document.getElementById('btnHabilidades');
    loading = document.getElementById('loading');
    error = document.getElementById('error');
    results = document.getElementById('results');
    searchForm = document.getElementById('searchForm');
    inputSearch = document.getElementById('inputSearch');

    // Event Listeners (preserva las acciones solicitadas)
    if (btnPokemons) btnPokemons.addEventListener('click', () => listarPokemons(12));
    if (btnDetalle) btnDetalle.addEventListener('click', () => verDetallePokemon('pikachu'));
    if (btnHabilidades) btnHabilidades.addEventListener('click', () => verHabilidades('pikachu'));

    // Búsqueda interactiva
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const query = inputSearch ? inputSearch.value.trim().toLowerCase() : '';
            if (query) {
                verDetallePokemon(query);
            } else {
                mostrarError('Por favor ingresa un nombre o número de Pokédex.');
            }
        });
    }
}

/**
 * Genera el badge HTML para un tipo de Pokémon.
 */
function generarBadgeTipo(tipo) {
    const tipoNormalizado = (tipo || 'normal').toLowerCase();
    return `<span class="pokemon-type-badge type-${tipoNormalizado}">${tipoNormalizado}</span>`;
}

/**
 * Normaliza nombres de estadísticas de la API para visualización concisa.
 */
function normalizarStat(statName) {
    const mapa = {
        'hp': 'HP',
        'attack': 'Ataque',
        'defense': 'Defensa',
        'special-attack': 'Atq. Esp.',
        'special-defense': 'Def. Esp.',
        'speed': 'Velocidad'
    };
    return mapa[statName] || statName;
}

/**
 * ACCIÓN 1: Listar Pokémon con llamadas concurrentes (evita cascada N+1).
 */
async function listarPokemons(limit = 12) {
    mostrarCarga('Cargando Pokédex...');
    try {
        const response = await fetch(`${API_BASE}/pokemon?limit=${limit}&offset=0`);
        if (!response.ok) throw new Error(`Error en API (${response.status})`);

        const data = await response.json();

        // Optimización clave: Peticiones concurrentes con Promise.all
        const listaDetalles = await Promise.all(
            data.results.map(async (pokemon) => {
                const res = await fetch(pokemon.url);
                if (!res.ok) return null;
                return res.json();
            })
        );

        let cardsHtml = '';
        for (const pokemonData of listaDetalles) {
            if (!pokemonData) continue;
            const imagen = pokemonData.sprites?.other?.['official-artwork']?.front_default 
                || pokemonData.sprites?.front_default 
                || '';
            const tiposHtml = (pokemonData.types || [])
                .map(t => generarBadgeTipo(t.type.name))
                .join('');

            cardsHtml += `
                <div class="pokemon-card" onclick="verDetallePokemon('${pokemonData.id}')" title="Clic para ver detalle de ${pokemonData.name}">
                    <span class="pokemon-id-tag">#${String(pokemonData.id).padStart(3, '0')}</span>
                    <img src="${imagen}" alt="${pokemonData.name}" class="pokemon-img" loading="lazy" onerror="this.src='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonData.id}.png'">
                    <div class="pokemon-name">${pokemonData.name}</div>
                    <div class="type-badge-container">${tiposHtml}</div>
                    <div class="pokemon-stats">
                        <div class="stat-row">
                            <span class="stat-label">Altura:</span>
                            <span class="stat-value">${(pokemonData.height / 10).toFixed(1)} m</span>
                        </div>
                        <div class="stat-row">
                            <span class="stat-label">Peso:</span>
                            <span class="stat-value">${(pokemonData.weight / 10).toFixed(1)} kg</span>
                        </div>
                    </div>
                </div>
            `;
        }

        const htmlFinal = `
            <div class="section-title">
                <span>⚡ Primeros ${limit} Pokémon</span>
                <span style="font-size: 0.8rem; color: #64748b; font-weight: normal;">(Haz clic en una tarjeta para inspeccionarla)</span>
            </div>
            <div class="pokemon-grid">
                ${cardsHtml}
            </div>
        `;

        mostrarResultados(htmlFinal);
    } catch (err) {
        mostrarError(`Error al cargar el listado de Pokémon: ${err.message}`);
    }
}

/**
 * ACCIÓN 2: Ver ficha detallada completa de un Pokémon (Pikachu u otro).
 */
async function verDetallePokemon(identificador = 'pikachu') {
    mostrarCarga(`Consultando datos de ${identificador}...`);
    try {
        const response = await fetch(`${API_BASE}/pokemon/${encodeURIComponent(identificador).toLowerCase()}`);
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error(`Pokémon "${identificador}" no encontrado. Verifica el nombre o ID.`);
            }
            throw new Error(`Error en API (${response.status})`);
        }

        const pokemon = await response.json();
        const imagen = pokemon.sprites?.other?.['official-artwork']?.front_default 
            || pokemon.sprites?.front_default 
            || '';
        const tiposHtml = (pokemon.types || [])
            .map(t => generarBadgeTipo(t.type.name))
            .join('');

        const statsHtml = (pokemon.stats || []).map(stat => {
            const porcentaje = Math.min(100, Math.round((stat.base_stat / 255) * 100));
            return `
                <div class="stat-bar-wrapper">
                    <div class="stat-bar-header">
                        <span>${normalizarStat(stat.stat.name)}</span>
                        <span>${stat.base_stat}</span>
                    </div>
                    <div class="stat-bar-bg">
                        <div class="stat-bar-fill" style="width: ${porcentaje}%"></div>
                    </div>
                </div>
            `;
        }).join('');

        const html = `
            <div class="section-title">
                <span>⚡ Ficha Técnica: #${String(pokemon.id).padStart(3, '0')} ${pokemon.name.toUpperCase()}</span>
                <button class="btn btn-tertiary" style="padding: 6px 12px; font-size: 0.8rem;" onclick="verHabilidades('${pokemon.id}')">
                    Ver Habilidades
                </button>
            </div>
            <div class="detail-card">
                <div class="detail-header">
                    <div class="detail-image">
                        <img src="${imagen}" alt="${pokemon.name}">
                    </div>
                    <div class="detail-info">
                        <h2>${pokemon.name}</h2>
                        <div class="type-badge-container">${tiposHtml}</div>
                        <div class="pokemon-stats" style="border: none; padding-top: 0;">
                            <div class="stat-row">
                                <span class="stat-label">Número de Pokédex:</span>
                                <span class="stat-value">#${pokemon.id}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Altura:</span>
                                <span class="stat-value">${(pokemon.height / 10).toFixed(1)} m</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Peso:</span>
                                <span class="stat-value">${(pokemon.weight / 10).toFixed(1)} kg</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Experiencia Base:</span>
                                <span class="stat-value">${pokemon.base_experience ?? 'N/A'} XP</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="stat-meter-container">
                    <h3 style="font-size: 1rem; color: #1e293b; margin-bottom: 12px;">⚔️ Estadísticas Base</h3>
                    ${statsHtml}
                </div>
            </div>
        `;

        mostrarResultados(html);
    } catch (err) {
        mostrarError(`Error al cargar detalles: ${err.message}`);
    }
}

/**
 * ACCIÓN 3: Ver habilidades de un Pokémon con descripciones en español/inglés.
 */
async function verHabilidades(identificador = 'pikachu') {
    mostrarCarga(`Cargando habilidades de ${identificador}...`);
    try {
        const response = await fetch(`${API_BASE}/pokemon/${encodeURIComponent(identificador).toLowerCase()}`);
        if (!response.ok) throw new Error(`Pokémon no encontrado (${response.status})`);

        const pokemon = await response.json();
        
        // Peticiones concurrentes para consultar las URLs de cada habilidad
        const habilidadesDetalle = await Promise.all(
            pokemon.abilities.map(async (abilityObj) => {
                try {
                    const res = await fetch(abilityObj.ability.url);
                    const abilityData = await res.json();
                    
                    // Buscar descripción en español, de lo contrario en inglés
                    const descEs = abilityData.effect_entries?.find(e => e.language.name === 'es');
                    const descEn = abilityData.effect_entries?.find(e => e.language.name === 'en');
                    const flavorEs = abilityData.flavor_text_entries?.find(e => e.language.name === 'es');
                    
                    const descripcion = descEs?.effect || flavorEs?.flavor_text || descEn?.effect || 'Descripción no disponible.';
                    return {
                        nombre: abilityObj.ability.name,
                        esOculta: abilityObj.is_hidden,
                        descripcion
                    };
                } catch {
                    return {
                        nombre: abilityObj.ability.name,
                        esOculta: abilityObj.is_hidden,
                        descripcion: 'No se pudo cargar la descripción de la habilidad.'
                    };
                }
            })
        );

        let itemsHtml = '';
        for (const hab of habilidadesDetalle) {
            itemsHtml += `
                <div class="ability-item">
                    <div class="ability-name">
                        <span>🎯 ${hab.nombre.replace('-', ' ')}</span>
                    </div>
                    <div class="ability-desc">${hab.descripcion}</div>
                    <div class="ability-tag">
                        ${hab.esOculta ? '🔒 Habilidad Oculta' : '✓ Habilidad Común'}
                    </div>
                </div>
            `;
        }

        const html = `
            <div class="section-title">
                <span>💪 Habilidades de ${pokemon.name.toUpperCase()}</span>
                <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem;" onclick="verDetallePokemon('${pokemon.id}')">
                    Ver Ficha Técnica
                </button>
            </div>
            ${itemsHtml}
        `;

        mostrarResultados(html);
    } catch (err) {
        mostrarError(`Error al cargar las habilidades: ${err.message}`);
    }
}

// Helpers de interfaz
function mostrarCarga(texto = 'Consultando PokéAPI...') {
    if (!loading) return;
    loading.querySelector('span').textContent = texto;
    loading.classList.add('show');
    if (error) error.classList.remove('show');
    if (results) results.innerHTML = '';
}

function mostrarResultados(html) {
    if (!loading || !error || !results) return;
    loading.classList.remove('show');
    error.classList.remove('show');
    results.innerHTML = html;
}

function mostrarError(mensaje) {
    if (!loading || !error || !results) return;
    loading.classList.remove('show');
    error.classList.add('show');
    error.textContent = mensaje;
    results.innerHTML = '';
}

// Exportación para entornos Node.js / pruebas automatizadas
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        API_BASE,
        generarBadgeTipo,
        normalizarStat
    };
}
