# ODD-010: Adopción de Estándares AAIF 2026–2027 (Agent Skills, A2A v1.0 y RDD)

- **Estado:** `done`
- **Tamaño:** `large`
- **Fecha:** 2027-01-01
- **Autor:** Antigravity (Orquestador ODD)

## Specs

- **S1 (verbatim):** "analiza el proyecto y busca alguna actualización nueba sobre tendencias o nuevos standars y aplicalos"
- **S2:** Adoptar formalmente el estándar abierto **Agent Skills (`agentskills.io` / Linux Foundation AAIF)** con esquema JSON (`schemas/skill.schema.json`), validador CLI (`agent skills validate|list`), quality gate (`npm run test:skills`) y normalización de frontmatter en todas las skills de `skills/` y `.agents/skills/`.
- **S3:** Adoptar el estándar **A2A v1.0 (`Agent2Agent Protocol`, AAIF)** generando y validando la **Agent Card** (`.well-known/agent-card.json`) desde `.agents/registry.json`, con esquema JSON (`schemas/agent-card.schema.json`), comandos CLI (`agent card generate|validate`) y quality gate (`npm run test:card`).
- **S4:** Documentar la arquitectura de 4 pilares AAIF (`AGENTS.md`, `MCP`, `Agent Skills`, `A2A v1.0`) y la integración de **RDD (Review-Driven Development / Bounded Review)** del ecosistema Gentleman (`gentle-ai` / `gentle-shell`) manteniendo `AGENTS.md`, `README.md`, `docs/` y `PROJECT_LOG.md` sincronizados.

## Tasks

- [x] **T1** (`S2`, `S3`): Crear esquemas JSON `schemas/skill.schema.json` y `schemas/agent-card.schema.json` + módulo determinista `lib/standards/StandardsValidator.js`. — *Risk: none*
- [x] **T2** (`S2`): Normalizar frontmatter YAML de todas las skills en `skills/` y `.agents/skills/` conforme a `agentskills.io/specification` (`name`, `description`, `license`, `compatibility`, `metadata`). — *Risk: none*
- [x] **T3** (`S3`): Generar `.well-known/agent-card.json` conforme a A2A v1.0 desde `.agents/registry.json`. — *Risk: none*
- [x] **T4** (`S2`, `S3`): Integrar comandos `skills` y `card` en `bin/cli.js`, scripts `test:skills` / `test:card` en `package.json` y flujo de CI en `.github/workflows/`. — *Risk: item 5 (CLI, scripts y CI/CD)*
- [x] **T5** (`S4`): Crear `docs/aaif-standards-2027.md` y sincronizar `docs/skill-style-guide.md`, `AGENTS.md`, `README.md` y `PROJECT_LOG.md`. — *Risk: none*
- [x] **T6** (`S2`, `S3`, `S4`): Añadir suite `tests/aaif-standards.test.js` y verificar todos los quality gates (`npm test` + `test:*`). — *Risk: none*

## Log

- **L1:** Solicitud recibida: "analiza el proyecto y busca alguna actualización nueba sobre tendencias o nuevos standars y aplicalos". Auditoría inicial completada: repo en `v1.4.0` con ODD Gentle Shell v5 sincronizado; brechas detectadas frente al stack AAIF 2026–2027 (validador/esquema `agentskills.io`, soporte `A2A v1.0 Agent Card` y documentación de `RDD / Bounded Review`).
- **L2:** Implementación y verificación completadas con `exit_code: 0` en `npm test`, `test:skills`, `test:card`, `test:verify`, `test:registry`, `test:handoff`, `test:evidence`, `test:evals`, `test:memory` y `test:guards`. — `Risk: item 5 (actualización de CLI, scripts npm y workflow CI/CD)`.
