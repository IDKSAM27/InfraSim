# InfraSim

InfraSim is a visual distributed-systems simulator. Users design infrastructure on a canvas, configure traffic, and inspect estimated throughput, latency, and bottlenecks.

The project is intentionally structured for long-term growth. Read `AGENTS.md` before adding features.

## Tech Stack

- React
- TypeScript
- Vite
- React Flow
- Plain CSS using the portfolio color palette

## Getting Started

```bash
npm install
npm run dev
```

## Project Layout

```text
src/
  domain/             Product concepts and infrastructure catalog.
  features/           User-facing screens and feature components.
  simulation/         Pure simulation logic and metrics.
  shared/             Reusable UI and utility helpers.
```

## First Milestone

- Canvas-based infrastructure design.
- Service palette.
- Simulation settings.
- Basic traffic estimate.
- Bottleneck and latency metrics.

