# Schedule Zero storefront

Vite, React 19, TypeScript and Tailwind 4. Project rules and status live in the `devinsohmer/schedule-zero-notes` repo. The Fourthwall checkout look is separate: see `art/STORE.md`.

## Design tools in this repo
- Read `DESIGN.md` before changing anything people see. It describes the look that is live now. Keep that look unless Devin asks for a new one. If a change he approves alters a color, font or rule, update `DESIGN.md` in the same commit.
- `impeccable` skill: use it for polish, critique, audit and layout work. Run one command for the job (`polish`, `audit`, `critique`), not several, to save usage. Its findings are suggestions: check each against `DESIGN.md` before changing anything. Do not turn on its hooks or its usage reporting.
- `gsap-*` skills: open these only when a task needs real animation work. Load the one that fits, not all of them.
- `code-review-and-quality` skill (Addy Osmani, MIT; only its description was changed here): use it before merging changes to the cart, checkout links, prices or Fourthwall code, or any change over about 100 lines of code. Skip it for wording, images and small fixes, to save usage. It points to other skills that are not installed; use its own `references/shared/security-checklist.md` instead. It can't approve a merge, only Devin can.
- All motion must respect `prefers-reduced-motion`, and the page must read fine with no motion at all.
- Work on a branch. Nothing goes to `main` without Devin's yes, because `main` is the live site.

## For this site
- Framer Motion is already installed and runs the cart, menu and product sheet. Keep using it there. GSAP is not installed. Add it only for a long scroll sequence, and never animate the same element with both.
- `public/store/` is loaded by Fourthwall from one pinned commit. Editing it changes nothing on the store until that commit is updated.
