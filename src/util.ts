export const Component =
  typeof HTMLElement === "undefined"
    ? (class {} as typeof HTMLElement)
    : HTMLElement;

export const client =
  typeof window !== "undefined" && typeof document !== "undefined";
