// Node module hook: lets the existing portfolio's Vite-style imports
// ("./skills", "./education/education") resolve in plain Node.
import { access } from "node:fs/promises";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    if (!specifier.startsWith(".") || !context.parentURL?.startsWith("file:")) throw error;

    const parent = dirname(fileURLToPath(context.parentURL));
    for (const candidate of [
      resolvePath(parent, `${specifier}.js`),
      resolvePath(parent, specifier, "index.js"),
    ]) {
      try {
        await access(candidate);
        return nextResolve(pathToFileURL(candidate).href, context);
      } catch {
        // Try the next form.
      }
    }
    throw error;
  }
}
