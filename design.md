# NeuroScale Command Center — Design System

## Concept
A cinematic AI war room. Think: NASA mission control meets a modern SOC dashboard.
Dark, precise, data-dense. Every pixel earns its place.
When the pipeline fires — the whole screen comes alive.

## Typography
- Display: `Space Grotesk` — headings, agent names, metric values
- Mono: `JetBrains Mono` — log lines, code, timestamps, hashes
- Body: `Inter` — labels, descriptions, UI text

## Color Palette
```
Background:      #020817  (near-black, deep navy)
Surface:         #0a1628  (card backgrounds)
Border:          #1a2744  (subtle borders)
Border-active:   #1e40af  (active states)

Cyan accent:     #06b6d4  (primary action, Watcher)
Purple accent:   #8b5cf6  (Diagnostician)
Orange accent:   #f97316  (Operator)
Green success:   #10b981  (PASS, healthy, done)
Red alert:       #ef4444  (anomaly, CRITICAL)
Amber warn:      #f59e0b  (HITL gate, warnings)

Text primary:    #f1f5f9
Text secondary:  #64748b
Text muted:      #334155
```

## Design Principles
- **Scannable at a glance** — judges should understand the system state in 2 seconds
- **Kinetic** — nothing is static. Pulses, counter animations, glow effects
- **Terminal-authentic** — log feed looks like a real terminal, not a styled list
- **Hierarchy** — pipeline flow is the hero, metrics second, logs third

## Layout
- Full viewport, no scroll on main view
- Left sidebar: branding + agent status + controls
- Center: animated pipeline diagram (hero)
- Right: live metrics + MR card
- Bottom: terminal log stream (scrolls up as new lines arrive)

## Motion
- Agent nodes pulse cyan when active (box-shadow animation)
- Arrows between nodes animate left-to-right when activated
- Metric counters animate (count up/down) when values change
- Log lines slide in from bottom
- MR card slides in from right when Operator completes
- Background: subtle animated gradient mesh (very slow, barely perceptible)
