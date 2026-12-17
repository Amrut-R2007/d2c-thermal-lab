# D2C Thermal Lab

**Live Demo:** https://amrut-r2007.github.io/d2c-thermal-lab/

Interactive 3D CAD web application for **Direct-to-Chip (D2C) Liquid Cooling** and **Traffic-Aware Sector Flow Routing**, built with React, Three.js (`@react-three/fiber` & `@react-three/drei`), Tailwind CSS, and Lucide icons.

## Features

- **3D CAD Scene (`4 Sectors · 8 Cold Plates`):**
  - Translucent GPU server rack with 4 stacked compute sectors (A–D), machined micro-channel D2C cold plates, glowing silicon dies, and hot-swap Supply/Return manifolds.
  - Motorized proportional 3-way routing valves per sector with live aperture & flow telemetry.
  - Coolant Distribution Unit (CDU) loop: VFD centrifugal pump with spinning cutaway impeller, 316L plate heat exchanger, dual-fan dry cooler, and KSD301 Safety Interlock pillar.
  - Translucent coolant piping with real-time animated fluid particles scaling per sector flow and return temperature.
- **Live Thermal-Hydraulic Simulation:**
  - Toggle between **Intelligent Routing (ML + PI + Reliability Gate)** and **Fixed Flow (25% baseline)**.
  - Scenario presets: `Balanced`, `Sector B AI Burst`, `Sector C+D Shift`, and `Forecast Fault Test` (trips Reliability Gate to `Fallback: PI`).
  - Manual Sector A–D heat load sliders, `Thermal IR` heatmap mode, `40 kW` / `40 W` scale toggle, 6-stage interactive walkthrough, and analytical tabs (`Thermal & Flow`, `Sector Routing`, `Benchmark`).

## Run Locally

```bash
npm install
npm run dev
```
