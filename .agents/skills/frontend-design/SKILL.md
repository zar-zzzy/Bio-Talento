---
name: frontend-design
description: Guidelines and instructions for elite UI/UX design, dark-mode aesthetics, premium gradients, and full mobile responsiveness.
---

# Elite Frontend Design Skill

This skill provides a standard checklist for implementing state-of-the-art interfaces:

## 1. Avoid Flat Solid Backgrounds
- Do not use single solid dark colors like flat `#000000` (bg-black) in isolation.
- Combine dark mode with subtle glowing radial gradients (`bg-[radial-gradient(...)]`), blurred backdrop accents, and fine border separations to create depth and visual structure.
- Introduce interactive glowing hover states.

## 2. Diverse and Context-Appropriate Media
- Use unique, high-resolution looping video URLs for each section to prevent visual repetition.
- Ensure all videos share a consistent premium grading (e.g., matching contrast, muted tones, and cinematic style).

## 3. Strict Responsive Standards
- Ensure grids scale dynamically across mobile (`grid-cols-1`), tablet (`md:grid-cols-2`), and desktop (`lg:grid-cols-3` or custom layouts).
- Use responsive font sizing (e.g., `text-4xl md:text-6xl lg:text-8xl`) and adaptive paddings.
- Verify elements fit within the viewport without horizontal overflow.
