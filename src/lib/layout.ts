/**
 * The one content rail for the marketing site.
 *
 * Every full-width band (navbar, hero, footer, sections) puts its contents in
 * this exact box: centred, capped at 72rem, with 1rem / 1.5rem side padding.
 * That shared box is what makes the "same right edge" the design relies on: the
 * navbar's Get Directions button, the hero poster and the footer columns all
 * terminate on one vertical line.
 *
 * Import this instead of retyping `mx-auto max-w-6xl px-4 sm:px-6`, so the rail
 * cannot drift apart between bands again.
 */
export const containerRail = "mx-auto w-full max-w-6xl px-4 sm:px-6";
