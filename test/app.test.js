const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const {
    API_BASE,
    generarBadgeTipo,
    normalizarStat
} = require('../app.js');

test('Configuración de PokéAPI', () => {
    assert.strictEqual(API_BASE, 'https://pokeapi.co/api/v2');
});

test('generarBadgeTipo formatea correctamente las clases CSS', () => {
    const electricBadge = generarBadgeTipo('electric');
    assert.ok(electricBadge.includes('type-electric'));
    assert.ok(electricBadge.includes('electric'));

    const fireBadge = generarBadgeTipo('FIRE');
    assert.ok(fireBadge.includes('type-fire'));

    const fallbackBadge = generarBadgeTipo(null);
    assert.ok(fallbackBadge.includes('type-normal'));
});

test('normalizarStat traduce las estadísticas clave a etiquetas legibles', () => {
    assert.strictEqual(normalizarStat('hp'), 'HP');
    assert.strictEqual(normalizarStat('attack'), 'Ataque');
    assert.strictEqual(normalizarStat('defense'), 'Defensa');
    assert.strictEqual(normalizarStat('special-attack'), 'Atq. Esp.');
    assert.strictEqual(normalizarStat('special-defense'), 'Def. Esp.');
    assert.strictEqual(normalizarStat('speed'), 'Velocidad');
    assert.strictEqual(normalizarStat('desconocido'), 'desconocido');
});

test('Integridad de archivos HTML y CSS', () => {
    const htmlPath = path.join(__dirname, '../index.html');
    const cssPath = path.join(__dirname, '../style.css');

    assert.ok(fs.existsSync(htmlPath), 'index.html debe existir');
    assert.ok(fs.existsSync(cssPath), 'style.css debe existir');

    const htmlContent = fs.readFileSync(htmlPath, 'utf8');
    assert.ok(htmlContent.includes('id="btnPokemons"'), 'Debe incluir btnPokemons');
    assert.ok(htmlContent.includes('id="btnDetalle"'), 'Debe incluir btnDetalle');
    assert.ok(htmlContent.includes('id="btnHabilidades"'), 'Debe incluir btnHabilidades');
    assert.ok(htmlContent.includes('id="results"'), 'Debe incluir contenedor results');
});
