/**
 * Pruebas unitarias e integración para estándares AAIF 2026-2027:
 *  - Agent Skills Open Standard (agentskills.io / AAIF)
 *  - A2A v1.0 Agent Card (/.well-known/agent-card.json)
 *  - Comandos CLI `skills` y `card`
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const {
  parseSkillFrontmatter,
  validateSkillDirectory,
  validateSkills,
  generateAgentCard,
  validateAgentCard
} = require('../lib/standards/StandardsValidator');

const REPO_ROOT = path.resolve(__dirname, '..');
const CLI_PATH = path.join(REPO_ROOT, 'bin', 'cli.js');

describe('Estándar Abierto Agent Skills (agentskills.io / AAIF)', () => {
  it('parsea frontmatter YAML con campos escalares y mapa metadata', () => {
    const sample = [
      '---',
      'name: mi-skill',
      'description: "Trigger: prueba. Descripción de prueba."',
      'license: MIT',
      'compatibility: "Node >= 16"',
      'allowed-tools: "read_file run_command"',
      'metadata:',
      '  author: BeLc3bU',
      '  version: "1.0"',
      '---',
      '',
      '# Contenido'
    ].join('\n');

    const parsed = parseSkillFrontmatter(sample);
    assert.equal(parsed.valid, true);
    assert.equal(parsed.frontmatter.name, 'mi-skill');
    assert.equal(parsed.frontmatter.license, 'MIT');
    assert.equal(parsed.frontmatter['allowed-tools'], 'read_file run_command');
    assert.equal(parsed.frontmatter.metadata.author, 'BeLc3bU');
    assert.equal(parsed.frontmatter.metadata.version, '1.0');
  });

  it('rechaza skills cuyo name no coincide con el directorio o usa campos propietarios', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aaif-skill-'));
    const skillDir = path.join(tmpDir, 'valid-dir');
    fs.mkdirSync(skillDir);
    fs.writeFileSync(
      path.join(skillDir, 'SKILL.md'),
      [
        '---',
        'name: Otro-Nombre',
        'description: "Descripción"',
        'custom_field: no-permitido',
        '---',
        '# Test'
      ].join('\n')
    );

    const res = validateSkillDirectory(skillDir);
    assert.equal(res.valid, false);
    assert.ok(res.errors.some(e => e.includes('no estándar')));
    assert.ok(res.errors.some(e => e.includes('kebab-case')));
    assert.ok(res.errors.some(e => e.includes('directorio padre')));

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('valida todas las skills reales del repositorio y su sincronización con .agents/skills/', () => {
    const res = validateSkills(REPO_ROOT);
    assert.equal(res.valid, true, `Errores detectados: ${res.errors.join('; ')}`);
    assert.equal(res.warnings.length, 0, `Advertencias detectadas: ${res.warnings.join('; ')}`);
    assert.ok(res.skills.length >= 7);
  });
});

describe('Estándar A2A v1.0 Agent Card (AAIF)', () => {
  it('genera una Agent Card A2A v1.0 consistente desde .agents/registry.json', () => {
    const card = generateAgentCard(REPO_ROOT);
    assert.equal(card.protocolVersion, '1.0');
    assert.equal(card.governance.humanApprovalRequiredForMerge, true);
    assert.equal(card.governance.boundedReview, true);
    assert.equal(card.skills.length, 7);
    assert.equal(card.supportedInterfaces[0].protocolBinding, 'JSONRPC');
  });

  it('valida .well-known/agent-card.json del repositorio sin errores', () => {
    const res = validateAgentCard(REPO_ROOT);
    assert.equal(res.valid, true, `Errores detectados: ${res.errors.join('; ')}`);
    assert.equal(res.card.protocolVersion, '1.0');
  });

  it('rechaza una Agent Card con protocolVersion o protocolBinding inválidos', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aaif-card-'));
    fs.mkdirSync(path.join(tmpDir, '.well-known'));
    fs.writeFileSync(
      path.join(tmpDir, '.well-known', 'agent-card.json'),
      JSON.stringify({
        name: 'test-agent',
        description: 'Agente de prueba',
        version: '1.0.0',
        protocolVersion: '0.2',
        url: 'ftp://invalid-scheme',
        capabilities: {},
        defaultInputModes: ['text/plain'],
        defaultOutputModes: ['text/plain'],
        supportedInterfaces: [
          { url: 'https://example.com/a2a', protocolBinding: 'SOAP', protocolVersion: '0.2' }
        ],
        skills: [{ id: 'Bad_ID', name: 'Test', description: 'Desc', tags: ['test'] }]
      })
    );

    const res = validateAgentCard(tmpDir);
    assert.equal(res.valid, false);
    assert.ok(res.errors.some(e => e.includes('protocolVersion')));
    assert.ok(res.errors.some(e => e.includes('protocolBinding')));
    assert.ok(res.errors.some(e => e.includes('kebab-case')));

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });
});

describe('Comandos CLI AAIF (skills y card)', () => {
  it('ejecuta `node bin/cli.js skills validate` y `skills list` con exit code 0', () => {
    const outVal = execFileSync(process.execPath, [CLI_PATH, 'skills', 'validate'], {
      cwd: REPO_ROOT,
      encoding: 'utf8'
    });
    assert.match(outVal, /Estándar Agent Skills válido/);

    const outList = execFileSync(process.execPath, [CLI_PATH, 'skills', 'list'], {
      cwd: REPO_ROOT,
      encoding: 'utf8'
    });
    assert.match(outList, /speckit-odd/);
  });

  it('ejecuta `node bin/cli.js card validate` con exit code 0', () => {
    const out = execFileSync(process.execPath, [CLI_PATH, 'card', 'validate'], {
      cwd: REPO_ROOT,
      encoding: 'utf8'
    });
    assert.match(out, /Agent Card A2A v1\.0 válida/);
  });
});
