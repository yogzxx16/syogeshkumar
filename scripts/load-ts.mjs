import fs from 'node:fs';
import Module from 'node:module';
import path from 'node:path';
import ts from 'typescript';

const requireFromHere = Module.createRequire(import.meta.url);
const cache = new Map();

/**
 * Loads a local .ts module synchronously using TypeScript's compiler API so
 * Node build scripts work across all Node 22.x versions without experimental flags.
 */
export function loadTsModule(relOrAbsPath) {
  const fullPath = path.resolve(relOrAbsPath);
  if (cache.has(fullPath)) return cache.get(fullPath);

  const source = fs
    .readFileSync(fullPath, 'utf8')
    .replace(/import\.meta\.env/g, '({ PROD: true, DEV: false })');

  const { outputText } = ts.transpileModule(source, {
    fileName: fullPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      allowImportingTsExtensions: true,
      resolveJsonModule: true,
    },
  });

  const mod = { exports: {} };
  cache.set(fullPath, mod.exports);

  const localRequire = (specifier) => {
    if (specifier.startsWith('.')) {
      const base = path.resolve(path.dirname(fullPath), specifier);
      const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, `${base}.mjs`];
      const hit = candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
      if (hit && /\.(ts|tsx)$/.test(hit)) {
        return loadTsModule(hit);
      }
      if (hit) return requireFromHere(hit);
    }
    return requireFromHere(specifier);
  };

  const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', outputText);
  fn(mod.exports, localRequire, mod, fullPath, path.dirname(fullPath));
  cache.set(fullPath, mod.exports);
  return mod.exports;
}
