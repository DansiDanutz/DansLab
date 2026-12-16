import * as nodeModule from "node:module";

// Components import their stylesheet, which Node cannot load. Import this file first,
// then load the component with a dynamic import().
//
// The stub redirects the .css path instead of using a `load` hook: on Node 22.18 a load
// hook that passes other modules through fails with ERR_INVALID_RETURN_PROPERTY_VALUE.
type Resolved = Readonly<{ url: string; shortCircuit?: boolean }>;
type ResolveHook = (specifier: string, context: unknown, next: (specifier: string, context: unknown) => Resolved) => Resolved;
const { registerHooks } = nodeModule as unknown as { registerHooks: (hooks: { resolve: ResolveHook }) => void };

const EMPTY_STYLE = new URL("./empty-style.cjs", import.meta.url).href;

registerHooks({
  resolve: (specifier, context, next) =>
    specifier.endsWith(".css") ? { url: EMPTY_STYLE, shortCircuit: true } : next(specifier, context),
});
