/** Native confirm wrapped so it is easy to swap for a dialog later. */
export function confirmAction(message: string): boolean {
  return window.confirm(message);
}
