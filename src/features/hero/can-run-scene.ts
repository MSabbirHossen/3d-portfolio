interface NetworkNavigator extends Navigator {
  connection?: { saveData?: boolean; effectiveType?: string };
}

/** The still image is enough for anyone who asked for less motion or less data. */
export function canRunScene(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;

  const { connection } = navigator as NetworkNavigator;
  if (connection?.saveData || /2g$/.test(connection?.effectiveType ?? "")) return false;

  try {
    const context = document.createElement("canvas").getContext("webgl2");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
