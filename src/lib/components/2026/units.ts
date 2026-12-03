/**
 * A length that scales with the slide: `px` on the 390×844 design, smaller on a shorter or
 * narrower slide. `--u` is set by the slide page from the slide's container size.
 */
export const u = (px: number): string => `calc(${px} * var(--u))`;
