# 🤖 Plantilla de Agente de Élite (Elite Agent Bootstrap Template)

Ecosistema y plantilla maestra de **Bootstrapping** para ingeniería de agentes de IA, diseñado para estandarizar el desarrollo de software bajo el estándar oficial de **GitHub Spec Kit** ([github/spec-kit](https://github.com/github/spec-kit)) e incorporar modelos de decisión tipada ultrarrápidos con **Kev** ([jaredpalmer/kev](https://github.com/jaredpalmer/kev)).

Garantiza calidad profesional, elimina el "vibe coding" y permite portar todo el entorno a cualquier ordenador en segundos.

---

## 🚀 Características Principales

* **📐 Organic-Driven Development (ODD) — Gentle Shell v5 + RDD (Bounded Review)**: Metodología formal y gobernable en 7 pasos (`Authorize` ➔ `Explore` ➔ `Resolve` ➔ `Classify` ➔ `Track` ➔ `Implement` ➔ `Close`) combinada con revisión acotada basada en evidencia (RDD). Tareas pequeñas corren *inline*; tareas grandes (que fallan el *resume test*) generan automáticamente su documento en `odd/tasks/NNN-<feature>.md` con `## Specs`, `## Tasks` y `## Log`.
* **🌐 Estándares Abiertos AAIF 2026–2027 (`AGENTS.md`, `MCP`, `Agent Skills`, `A2A v1.0`)**: Validación determinista de skills conforme a `agentskills.io` (`agent skills validate`) y generación/validación de **Agent Card A2A v1.0** en `.well-known/agent-card.json` (`agent card generate|validate`). Consulta [`docs/aaif-standards-2027.md`](docs/aaif-standards-2027.md).
* **🛡️ Guardrails Deterministas (`GentleGuards`)**: Política compartida de rutas sensibles (incluyendo `.envrc` y `.netrc`), clasificación de comandos destructivos (`git`, `filesystem`, `database`), bloqueo de marcadores de conflicto antes de comitear (`agent guard --conflicts`) y validación de `## Allowed edit surfaces`.
* **👥 Gobernanza y Catálogo Tipado de Agentes (`.agents/registry.json`)**: Definición formal de permisos, herramientas, archivos restringidos y niveles de riesgo con el principio innegociable `Agent ≠ Authority`, rúbrica de Alto Riesgo (1–6) y modos `organic` vs `full-delegation`.
* **🤝 Protocolo de Traspasos Tipados (Handoff Protocol)**: Contrato estructurado en `.agents/handoffs/` que transfiere tareas preservando contexto, decisiones tomadas, artefactos y riesgos sin pérdida de información.
* **🛡️ Sistema de Evidencias Reproducibles (`.evidence/`)**: Registro inmutable de comprobantes de ejecución, comandos y códigos de retorno que garantiza la política constitucional "Evidencia antes de Afirmaciones".
* **🧠 Memoria Persistente de Agentes (`MEMORY.md` y `.agents/memory/`)**: Arquitectura de memoria modular con divulgación progresiva (*Progressive Disclosure*). Los agentes recuerdan patrones, decisiones operativas y lecciones aprendidas entre sesiones respetando la jerarquía $\text{Constitución} > \text{Spec} > \text{Reglas} > \text{ADR} > \text{Memoria}$.
* **🏛️ Gobernanza y Separación de Autoridad (`AGENTS.md` / `GEMINI.md`)**: Cada proyecto define sus leyes innegociables de arquitectura, calidad, límites de rutas y dependencias, garantizando `Agent ≠ Authority`.
* **⚡ Capa de Decisión Tipada (Kev / Jev Integration)**: Integración con la arquitectura de modelos de decisión System 1 de Jared Palmer y la API `/v1/systemone` (compatible con el MCP `jev-classifier`). Permite clasificaciones booleanas (`noul`), de opción múltiple (`choice`) y scoring a coste cero y latencia mínima.
* **🛠️ Skills LLM-First (`speckit-odd` y `work-unit-commits`)**: Habilidades modulares listas para instalar en `~/.gemini/config/skills/` que orquestan el ciclo ODD v5, TDD aplicable, continuidad acotada y commits por unidad de trabajo (~400 líneas).
* **🔄 Portabilidad Universal (CLI, One-Liners y Scripts)**:
  - CLI distribuible vía `npx` y `npm` con comandos `registry`, `handoff`, `evidence`, `memory`, `route`, `eval`, `create`, `verify`.
  - Instalador de 1 clic para Antigravity (`scripts\install-odd.bat` / `.ps1`).
  - One-liners para PowerShell y Bash con garantía **Zero-Overwrite**.
* **🔄 Loop Engineering & TDD**: Bucles iterativos cerrados (RED -> GREEN -> REFACTOR) que resuelven fallos de compilación, linters y tests de forma autónoma antes de entregar el control al usuario.
* **👥 Higiene de Contexto y Subagentes**: Límite estricto de 500 líneas en el archivo de arnés (`AGENTS.md`) y particionamiento de memoria en `docs/`, `.agents/memory/` y `PROJECT_LOG.md` para evitar saturación de la ventana de contexto.
* **🇪🇸 100% en Español**: Documentación, especificaciones, tests, mensajes de commit (Conventional Commits) y changelogs generados exclusivamente en español con `release-please`.

---

## 🛠️ Comandos Disponibles en el Agente (Chat)

Una vez integrado en tu editor o asistente de IA (Antigravity, Cursor, Claude Code, GitHub Copilot, Gemini CLI), puedes invocar estos comandos directamente en el chat:

| Comando | Alias Corto | Función | Artefacto Generado / Modificado |
|---|---|---|---|
| `/specify` | `/speckit.specify` | Crea el documento ODD (`Header`, `## Specs`, `## Tasks`, `## Log`) | `odd/tasks/[NNN]-[NOMBRE].md` |
| `/clarify` | `/speckit.clarify` | Plantea preguntas clave para resolver ambigüedades y casos límite | `specs/[ID]-[NOMBRE]/clarify.md` |
| `/plan` | `/speckit.plan` | Diseña la arquitectura técnica, diagramas Mermaid, esquemas y contratos | `specs/[ID]-[NOMBRE]/plan.md` |
| `/tasks` | `/speckit.tasks` | Desglosa el plan en tareas granulares y ejecutables con IDs `[TASK-XXX]` | `specs/[ID]-[NOMBRE]/tasks.md` |
| `/implement` | `/speckit.implement` | Implementa secuencialmente cada tarea mediante TDD | Código en `src/` y tests |
| `/converge` | `/speckit.converge` | Ejecuta la suite de calidad (lint, test, typecheck), actualiza logs y prepara el PR | `PROJECT_LOG.md`, checklist y PR |

---

## 📦 Estructura del Repositorio

```text
elite-agent-bootstrap-main/
├── MEMORY.md                       # Índice canónico y memoria operativa de alto valor
├── .agents/                        # Gobernanza y Registro Tipado de Agentes
│   ├── registry.json               # Catálogo formal de agentes, roles y permisos
│   ├── handoffs/                   # Protocolo formal de traspaso de tareas
│   ├── rules/                      # Reglas de comportamiento (memory-protocol.md)
│   └── memory/                     # Memorias especializadas modulares
│       ├── decisions.md            # Decisiones técnicas operativas (no-ADR)
│       ├── patterns.md             # Patrones probados de diseño e implementación
│       ├── lessons.md              # Trampas técnicas, errores resueltos y lecciones
│       ├── context.md              # Contexto operacional estable y tooling
│       └── archive/                # Registro histórico de memorias retiradas
├── .well-known/                    # Descubrimiento estándar A2A v1.0 (AAIF)
│   └── agent-card.json             # Agent Card generada desde .agents/registry.json
├── .evidence/                      # Registro inmutable de comprobantes de ejecución
├── .evals/                         # Arnés de evaluación sintética de agentes
│   └── scenarios/                  # Casos de prueba de enrutamiento y guardrails
├── lib/
│   ├── adapters/                   # Capa de decisión desacoplada (Core + Extended)
│   │   └── DecisionProvider.js     # Motor determinista, rúbrica ODD y Kev/Jev
│   ├── guards/                     # Guardrails deterministas (Gentle Shell v5)
│   │   └── GentleGuards.js         # Rutas sensibles, comandos y conflictos Git
│   └── standards/                  # Validadores AAIF (Agent Skills y A2A v1.0)
│       └── StandardsValidator.js   # Parser/validador SKILL.md y Agent Card A2A
├── odd/tasks/                      # Documentos canónicos ODD por feature grande
├── schemas/                        # Esquemas JSON de validación (Draft-07)
│   ├── agent.schema.json
│   ├── agent-card.schema.json      # Esquema A2A v1.0 Agent Card (AAIF)
│   ├── registry.schema.json
│   ├── handoff.schema.json
│   ├── evidence.schema.json
│   ├── memory.schema.json
│   └── skill.schema.json           # Esquema Agent Skills (agentskills.io / AAIF)
├── tests/                          # Suite unitaria e integración (node --test)
│   ├── gentle-shell-v5.test.js     # Tests de guardrails, DecisionProvider y CLI ODD
│   └── aaif-standards.test.js      # Tests de Agent Skills, A2A v1.0 y comandos CLI
├── .github/
│   ├── prompts/                    # Prompts integrados para Copilot Chat / VSCode
│   │   ├── speckit.constitution.prompt.md
│   │   ├── speckit.specify.prompt.md
│   │   ├── speckit.clarify.prompt.md
│   │   ├── speckit.plan.prompt.md
│   │   ├── speckit.tasks.prompt.md
│   │   ├── speckit.implement.prompt.md
│   │   └── speckit.converge.prompt.md
│   └── workflows/
│       ├── release-please.yml       # Release automatizada con changelogs en español
│       └── spec-quality-gate.yml    # Verificación CI/CD de tests, specs, agentes y AAIF
├── skills/                         # Habilidades portables Agent Skills (agentskills.io)
│   ├── speckit-odd/SKILL.md        # Orquestación ODD en 7 pasos
│   ├── work-unit-commits/SKILL.md  # Slicing por unidad de trabajo (~400 líneas)
│   ├── find-skills/SKILL.md        # Descubrimiento e instalación en skills.sh
│   ├── frontend-design/SKILL.md    # Diseño UI profesional libre de clichés
│   ├── grill-me/SKILL.md           # Interrogatorio arquitectónico previo al código
│   ├── systematic-debugging/SKILL.md # Depuración científica en 4 fases
│   └── web-design-guidelines/SKILL.md # Auditoría a11y, UX y Core Web Vitals
├── scripts/                        # Wrappers de conveniencia para bin/cli.js
│   ├── install-odd.bat / .ps1      # Instalador de la skill Antigravity en ~/.gemini/config/
│   ├── init-project-odd.bat / .ps1 # Inicializador local de proyecto
│   ├── integrate-speckit.ps1 / .sh # Integrador CLI multiplataforma
│   └── install.ps1 / .sh           # Instaladores remotos one-liner
├── specs/                          # Especificaciones heredadas (compatibilidad)
├── docs/                           # Guías técnicas de arquitectura, ODD v5 y AAIF
│   ├── aaif-standards-2027.md      # Los 4 pilares AAIF (AGENTS.md, MCP, Skills, A2A) y RDD
│   ├── gentle-shell-odd-v5.md      # Novedades Gentle Shell v4.6 - v5.0
│   ├── skill-style-guide.md        # Guía de estilo normativa LLM-first (agentskills.io)
│   └── kev-decision-guide.md       # Guía de modelos de decisión tipada Kev / Jev
├── bin/
│   └── cli.js                      # CLI Universal sin dependencias externas
├── AGENT_BOOTSTRAP.md              # El Mega-Prompt maestro para la IA
├── PROJECT_LOG.md                  # Memoria técnica y Architectural Decision Records (ADRs)
├── AGENTS.md                       # Arnés de control y catálogo de gobernanza
└── README.md                       # Este manual de referencia
```

---

## 💻 Guía de Uso y Portabilidad

### 1. En Antigravity (Instalación Global para Proyectos Existentes y Futuros)
Puedes configurar Antigravity en cualquier ordenador directamente con `npx` (sin clonar el repositorio):
```bash
# Instalar skill maestra speckit-odd y reglas globales (~/.gemini/config/GEMINI.md)
npx --yes github:BeLc3bU/elite-agent-bootstrap install-skill

# Instalar Starter Pack completo de 6 skills adicionales (work-unit-commits, grill-me, etc.)
npx --yes github:BeLc3bU/elite-agent-bootstrap install-skills-pack

# (Opcional) Configurar el pack de 5 servidores MCP esenciales sin sobrescribir credenciales
npx --yes github:BeLc3bU/elite-agent-bootstrap install-mcp-pack
```
Si ya clonaste el repositorio en Windows, también puedes ejecutar con doble clic:
```cmd
scripts\install-odd.bat
```

---

### 2. Iniciar un Proyecto Nuevo (Greenfield)
1. **Copia el contenido** de [`AGENT_BOOTSTRAP.md`](AGENT_BOOTSTRAP.md).
2. **Pégalo en tu asistente de IA** (Antigravity, Gemini, Claude, Cursor, Copilot).
3. **Responde a las 4 preguntas de descubrimiento** que te formulará el agente (Objetivo, Stack, Rigor, Integraciones).
4. El agente generará tu `AGENTS.md`, `GEMINI.md`, `.well-known/agent-card.json` y creará tu primer documento ODD en `odd/tasks/001-<nombre>.md`.

---

### 3. Integrar en un Proyecto Existente (Brownfield)

Puedes ejecutar el integrador directamente desde GitHub **sin necesidad de descargar ni clonar el repositorio**:

#### A. Mediante `npx` (Sin instalación previa)
Abre la terminal en la carpeta de tu proyecto y ejecuta:
```bash
npx --yes github:BeLc3bU/elite-agent-bootstrap init
```

#### B. Mediante One-Liner (PowerShell / Bash)
* **En Windows (PowerShell):**
  ```powershell
  irm https://raw.githubusercontent.com/BeLc3bU/elite-agent-bootstrap/main/scripts/install.ps1 | iex
  ```
* **En Linux / macOS (Bash):**
  ```bash
  curl -fsSL https://raw.githubusercontent.com/BeLc3bU/elite-agent-bootstrap/main/scripts/install.sh | bash
  ```

#### C. Mediante CLI Universal / Alias Directos
Si tienes instalado el paquete localmente o enlazado (`agent` o `speckit`):
```bash
agent init                     # Asistente interactivo en el directorio actual
agent init /ruta/a/proyecto    # Inicializa en un directorio destino específico
```

> 🛡️ **Garantía Zero-Overwrite**:
> * Si tu proyecto ya tiene `README.md`, se mantiene intacto y se crea `SPECKIT_GUIDE.md`.
> * Si ya tiene `AGENTS.md`, se crea `AGENTS.speckit.md` o backup `.bak` para preservar tus reglas.
> * Si ya tiene `PROJECT_LOG.md` o `.cursorrules`, se agregan las nuevas directrices al final (*append*).

---

### 4. Catálogo Completo de Comandos (CLI y Alias Directos)

Puedes invocar los comandos mediante `agent <comando>`, `speckit <comando>` o directamente con su **alias de terminal** configurado:

| Comando | Alias Directo | Descripción |
|---|---|---|
| `agent init [dir]` | `init [dir]` | Inicializa o integra la infraestructura ODD v5 y agentes (asistente guiado) |
| `agent verify` | `verify` | Audita y comprueba el avance de documentos ODD (`odd/tasks/`) y `specs/` heredadas |
| `agent create <nombre>` | `create <nombre>` | Crea un documento ODD canónico (`odd/tasks/NNN-<nombre>.md`) |
| `agent guard [opciones]` | `guard` | Audita marcadores de conflicto, rutas sensibles, comandos destructivos y superficies |
| `agent skills validate` | `skills validate` | Valida todas las skills contra el estándar Agent Skills (`agentskills.io` / AAIF) |
| `agent skills list` | `skills list` | Lista el catálogo de skills con versión, licencia y tamaño en líneas |
| `agent card generate` | `card generate` | Genera `.well-known/agent-card.json` (A2A v1.0) desde `.agents/registry.json` |
| `agent card validate` | `card validate` | Valida la Agent Card A2A v1.0 contra su esquema y paridad con el registro |
| `agent memory list` | `memory list` | Lista el catálogo de memorias activas categorizadas |
| `agent memory validate` | `memory validate` | Audita la integridad y formato del sistema de memoria persistente |
| `agent memory search "<q>"` | `memory search "<q>"` | Busca patrones, decisiones o lecciones en el corpus de memoria |
| `agent memory show <id>` | `memory show <id>` | Muestra la ficha técnica detallada de una memoria |
| `agent memory archive <id>` | `memory archive <id>` | Archiva una memoria obsoleta en `.agents/memory/archive/` |
| `agent registry list` | `registry list` | Lista el catálogo oficial de agentes, capacidades y niveles de riesgo |
| `agent registry validate` | `registry validate` | Valida el catálogo de gobernanza contra su JSON Schema |
| `agent handoff list` | `handoff list` | Muestra el histórico de delegaciones entre agentes |
| `agent handoff validate` | `handoff validate` | Valida la integridad del protocolo formal de traspasos |
| `agent evidence list` | `evidence list` | Lista los comprobantes de evidencia inmutables registrados |
| `agent evidence verify` | `evidence verify` | Audita y verifica la autenticidad de los comprobantes de ejecución |
| `agent route "<tarea>"` | `route "<tarea>"` | Enruta tarea, clasifica tamaño ODD y evalúa rúbrica de alto riesgo (1–6) |
| `agent eval` | `eval-agent` | Ejecuta la suite de evaluación sintética de agentes (`.evals/`) |
| `agent install-skill` | `install-skill` | Instala la skill global `speckit-odd` en Antigravity (`~/.gemini/config/`) |
| `agent install-skills-pack` | `skills-pack` | Instala el Starter Pack de skills (incluyendo `work-unit-commits`) |
| `agent install-mcp-pack` | `mcp-pack` | Configura los 5 servidores MCP esenciales de forma no destructiva |
| `agent version` | - | Muestra la versión actual del framework |

---

## 🌐 Estándares Abiertos AAIF 2026–2027 y RDD (*Bounded Review*)

El repositorio implementa de forma nativa los **4 pilares de la Agentic AI Foundation (AAIF / Linux Foundation)** junto con el patrón **RDD (*Review-Driven Development* / Bounded Review)**:

| Pilar AAIF | Capa | Artefacto y Validación |
|---|---|---|
| **AGENTS.md** | Instrucciones del repositorio | `AGENTS.md`, `GEMINI.md`, `CLAUDE.md` |
| **MCP** | Agente → Herramientas/Datos | `.agents/mcp/` (`agent install-mcp-pack`) |
| **Agent Skills** (`agentskills.io`) | Procedimientos portables (+70 arneses) | `skills/`, `schemas/skill.schema.json` (`npm run test:skills`) |
| **A2A v1.0** (*Agent2Agent*) | Descubrimiento Agente → Agente | `.well-known/agent-card.json`, `schemas/agent-card.schema.json` (`npm run test:card`) |

Consulta la especificación completa en [`docs/aaif-standards-2027.md`](docs/aaif-standards-2027.md).

---

## 🧠 Persistent Agent Memory (Memoria Persistente de Agentes)

Elite Agent Bootstrap v2 incorpora un sistema nativo de memoria persistente inspirado conceptualmente en agentes avanzados (Claude Code, Antigravity, Engram) para retener conocimiento operativo, patrones de solución y lecciones aprendidas entre sesiones de trabajo sin saturar la ventana de contexto.

### 🏛️ Jerarquía de Precedencia Normativa
Ante cualquier discrepancia, la jerarquía de gobierno es estricta:
$$\text{Constitución} > \text{Especificaciones (specs/)} > \text{Reglas (AGENTS/GEMINI)} > \text{ADR (PROJECT_LOG)} > \text{Memoria Persistente} > \text{Contexto de Chat}$$

### 🗺️ Arquitectura por Capas (Progressive Disclosure)
- **`MEMORY.md`**: Índice raíz compacto (<150 líneas) con principios operativos de alto valor y mapa de navegación.
- **`.agents/memory/decisions.md`**: Decisiones técnicas operativas que no requieren un ADR formal.
- **`.agents/memory/patterns.md`**: Patrones probados de diseño, arquitectura e implementación.
- **`.agents/memory/lessons.md`**: Errores conocidos, trampas de entorno resueltas y soluciones empíricas.
- **`.agents/memory/context.md`**: Contexto operacional estable y particularidades del stack.
- **`.agents/memory/archive/`**: Repositorio de memorias obsoletas o retiradas para preservar la trazabilidad histórica.

### 🛠️ Comandos CLI de Gestión de Memoria
| Comando | Descripción |
|---|---|
| `agent memory list` | Lista todas las memorias activas y su clasificación |
| `agent memory validate` | Audita la integridad, unicidad de IDs y formato contra el esquema JSON |
| `agent memory search "<query>"` | Búsqueda léxica instantánea en el corpus de memorias |
| `agent memory show <id>` | Muestra la ficha técnica completa de una memoria |
| `agent memory archive <id>` | Mueve una memoria obsoleta a `.agents/memory/archive/` |

---

## 🛡️ Guardrails de Calidad (Innegociables)

1. **Zero Errors Policy**: Prohibido abrir PRs si fallan tests (`npm test`), linter o compilación de tipos.
2. **Estándares AAIF Validados**: `agent skills validate` (`npm run test:skills`) y `agent card validate` (`npm run test:card`) deben pasar en verde en CI/CD.
3. **Evidencia Visual y RDD (*Bounded Review*)**: Obligatorio adjuntar capturas/evidencia verificable y cerrar cada entrega con `Risk: item N` o `Risk: none`.
4. **Releases en Español**: Integración con `release-please` para generar versiones semánticas y notas de release en español.
5. **Memoria de Decisiones**: Registro automático en `PROJECT_LOG.md` de decisiones arquitectónicas y progreso.
6. **Decisiones Tipadas**: Uso de Kev / Jev (`/v1/systemone`) para clasificaciones y scoring atómico a coste cero.
7. **Memoria Persistente Validada**: `agent memory validate` (o `speckit memory validate`) debe pasar en verde en cada ciclo de CI/CD.

---

## 📄 Licencia

Distribuido bajo licencia MIT. ¡Úsalo libremente para potenciar tus proyectos con ingeniería agéntica de alto rendimiento!
