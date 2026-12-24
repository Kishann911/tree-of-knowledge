// Replaced at bundle time from package.json (see scripts/build-plugins.mjs).
declare const __TREE_VERSION__: string | undefined;

export const VERSION: string = typeof __TREE_VERSION__ === "string" ? __TREE_VERSION__ : "dev";
