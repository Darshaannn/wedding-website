---
name: cinematic-scroll-animation
description: Governs GSAP ScrollTrigger, video scrubbing, animation synchronization, scene transitions, reduced-motion alternatives, and mobile scroll behaviour.
---

# Cinematic Scroll Animation

## Architecture
- Use **GSAP + ScrollTrigger** as the primary timeline and scroll-scrubbing engine.
- Use **Lenis** only when it demonstrably improves smooth scroll feel, synced cleanly with `ScrollTrigger.update` and `gsap.ticker`.
- Drive all scroll-linked animations without triggering React state updates on every animation frame.

## Scroll-Controlled Video
- Prefer a single continuous, audio-stripped, keyframe-optimized MP4 (`faststart`, frequent keyframes) when clips can be joined cleanly, or a synchronized multi-clip/poster fallback.
- Map `ScrollTrigger` progress (`0 -> 1`) to `video.currentTime` smoothly, handling forward, pause, and rapid reverse seeking.
- Target ~4–5 viewport heights (`450vh`–`500vh`) of pinned scroll distance, tuned via browser testing.
- Always render the opening poster frame immediately while video buffers.

## Timeline Stages
1. **Stage A — Arrival**: Wide Sahyadri & riverside Wada; minimal monogram/identity, introductory line, animated scroll indicator.
2. **Stage B — Approach**: Riverside steps; fade out intro typography gracefully; let architecture, leaves, and sunlight lead.
3. **Stage C — Entrance**: Decorated wooden veranda; no distracting UI or text.
4. **Stage D — Grand Reveal**: Courtyard & mandap; sequential reveal of *Together with our families*, *Bride & Groom*, *The Winding Road to Forever*, *ऋणानुबंध*, and subtle continue-scrolling cue.

## Accessibility & Cleanup
- Respect `prefers-reduced-motion: reduce` with a static, equally elegant keyframe presentation.
- Provide a discreet **Skip Intro** control.
- Clean up all `ScrollTrigger` instances, GSAP timelines, `requestAnimationFrame` loops, and event listeners on unmount.
- Handle resize and mobile orientation changes cleanly (`ScrollTrigger.refresh()`).
