import { site } from "./site";

export const TOAST_EVENT = "mh:toast";

/** One short confirmation line, announced politely. Rendered by <Toaster>. */
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent<string>(TOAST_EVENT, { detail: message }));
}

/** Copy the email address; if the clipboard is blocked, open the mail app instead. */
export async function copyEmail() {
  try {
    await navigator.clipboard.writeText(site.email);
    toast(`Copied ${site.email}`);
  } catch {
    window.location.href = `mailto:${site.email}`;
  }
}
