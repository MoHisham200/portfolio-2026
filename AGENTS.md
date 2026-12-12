# Agent notes

Project rules, stack and conventions live in [CLAUDE.md](CLAUDE.md). Read it first.

- Stack: React 19 + Vite + React Router v7 (framework mode, every page prerendered, `ssr: false`) + TypeScript + Tailwind 4 + GSAP + Lenis. There is no Next.js in this project any more; the last Next build is tagged `next-final`.
- Check library APIs with Context7 before writing code (React Router v7, Vite, Tailwind 4, GSAP, Lenis): do not rely on memory.
