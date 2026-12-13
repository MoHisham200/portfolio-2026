/** localStorage that never throws (private mode, blocked storage): a miss is just null. */
export const store = {
  get: (k: string): string | null => {
    try {
      return window.localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      window.localStorage.setItem(k, v);
    } catch {
      /* not saved: only a preference is lost */
    }
  },
};
