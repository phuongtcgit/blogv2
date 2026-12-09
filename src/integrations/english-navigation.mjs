import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getEnglishReturnTarget } from '../lib/english-grades.ts';
import { ENGLISH_WORKBOOKS } from '../lib/english-workbooks.ts';

function renderReturnNav(url, label) {
  return `\n<nav data-english-navigation="auto" aria-label="Điều hướng bài học" style="box-sizing:border-box;max-width:72rem;margin:1rem auto;padding:0 1rem;">\n  <a href="${url}" style="display:inline-block;padding:0.5rem 0.75rem;border:1px solid #bae6fd;border-radius:0.75rem;background:#fff;color:#075985;font:600 14px/1.5 system-ui,sans-serif;text-decoration:none;">← ${label}</a>\n</nav>\n`;
}

export function injectReturnNavigation(html, url, label) {
  const navigation = renderReturnNav(url, label);
  const generated = /\n?<nav data-english-navigation="auto"[\s\S]*?<\/nav>\n?/;
  if (generated.test(html)) return html.replace(generated, navigation);
  const markup = html.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const target = url.replace(/\/$/, '');
  const existing = new RegExp(`<a\\b[^>]*\\bhref\\s*=\\s*(?:"${target}/?"|'${target}/?'|${target}/?(?=[\\s>]))`, 'i');
  if (existing.test(markup)) return html;
  const body = /<body\b(?:[^>"']|"[^"]*"|'[^']*')*>/i;
  return body.test(html)
    ? html.replace(body, (opening) => opening + navigation)
    : navigation + html;
}

/** @param {string} [path] */
export function englishNavigationForPath(path = '') {
  const { url, label } = getEnglishReturnTarget(path);
  return renderReturnNav(url, label);
}

export const englishNavigation = englishNavigationForPath();

/** @param {string} html @param {string} [path] */
export function addEnglishNavigation(html, path = '') {
  const { url, label } = getEnglishReturnTarget(path);
  return injectReturnNavigation(html, url, label);
}

/** @param {string} html */
export function addOnTapNavigation(html) {
  return injectReturnNavigation(html, '/on-tap/', 'Ôn tập học kỳ 1');
}

/** @returns {import('astro').AstroIntegration} */
export default function englishNavigationIntegration() {
  return {
    name: 'english-navigation',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const outRoot = fileURLToPath(dir);
        let updated = 0;

        async function processDirectory(folderName, shouldUpdateFile, transform) {
          const directory = join(outRoot, folderName);
          async function visit(folder, prefix = '') {
            for (const file of await readdir(folder, { withFileTypes: true })) {
              const path = join(folder, file.name);
              const relative = prefix + file.name;
              if (file.isDirectory()) {
                await visit(path, `${relative}/`);
              } else if (file.isFile() && /\.html?$/i.test(file.name) && shouldUpdateFile(file.name, relative)) {
                const html = await readFile(path, 'utf8');
                const result = transform(html, relative);
                if (result !== html) {
                  await writeFile(path, result, 'utf8');
                  updated++;
                }
              }
            }
          }
          try {
            await visit(directory);
          } catch (error) {
            if (error.code !== 'ENOENT' || error.path !== directory) throw error;
          }
        }

        await processDirectory(
          'english',
          (name, relative) => !/^index\.html?$/i.test(name) || ENGLISH_WORKBOOKS.some(({ path }) => path === relative),
          addEnglishNavigation
        );
        await processDirectory(
          'on-tap',
          (name) => !/^index\.html?$/i.test(name),
          (html) => addOnTapNavigation(html)
        );

        logger.info(`Added return navigation to ${updated} standalone pages.`);
      },
    },
  };
}
