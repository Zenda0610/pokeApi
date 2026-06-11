const API_BASE = 'https://pokeapi.co/api/v2';

// Elementos del DOM
const btnPokemons = document.getElementById('btnPokemons');
const btnDetalle = document.getElementById('btnDetalle');
const btnHabilidades = document.getElementById('btnHabilidades');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const results = document.getElementById('results');

// Event Listeners
btnPokemons.addEventListener('click', listarPokemons);
btnDetalle.addEventListener('click', verDetallePokemon);
btnHabilidades.addEventListener('click', verHabilidades);

// ACCIÓN 1: Listar los primeros pokémons
async function listarPokemons() {
    mostrarCarga();
    try {
        const response = await fetch(`${API_BASE}/pokemon?limit=10&offset=0`);
        if (!response.ok) throw new Error('Error en la solicitud');
        
        const data = await response.json();
        
        let html = '<div class="section-title">⚡ Primeros 10 Pokémons</div>';
        
        // Obtener más detalles de cada pokémon
        for (let pokemon of data.results) {
            const pokemonData = await fetch(pokemon.url).then(r => r.json());
            const imagen = pokemonData.sprites.other['official-artwork'].front_default;
            const tipos = pokemonData.types.map(t => t.type.name).join(', ');
            
            html += `
                <div class="pokemon-card">
                    <div class="pokemon-name">${pokemon.name}</div>
                    <div class="pokemon-type">${tipos}</div>
                    <img src="${imagen}" alt="${pokemon.name}" class="pokemon-img" onerror="this.style.display='none'">
                    <div class="pokemon-stats">
                        <div class="stat-row">
                            <span class="stat-label">Altura:</span>
                            <span class="stat-value">${pokemonData.height / 10} m</span>
                        </div>
                        <div class="stat-row">
                            <span class="stat-label">Peso:</span>
                            <span class="stat-value">${pokemonData.weight / 10} kg</span>
                        </div>
                    </div>
                </div>
            `;
        }
        
        mostrarResultados(html);
    } catch (err) {
        mostrarError('Error al cargar los pokémons: ' + err.message);
    }
}

// ACCIÓN 2: Ver detalles completos de un pokémon (Pikachu)
async function verDetallePokemon() {
    mostrarCarga();
    try {
        const response = await fetch(`${API_BASE}/pokemon/pikachu`);
        if (!response.ok) throw new Error('Error en la solicitud');
        
        const pokemon = await response.json();
        const imagen = pokemon.sprites.other['official-artwork'].front_default;
        const tipos = pokemon.types.map(t => t.type.name).join(', ');
        
        let html = `
            <div class="section-title">⚡ Detalles Completos de ${pokemon.name.toUpperCase()}</div>
            <div class="detail-card">
                <div class="detail-header">
                    <div class="detail-image">
                        <img src="${imagen}" alt="${pokemon.name}">
                    </div>
                    <div class="detail-info">
                        <h2>${pokemon.name}</h2>
                        <div class="pokemon-type">${tipos}</div>
                        <div class="pokemon-stats">
                            <div class="stat-row">
                                <span class="stat-label">ID:</span>
                                <span class="stat-value">#${pokemon.id}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Altura:</span>
                                <span class="stat-value">${pokemon.height / 10} m</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Peso:</span>
                                <span class="stat-value">${pokemon.weight / 10} kg</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Experiencia Base:</span>
                                <span class="stat-value">${pokemon.base_experience}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div style="margin-top: 20px;">
                    <h3 style="color: #ff6b6b; margin-bottom: 10px;">⚔️ Stats Base:</h3>
                    ${pokemon.stats.map(stat => `
                        <div class="stat-row">
                            <span class="stat-label" style="text-transform: capitalize;">${stat.stat.name}:</span>
                            <span class="stat-value">${stat.base_stat}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        mostrarResultados(html);
    } catch (err) {
        mostrarError('Error al cargar el detalle: ' + err.message);
    }
}

// ACCIÓN 3: Ver habilidades de un pokémon
async function verHabilidades() {
    mostrarCarga();
    try {
        const response = await fetch(`${API_BASE}/pokemon/pikachu`);
        if (!response.ok) throw new Error('Error en la solicitud');
        
        const pokemon = await response.json();
        
        let html = `<div class="section-title">💪 Habilidades de ${pokemon.name.toUpperCase()}</div>`;
        
        // Obtener detalles de cada habilidad
        for (let abilityObj of pokemon.abilities) {
            const abilityResponse = await fetch(abilityObj.ability.url);
            const abilityData = await abilityResponse.json();
            
            // Obtener descripción en español o en inglés
            let descripcion = 'Sin descripción';
            const descEn = abilityData.effect_entries.find(e => e.language.name === 'en');
            if (descEn) {
                descripcion = descEn.effect;
            }
            
            html += `
                <div class="ability-item">
                    <div class="ability-name">🎯 ${abilityObj.ability.name}</div>
                    <div class="ability-desc">${descripcion}</div>
                    <div style="margin-top: 8px; font-size: 0.85em; color: #999;">
                        ${abilityObj.is_hidden ? '🔒 Habilidad Oculta' : '✓ Habilidad Normal'}
                    </div>
                </div>
            `;
        }
        
        mostrarResultados(html);
    } catch (err) {
        mostrarError('Error al cargar las habilidades: ' + err.message);
    }
}

// Funciones auxiliares
function mostrarCarga() {
    loading.classList.add('show');
    error.classList.remove('show');
    results.innerHTML = '';
}

function mostrarResultados(html) {
    loading.classList.remove('show');
    error.classList.remove('show');
    results.innerHTML = html;
}

function mostrarError(mensaje) {
    loading.classList.remove('show');
    error.classList.add('show');
    error.textContent = mensaje;
    results.innerHTML = '';
}
