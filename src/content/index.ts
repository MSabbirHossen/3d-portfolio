import portfolio from "./portfolio.json";
import { contentSchema } from "./schema";

/**
 * The public content, checked when it loads so a bad sync fails the build.
 * Only repositories import this. Translations stay in the file for a later
 * release and are dropped here.
 */
export const content = contentSchema.parse(portfolio);
