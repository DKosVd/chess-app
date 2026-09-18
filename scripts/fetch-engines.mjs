#!/usr/bin/env node


import { createWriteStream } from 'node:fs';
import { mkdir, stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const RELEASE_TAG = 'v19.0.0';
const RELEASE_API = `https://api.github.com/repos/nmrugg/stockfish.js/releases/tags/${RELEASE_TAG}`;


const FLAVORS = {
  full: { dir: 'public/engines', prefix: 'stockfish-19' },
  lite: { dir: 'public/stockfish-worker', prefix: 'stockfish-19-lite' },
};


function sizeText(bytes) {
  return bytes < 1024 * 1024
    ? `${Math.round(bytes / 1024)} КБ`
    : `${(bytes / 1024 / 1024).toFixed(1)} МБ`;
}


async function sizeOf(path) {
  try {
    return (await stat(path)).size;
  } catch {
    return null;
  }
}


async function releaseAssets() {
  const response = await fetch(RELEASE_API, {
    headers: { accept: 'application/vnd.github+json' },
  });
  if (!response.ok) {
    throw new Error(`GitHub API ответил ${response.status} ${response.statusText}`);
  }
  const release = await response.json();
  return new Map(release.assets.map((asset) => [asset.name, asset]));
}


async function download(assets, name, dir) {
  const asset = assets.get(name);
  if (!asset) throw new Error(`в релизе ${RELEASE_TAG} нет файла ${name}`);

  const target = `${dir}/${name}`;
  const existing = await sizeOf(target);
  if (existing === asset.size) {
    console.log(`= ${target} уже на месте (${sizeText(asset.size)})`);
    return;
  }

  const response = await fetch(asset.browser_download_url);
  if (!response.ok || !response.body) {
    throw new Error(`${name}: HTTP ${response.status} ${response.statusText}`);
  }
  await pipeline(Readable.fromWeb(response.body), createWriteStream(target));

  const written = await sizeOf(target);
  if (written !== asset.size) {
    throw new Error(
      `${name}: ожидалось ${asset.size} Б, записано ${written} Б — загрузка оборвалась`,
    );
  }
  console.log(`+ ${target} (${sizeText(written)})`);
}

async function main() {
  const requested = process.argv.slice(2);
  const flavors = requested.length > 0 && requested[0] !== 'all' ? requested : Object.keys(FLAVORS);

  for (const flavor of flavors) {
    if (!(flavor in FLAVORS)) {
      throw new Error(
        `неизвестная сборка «${flavor}»: доступны ${Object.keys(FLAVORS).join(', ')}`,
      );
    }
  }

  const assets = await releaseAssets();
  for (const flavor of flavors) {
    const { dir, prefix } = FLAVORS[flavor];
    await mkdir(dir, { recursive: true });
    for (const variant of ['', '-single']) {
      for (const extension of ['.js', '.wasm']) {
        await download(assets, `${prefix}${variant}${extension}`, dir);
      }
    }
  }

  if (flavors.includes('full')) {
    console.log(
      '\nПолные сборки не попадают в dist: положите их на хостинг в /engines/ (DEPLOY.md).',
    );
  }
}

main().catch((error) => {
  console.error(`\nНе удалось загрузить движок: ${error.message}`);
  process.exitCode = 1;
});
