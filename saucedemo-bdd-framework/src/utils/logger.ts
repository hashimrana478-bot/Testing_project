// Tiny logger so test output stays readable without pulling in a dependency.
const stamp = (): string => new Date().toISOString().slice(11, 23);

export const logger = {
  info: (msg: string): void => console.log(`[${stamp()}] INFO  ${msg}`),
  warn: (msg: string): void => console.warn(`[${stamp()}] WARN  ${msg}`),
  error: (msg: string): void => console.error(`[${stamp()}] ERROR ${msg}`),
};
