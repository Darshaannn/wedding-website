---
name: frontend-performance-qa
description: Ensures asset optimization, loading performance, responsive testing, accessibility, browser compatibility, zero console errors, and regression testing.
---

# Frontend Performance & QA

## Performance & Media
- Render the opening poster image immediately (`<img fetchpriority="high">` or CSS background) to minimize LCP.
- Strip audio from scroll-controlled video; keep background audio separate and opt-in only.
- Pause offscreen environmental animations (falling leaves, sunlight) using `IntersectionObserver` or ScrollTrigger `onLeave`/`onEnterBack`.
- Avoid memory leaks, duplicated listeners, and per-frame React re-renders.

## Responsive & Mobile-First (WhatsApp Primary)
- Test at desktop (`1920x1080`, `1440x900`, `1280x720`) and mobile (`430x932`, `390x844`, `360x800`).
- Use `100dvh` / dynamic viewport units to handle mobile browser address bars.
- Apply scene-specific focal points (`object-position`) on portrait screens so architectural details and the mandap stay visible.
- Verify zero horizontal overflow and no overlapping text.

## Verification Checklist
- Run `npm run build` and TypeScript type-checking (`tsc --noEmit`).
- Verify in a real browser: initial render, all 4 stages, forward/reverse/rapid scroll, falling leaves, sunlight overlay, grand reveal, Skip Intro, reduced-motion, and zero console/network errors.
