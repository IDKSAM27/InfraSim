# InfraSim Agent Guide

This project is a visual distributed-systems simulator. Keep the codebase boring, explicit, and easy to read. A beginner should be able to open a file and understand why it exists.

## Product Direction

InfraSim lets users design infrastructure diagrams and run traffic simulations against them. The experience should feel like a serious engineering tool that matches the IDKSAM27 portfolio style: restrained colors, clear typography, solid spacing, and no generic neon AI dashboard styling.

Near-term features:

- Drag infrastructure tools/services onto a canvas.
- Connect services into a request path.
- Configure traffic inputs and service capacity.
- Run simulations for throughput, latency, bottlenecks, and failures.
- Compare load-balancing strategies.

Long-term features:

- Autoscaling policies.
- Cache behavior.
- Queues and async workers.
- Multi-region routing.
- Failure injection.
- Cost estimates.
- Scenario presets.
- Exportable diagrams and reports.

## Architecture Rules

Use this folder structure consistently:

```text
src/
  domain/             Pure business/domain definitions.
  features/           User-facing feature modules.
  simulation/         Simulation engine and metrics logic.
  shared/             Reusable UI and utility code.
```

### `src/domain`

Put stable product concepts here: infrastructure node types, service configuration, load-balancing algorithms, graph definitions, and default catalog data.

Do not import React from this folder.

### `src/simulation`

Put all simulation behavior here: request distribution, latency math, bottleneck detection, failure modeling, and derived metrics.

Rules:

- Simulation functions should be pure whenever possible.
- Inputs and outputs should be typed.
- Avoid reading UI state directly.
- Avoid React imports.
- Prefer small named functions over one large engine function.

### `src/features`

Put screens and feature-specific components here. A feature may compose domain data, simulation functions, and shared UI.

Rules:

- Components can orchestrate state, but they should not contain core simulation math.
- Keep components small enough that their purpose is obvious.
- Feature hooks belong beside the feature that uses them.

### `src/shared`

Put reusable, low-level pieces here: buttons, panels, badges, formatting helpers, layout helpers.

Rules:

- Shared components should not know about infrastructure-specific concepts.
- If a component mentions "server", "load balancer", "traffic", or "latency", it probably belongs in a feature folder.

## Code Style

- Prefer readable names over clever names.
- Keep files focused on one responsibility.
- Use explicit TypeScript types for public function boundaries.
- Do not use `any` unless there is no reasonable alternative, and explain why.
- Avoid premature abstractions. Extract only when duplication or complexity is real.
- Keep comments rare and useful. Explain intent or non-obvious tradeoffs, not syntax.
- Do not add global state libraries until local React state becomes a real limitation.

## UI Rules

- Use the portfolio palette as the base:
  - Light text: `#020617`
  - Dark text: `#E2E8F0`
  - Light accent: `#4E5C58`
  - Dark accent: `#FDE047`
  - Light surfaces: `#F9F6F1`, `#BFD8D2`, `#A2C4F2`
  - Dark surfaces: `#212121`, `#2A2E35`, `#243447`
- No neon gradients, glassmorphism overload, or generic cyberpunk visuals.
- Prefer dense engineering controls over marketing sections.
- Icon-only controls need accessible labels.
- Panels should be simple, with 8px radius or less.

## Adding a New Infrastructure Tool

1. Add the tool type in `src/domain/infrastructure/types.ts`.
2. Add its catalog entry in `src/domain/infrastructure/catalog.ts`.
3. Add default runtime settings in `src/domain/infrastructure/defaults.ts` if needed.
4. Update simulation behavior in `src/simulation/engine.ts`.
5. Add UI-specific rendering only inside the workspace feature.

## Adding Simulation Logic

1. Define input/output types first.
2. Add a small pure function.
3. Call it from the engine.
4. Surface the result through a feature component.
5. Add a test when the behavior has meaningful edge cases.

## Current Project Status

The current version is a foundation:

- React + TypeScript + Vite.
- Custom DOM/SVG canvas with project-owned graph types.
- Tool palette.
- Basic simulation settings.
- Topology-aware metrics engine.
- Clean boundaries for future expansion.

Do not collapse this structure into a single component as features grow.

## Canvas Direction

The canvas is intentionally custom. Do not reintroduce a generic diagram library unless the project has a specific limitation that the custom canvas cannot reasonably solve.

Current canvas responsibilities:

- Pan and zoom.
- Pointer-captured node dragging.
- Snap-to-grid positioning.
- SVG route rendering.
- Animated traffic markers.
- Connection handles.
- Mini-map.
- Mobile-safe layout.

Keep canvas interaction code inside the workspace feature. Shared graph data types belong in `src/domain/graph`.
