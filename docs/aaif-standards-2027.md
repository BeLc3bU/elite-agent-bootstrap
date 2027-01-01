# Estándares Abiertos AAIF 2026–2027 y RDD (Bounded Review)

Este documento detalla la adopción en `elite-agent-bootstrap` de los estándares abiertos consolidados bajo la **Agentic AI Foundation (AAIF)** de la **Linux Foundation** durante 2026–2027, junto con el patrón **RDD (*Review-Driven Development* / Bounded Review)** del ecosistema **Gentleman Programming** (`gentle-ai` / `gentle-shell`).

---

## 1. Los 4 Pilares de la Agentic AI Foundation (AAIF)

Bajo un gobierno abierto y neutral, la industria consolidó cuatro estándares ortogonales que resuelven capas distintas del ciclo de vida de agentes:

| Pilar AAIF | Capa | Propósito | Implementación en `elite-agent-bootstrap` |
|---|---|---|---|
| **AGENTS.md** | Instrucciones de repositorio | Convenciones, comandos, guardrails y precedencia normativa del proyecto | `AGENTS.md`, `GEMINI.md`, `CLAUDE.md` |
| **MCP** (*Model Context Protocol*) | Conectividad Norte-Sur (Agente → Herramientas/Datos) | Acceso estandarizado a APIs, repositorios, documentación y memoria externa | `.agents/mcp/` y `agent install-mcp-pack` |
| **Agent Skills** (`agentskills.io`) | Procedimientos portables | Capacidades reutilizables empaquetadas en directorios con `SKILL.md` y divulgación progresiva | `skills/`, `.agents/skills/`, `schemas/skill.schema.json`, `agent skills validate` |
| **A2A v1.0** (*Agent2Agent Protocol*) | Conectividad Este-Oeste (Agente → Agente) | Descubrimiento y delegación interoperable mediante **Agent Card** en `/.well-known/agent-card.json` | `.well-known/agent-card.json`, `schemas/agent-card.schema.json`, `agent card generate\|validate` |

---

## 2. Estándar Abierto Agent Skills (`agentskills.io`)

Transferido a la AAIF en octubre de 2026, el estándar define reglas estrictas de portabilidad entre más de 70 arneses de agentes (Antigravity, Claude Code, Codex CLI, Cursor, OpenCode, Gemini CLI):

- **Campos obligatorios en frontmatter YAML:**
  - `name`: 1–64 caracteres en `kebab-case` (`^[a-z0-9]+(-[a-z0-9]+)*$`), idéntico al nombre del directorio padre.
  - `description`: 1–1024 caracteres en una línea física, describiendo qué hace la skill y sus *triggers*.
- **Campos opcionales portables:** `license`, `compatibility` (máx. 500 caracteres), `metadata` (mapa `string -> string`) y `allowed-tools` (lista separada por espacios).
- **Divulgación progresiva (*Progressive Disclosure*):** Solo `name` y `description` (~100 tokens) se cargan al inicio; el cuerpo de `SKILL.md` debe mantenerse ≤ 500 líneas y derivar documentación extensa a `references/` o `assets/`.
- **Validación automática:** `agent skills validate` (`npm run test:skills`) audita frontmatter, límites de longitud, ausencia de campos no portables y sincronización exacta entre `skills/` y `.agents/skills/`.

---

## 3. Estándar A2A v1.0 — Agent Card (`/.well-known/agent-card.json`)

Alcanzada la versión estable **1.0** en 2026 e integrada en la AAIF, la **Agent Card** funciona como la tarjeta de descubrimiento estándar de un sistema de agentes:

- Ubicación estándar: `.well-known/agent-card.json`.
- Genera automáticamente sus `skills` y metadatos de gobernanza desde `.agents/registry.json` y `package.json` mediante `agent card generate`.
- Valida estructura A2A v1.0 (`protocolVersion: "1.0"`, `supportedInterfaces` con bindings `JSONRPC | GRPC | HTTP+JSON`, `capabilities`, `defaultInputModes`, `defaultOutputModes` y paridad con `.agents/registry.json`) mediante `agent card validate` (`npm run test:card`).

---

## 4. Triángulo Moderno Gentleman: Engram + ODD + RDD (Bounded Review)

El ecosistema `gentle-ai` / `gentle-shell` consolidó tres capas complementarias para desarrollo asistido por agentes en producción:

1. **Memoria Persistente (Engram / `.agents/memory/`):** Continuidad entre sesiones evitando amnesia técnica.
2. **Flujo Orgánico (ODD — *Organic-Driven Development*):** Proporcionalidad entre tareas pequeñas inline y tareas grandes trazadas en `odd/tasks/`.
3. **Revisión Acotada basada en Evidencia (RDD — *Review-Driven Development / Bounded Review*):**
   - Toda entrega cierra con línea `Risk: item N (razón)` o `Risk: none`.
   - Verificación reproducible respaldada por comprobantes en `.evidence/` y quality gates deterministas en CI.
   - Separación estricta de autoridad (`Agent ≠ Authority`): la aprobación y fusión final permanecen siempre bajo control humano.
