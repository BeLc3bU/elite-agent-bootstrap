/**
 * StandardsValidator.js — Validación y generación de estándares AAIF (Linux Foundation)
 *
 * Implementa validadores deterministas sin dependencias externas para:
 *  1. Agent Skills Open Standard (agentskills.io / AAIF)
 *  2. Agent2Agent Protocol (A2A) v1.0 Agent Card (/.well-known/agent-card.json)
 */

const fs = require('fs');
const path = require('path');

const SKILL_NAME_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ALLOWED_SKILL_FIELDS = new Set([
  'name',
  'description',
  'license',
  'compatibility',
  'metadata',
  'allowed-tools'
]);
const MAX_SKILL_LINES = 500;
const ALLOWED_A2A_BINDINGS = new Set(['JSONRPC', 'GRPC', 'HTTP+JSON']);

/**
 * Elimina comillas externas simples o dobles de un valor escalar YAML.
 */
function stripYamlQuotes(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

/**
 * Parsea el bloque frontmatter YAML inicial de un archivo SKILL.md.
 * Soporta propiedades escalares y mapas de 1 nivel (como `metadata:`).
 *
 * @param {string} content Contenido completo del archivo SKILL.md
 * @returns {{ valid: boolean, frontmatter: object|null, body: string, totalLines: number, error?: string }}
 */
function parseSkillFrontmatter(content) {
  const normalized = content.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const totalLines = lines.length;

  if (lines[0].trim() !== '---') {
    return {
      valid: false,
      frontmatter: null,
      body: normalized,
      totalLines,
      error: 'SKILL.md debe comenzar en la línea 1 con delimitador YAML frontmatter (---).'
    };
  }

  let endIdx = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') {
      endIdx = i;
      break;
    }
  }

  if (endIdx === -1) {
    return {
      valid: false,
      frontmatter: null,
      body: normalized,
      totalLines,
      error: 'Frontmatter YAML sin delimitador de cierre (---).'
    };
  }

  const fmLines = lines.slice(1, endIdx);
  const frontmatter = {};
  let currentMapKey = null;

  for (let i = 0; i < fmLines.length; i++) {
    const rawLine = fmLines[i];
    if (!rawLine.trim() || rawLine.trim().startsWith('#')) {
      continue;
    }

    const isIndented = /^[ \t]+/.test(rawLine);
    if (isIndented) {
      if (!currentMapKey) {
        return {
          valid: false,
          frontmatter: null,
          body: lines.slice(endIdx + 1).join('\n'),
          totalLines,
          error: `Línea indentada inesperada en frontmatter (línea ${i + 2}): "${rawLine.trim()}"`
        };
      }
      const match = rawLine.trim().match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
      if (!match) {
        return {
          valid: false,
          frontmatter: null,
          body: lines.slice(endIdx + 1).join('\n'),
          totalLines,
          error: `Entrada inválida dentro de "${currentMapKey}" (línea ${i + 2}).`
        };
      }
      frontmatter[currentMapKey][match[1]] = stripYamlQuotes(match[2]);
      continue;
    }

    currentMapKey = null;
    const match = rawLine.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
    if (!match) {
      return {
        valid: false,
        frontmatter: null,
        body: lines.slice(endIdx + 1).join('\n'),
        totalLines,
        error: `Sintaxis YAML inválida en frontmatter (línea ${i + 2}): "${rawLine}"`
      };
    }

    const key = match[1];
    const val = match[2].trim();
    if (val === '') {
      frontmatter[key] = {};
      currentMapKey = key;
    } else {
      frontmatter[key] = stripYamlQuotes(val);
    }
  }

  return {
    valid: true,
    frontmatter,
    body: lines.slice(endIdx + 1).join('\n'),
    totalLines
  };
}

/**
 * Valida una skill individual ubicada en un directorio.
 *
 * @param {string} skillDir Ruta absoluta al directorio de la skill
 * @returns {{ valid: boolean, name: string, dirName: string, frontmatter: object|null, totalLines: number, errors: string[], warnings: string[] }}
 */
function validateSkillDirectory(skillDir) {
  const dirName = path.basename(skillDir);
  const skillFile = path.join(skillDir, 'SKILL.md');
  const errors = [];
  const warnings = [];

  if (!fs.existsSync(skillFile)) {
    return {
      valid: false,
      name: dirName,
      dirName,
      frontmatter: null,
      totalLines: 0,
      errors: [`Falta el archivo obligatorio SKILL.md en "${dirName}/".`],
      warnings
    };
  }

  const content = fs.readFileSync(skillFile, 'utf8');
  const parsed = parseSkillFrontmatter(content);

  if (!parsed.valid) {
    return {
      valid: false,
      name: dirName,
      dirName,
      frontmatter: null,
      totalLines: parsed.totalLines,
      errors: [parsed.error],
      warnings
    };
  }

  const fm = parsed.frontmatter;

  // Campos desconocidos fuera del estándar portable agentskills.io
  for (const key of Object.keys(fm)) {
    if (!ALLOWED_SKILL_FIELDS.has(key)) {
      errors.push(`Campo frontmatter no estándar "${key}" (permitidos por agentskills.io: ${Array.from(ALLOWED_SKILL_FIELDS).join(', ')}).`);
    }
  }

  // Validación de `name`
  if (typeof fm.name !== 'string' || fm.name.trim() === '') {
    errors.push('Falta el campo obligatorio "name" en el frontmatter.');
  } else {
    if (fm.name.length > 64) {
      errors.push(`El campo "name" excede los 64 caracteres (${fm.name.length}).`);
    }
    if (!SKILL_NAME_REGEX.test(fm.name)) {
      errors.push(`El campo "name" ("${fm.name}") debe usar kebab-case minúscula sin guiones consecutivos ni extremos.`);
    }
    if (fm.name !== dirName) {
      errors.push(`El campo "name" ("${fm.name}") debe coincidir exactamente con el directorio padre ("${dirName}").`);
    }
  }

  // Validación de `description`
  if (typeof fm.description !== 'string' || fm.description.trim() === '') {
    errors.push('Falta el campo obligatorio "description" en el frontmatter.');
  } else if (fm.description.length > 1024) {
    errors.push(`El campo "description" excede los 1024 caracteres (${fm.description.length}).`);
  }

  // Validación de `compatibility` (opcional, máx 500 chars)
  if (fm.compatibility !== undefined) {
    if (typeof fm.compatibility !== 'string' || fm.compatibility.trim() === '') {
      errors.push('El campo opcional "compatibility" debe ser una cadena no vacía.');
    } else if (fm.compatibility.length > 500) {
      errors.push(`El campo "compatibility" excede los 500 caracteres (${fm.compatibility.length}).`);
    }
  }

  // Validación de `allowed-tools` (opcional, string separado por espacios)
  if (fm['allowed-tools'] !== undefined) {
    if (typeof fm['allowed-tools'] !== 'string' || fm['allowed-tools'].trim() === '') {
      errors.push('El campo opcional "allowed-tools" debe ser una lista de herramientas separadas por espacios.');
    }
  }

  // Validación de `metadata` (opcional, mapa string -> string)
  if (fm.metadata !== undefined) {
    if (typeof fm.metadata !== 'object' || fm.metadata === null || Array.isArray(fm.metadata)) {
      errors.push('El campo opcional "metadata" debe ser un mapa clave-valor.');
    } else {
      for (const [k, v] of Object.entries(fm.metadata)) {
        if (typeof v !== 'string') {
          errors.push(`metadata.${k} debe ser una cadena de texto.`);
        }
      }
    }
  }

  // Presupuesto de divulgación progresiva (agentskills.io recomienda <= 500 líneas)
  if (parsed.totalLines > MAX_SKILL_LINES) {
    errors.push(`SKILL.md supera el límite recomendado de ${MAX_SKILL_LINES} líneas (${parsed.totalLines} líneas). Mover contenido extenso a references/ o assets/.`);
  }

  if (!fm.license) {
    warnings.push('Se recomienda declarar el campo "license" para máxima portabilidad.');
  }
  if (!fm.compatibility) {
    warnings.push('Se recomienda declarar el campo "compatibility" indicando agentes o entorno compatible.');
  }

  return {
    valid: errors.length === 0,
    name: fm.name || dirName,
    dirName,
    frontmatter: fm,
    totalLines: parsed.totalLines,
    errors,
    warnings
  };
}

/**
 * Valida todas las skills en `skills/` y verifica sincronización con `.agents/skills/` si existe.
 *
 * @param {string} targetDir Raíz del proyecto
 * @returns {{ valid: boolean, skills: Array, errors: string[], warnings: string[] }}
 */
function validateSkills(targetDir) {
  const skillsRoot = path.join(targetDir, 'skills');
  const mirrorRoot = path.join(targetDir, '.agents', 'skills');
  const errors = [];
  const warnings = [];
  const skills = [];

  if (!fs.existsSync(skillsRoot)) {
    return {
      valid: false,
      skills: [],
      errors: [`No se encontró el directorio de skills en: ${skillsRoot}`],
      warnings
    };
  }

  const dirs = fs.readdirSync(skillsRoot, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name)
    .sort();

  if (dirs.length === 0) {
    return {
      valid: false,
      skills: [],
      errors: ['No hay directorios de skills definidos en skills/.'],
      warnings
    };
  }

  for (const dirName of dirs) {
    const result = validateSkillDirectory(path.join(skillsRoot, dirName));
    skills.push(result);
    for (const err of result.errors) {
      errors.push(`[skills/${dirName}] ${err}`);
    }
    for (const warn of result.warnings) {
      warnings.push(`[skills/${dirName}] ${warn}`);
    }

    // Verificar espejo en .agents/skills/ si existe el directorio espejo
    if (fs.existsSync(mirrorRoot)) {
      const srcFile = path.join(skillsRoot, dirName, 'SKILL.md');
      const mirrorFile = path.join(mirrorRoot, dirName, 'SKILL.md');
      if (!fs.existsSync(mirrorFile)) {
        errors.push(`[.agents/skills/${dirName}] Falta copia sincronizada de SKILL.md respecto a skills/${dirName}/SKILL.md.`);
      } else if (fs.existsSync(srcFile)) {
        const srcNorm = fs.readFileSync(srcFile, 'utf8').replace(/\r\n/g, '\n');
        const mirrorNorm = fs.readFileSync(mirrorFile, 'utf8').replace(/\r\n/g, '\n');
        if (srcNorm !== mirrorNorm) {
          errors.push(`[.agents/skills/${dirName}] Desincronizado respecto a skills/${dirName}/SKILL.md.`);
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    skills,
    errors,
    warnings
  };
}

/**
 * Genera una A2A v1.0 Agent Card a partir de `.agents/registry.json` y `package.json`.
 *
 * @param {string} targetDir Raíz del proyecto
 * @returns {object} Objeto JSON Agent Card conforme a A2A v1.0
 */
function generateAgentCard(targetDir) {
  const registryPath = path.join(targetDir, '.agents', 'registry.json');
  if (!fs.existsSync(registryPath)) {
    throw new Error(`No se encontró .agents/registry.json en ${targetDir}`);
  }

  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  const pkgPath = path.join(targetDir, 'package.json');
  const pkg = fs.existsSync(pkgPath) ? JSON.parse(fs.readFileSync(pkgPath, 'utf8')) : {};

  let repoUrl = 'https://github.com/BeLc3bU/elite-agent-bootstrap';
  if (pkg.repository && typeof pkg.repository.url === 'string') {
    repoUrl = pkg.repository.url.replace(/^git\+/, '').replace(/\.git$/, '');
  }

  const skills = (registry.agents || []).map(agent => ({
    id: agent.id,
    name: agent.name,
    description: agent.description,
    tags: Array.from(new Set([
      agent.role,
      ...(agent.capabilities || []).slice(0, 4),
      `risk:${agent.risk_level}`
    ].filter(Boolean))),
    inputModes: ['text/plain', 'application/json'],
    outputModes: ['text/plain', 'application/json', 'text/markdown']
  }));

  return {
    name: registry.project_name || pkg.name || 'elite-agent-bootstrap',
    description: registry.description || pkg.description || 'Plantilla maestra ODD y gobernanza de agentes IA.',
    version: pkg.version || registry.version || '1.0.0',
    protocolVersion: '1.0',
    url: repoUrl,
    documentationUrl: `${repoUrl}/blob/main/docs/aaif-standards-2027.md`,
    provider: {
      organization: typeof pkg.author === 'string' ? pkg.author : 'BeLc3bU',
      url: repoUrl
    },
    capabilities: {
      streaming: false,
      pushNotifications: false,
      stateTransitionHistory: true,
      extendedAgentCard: false
    },
    supportedInterfaces: [
      {
        url: `${repoUrl}/a2a`,
        protocolBinding: 'JSONRPC',
        protocolVersion: '1.0'
      }
    ],
    defaultInputModes: ['text/plain', 'application/json'],
    defaultOutputModes: ['text/plain', 'application/json', 'text/markdown'],
    skills,
    governance: {
      standard: 'ODD Gentle Shell v5 + RDD (Bounded Review) + AAIF',
      source: registry.governance_source || 'AGENTS.md',
      humanApprovalRequiredForMerge: true,
      boundedReview: true
    }
  };
}

/**
 * Valida un archivo A2A v1.0 Agent Card (`.well-known/agent-card.json`).
 *
 * @param {string} targetDir Raíz del proyecto
 * @param {string} [customPath] Ruta opcional personalizada
 * @returns {{ valid: boolean, cardPath: string, card: object|null, errors: string[] }}
 */
function validateAgentCard(targetDir, customPath) {
  const cardPath = customPath || path.join(targetDir, '.well-known', 'agent-card.json');
  const errors = [];

  if (!fs.existsSync(cardPath)) {
    return {
      valid: false,
      cardPath,
      card: null,
      errors: [`No se encontró la Agent Card A2A en: ${cardPath}. Ejecuta 'agent card generate' para crearla.`]
    };
  }

  let card;
  try {
    card = JSON.parse(fs.readFileSync(cardPath, 'utf8'));
  } catch (err) {
    return {
      valid: false,
      cardPath,
      card: null,
      errors: [`JSON inválido en Agent Card: ${err.message}`]
    };
  }

  const requiredStrings = ['name', 'description', 'version', 'protocolVersion', 'url'];
  for (const field of requiredStrings) {
    if (typeof card[field] !== 'string' || card[field].trim() === '') {
      errors.push(`Falta el campo obligatorio "${field}" o está vacío.`);
    }
  }

  if (typeof card.protocolVersion === 'string' && !/^1\.0(\.[0-9]+)?$/.test(card.protocolVersion)) {
    errors.push(`"protocolVersion" debe cumplir A2A v1.0 (recibido: "${card.protocolVersion}").`);
  }

  if (typeof card.url === 'string' && !/^https?:\/\//.test(card.url)) {
    errors.push(`"url" debe ser una URI HTTP/HTTPS válida (recibido: "${card.url}").`);
  }

  if (!card.capabilities || typeof card.capabilities !== 'object' || Array.isArray(card.capabilities)) {
    errors.push('Falta el objeto obligatorio "capabilities".');
  }

  for (const modeField of ['defaultInputModes', 'defaultOutputModes']) {
    if (!Array.isArray(card[modeField]) || card[modeField].length === 0) {
      errors.push(`"${modeField}" debe ser un arreglo no vacío de tipos MIME.`);
    }
  }

  if (card.supportedInterfaces !== undefined) {
    if (!Array.isArray(card.supportedInterfaces) || card.supportedInterfaces.length === 0) {
      errors.push('"supportedInterfaces" debe ser un arreglo no vacío si se declara.');
    } else {
      card.supportedInterfaces.forEach((iface, idx) => {
        if (!iface.url || !/^https?:\/\//.test(iface.url)) {
          errors.push(`supportedInterfaces[${idx}].url debe ser una URI HTTP/HTTPS válida.`);
        }
        if (!ALLOWED_A2A_BINDINGS.has(iface.protocolBinding)) {
          errors.push(`supportedInterfaces[${idx}].protocolBinding inválido ("${iface.protocolBinding}"). Permitidos: JSONRPC, GRPC, HTTP+JSON.`);
        }
        if (!iface.protocolVersion || !/^1\.0(\.[0-9]+)?$/.test(iface.protocolVersion)) {
          errors.push(`supportedInterfaces[${idx}].protocolVersion debe ser "1.0".`);
        }
      });
    }
  }

  if (!Array.isArray(card.skills) || card.skills.length === 0) {
    errors.push('"skills" debe ser un arreglo no vacío describiendo las capacidades expuestas.');
  } else {
    const seenIds = new Set();
    card.skills.forEach((s, idx) => {
      if (!s.id || !SKILL_NAME_REGEX.test(s.id)) {
        errors.push(`skills[${idx}].id ("${s.id}") debe estar en formato kebab-case.`);
      } else if (seenIds.has(s.id)) {
        errors.push(`skills[${idx}].id duplicado: "${s.id}".`);
      } else {
        seenIds.add(s.id);
      }
      if (!s.name || typeof s.name !== 'string') {
        errors.push(`skills[${idx}].name es obligatorio.`);
      }
      if (!s.description || typeof s.description !== 'string') {
        errors.push(`skills[${idx}].description es obligatorio.`);
      }
      if (!Array.isArray(s.tags) || s.tags.length === 0) {
        errors.push(`skills[${idx}].tags debe ser un arreglo no vacío.`);
      }
    });
  }

  // Verificar coherencia con .agents/registry.json si existe
  const registryPath = path.join(targetDir, '.agents', 'registry.json');
  if (fs.existsSync(registryPath) && Array.isArray(card.skills)) {
    try {
      const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
      const cardIds = new Set(card.skills.map(s => s.id));
      for (const agent of (registry.agents || [])) {
        if (!cardIds.has(agent.id)) {
          errors.push(`El agente "${agent.id}" de .agents/registry.json no está declarado en .well-known/agent-card.json.`);
        }
      }
    } catch (_) {
      // El validador de registry reporta errores de sintaxis en su propio gate.
    }
  }

  return {
    valid: errors.length === 0,
    cardPath,
    card,
    errors
  };
}

module.exports = {
  SKILL_NAME_REGEX,
  ALLOWED_SKILL_FIELDS,
  MAX_SKILL_LINES,
  parseSkillFrontmatter,
  validateSkillDirectory,
  validateSkills,
  generateAgentCard,
  validateAgentCard
};
