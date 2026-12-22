/** Resolves after `ms` milliseconds. Used by demo-mode services. */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
