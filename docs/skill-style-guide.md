# Guía de Estilo de Skills (LLM-First — Gentle Shell v5)

Contrato normativo adaptado de `Gentleman-Programming/gentle-shell/docs/skill-style-guide.md` para redactar skills reproducibles y concisas dentro de `skills/` y `.agents/skills/`.

## Propósito
Una skill es un contrato de ejecución en tiempo de runtime para un LLM, no un tutorial ni un README extenso para humanos.

## Estructura Obligatoria

```text
skills/{skill-name}/
├── SKILL.md
├── assets/       # opcional: plantillas, esquemas, ejemplos
└── references/   # opcional: documentación local extensa
```

Orden de secciones en `SKILL.md`:
1. `Activation Contract`
2. `Hard Rules`
3. `Decision Gates`
4. `Execution Steps`
5. `Output Contract`
6. `References`

## Frontmatter YAML (Estándar `agentskills.io` / AAIF)

```yaml
---
name: {kebab-case-skill-name}
description: "Trigger: {frases de activación}. {Qué hace la skill}."
license: MIT
compatibility: "Agentes compatibles con Agent Skills (agentskills.io / AAIF)."
metadata:
  author: BeLc3bU
  version: "1.0"
---
```

Reglas:
- `name` debe usar `kebab-case` (1–64 caracteres) y coincidir exactamente con el nombre del directorio padre.
- `description` debe ocupar una sola línea física (máx. 1024 caracteres), ir entrecomillada y poner los *triggers* al principio.
- Campos opcionales portables admitidos por `agentskills.io`: `license`, `compatibility` (máx. 500 caracteres), `metadata` (mapa string→string) y `allowed-tools` (lista separada por espacios).
- No añadir una sección separada `Keywords` ni propiedades frontmatter propietarias no estándar.
- Mantener `SKILL.md` conciso (objetivo 180–450 tokens; límite duro 500 líneas según especificación AAIF).
- Preferir tablas compactas para *Decision Gates* y listas imperativas frente a prosa extensa.
- Mover ejemplos largos o esquemas a `assets/` o `references/`.
- Validar siempre con `agent skills validate` (`npm run test:skills`).
