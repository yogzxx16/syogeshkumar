import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

async function collectFiles(dir) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await collectFiles(full)));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

/**
 * Computes a deterministic cross-platform SHA-256 hash (LF-normalized) over UI
 * sources, index.html, and resume PDF presence so stale prerender snapshots
 * fail loudly even across Windows CRLF / Linux LF checkouts.
 */
export async function computeSnapshotSourceHash(rootDir = process.cwd()) {
  const hash = crypto.createHash('sha256');
  const srcDir = path.join(rootDir, 'src');
  const srcFiles = (await collectFiles(srcDir)).sort((a, b) =>
    a.localeCompare(b),
  );

  for (const file of srcFiles) {
    const rel = path.relative(rootDir, file).replace(/\\/g, '/');
    const content = (await fs.readFile(file, 'utf8')).replace(/\r\n/g, '\n');
    hash.update(`FILE:${rel}\n${content}\n`);
  }

  const indexHtml = (
    await fs.readFile(path.join(rootDir, 'index.html'), 'utf8')
  ).replace(/\r\n/g, '\n');
  hash.update(`FILE:index.html\n${indexHtml}\n`);

  let resumeExists = false;
  try {
    await fs.access(path.join(rootDir, 'public/Yogeshkumar_S_Resume.pdf'));
    resumeExists = true;
  } catch {
    resumeExists = false;
  }
  hash.update(`RESUME_EXISTS:${resumeExists}\n`);

  return hash.digest('hex');
}
