/** Sideways position (-1..1) of the process line `y` steps down: it swings out fully at the middle of every step. */
export const curveX = (y: number) => -Math.sin(Math.PI * y);
