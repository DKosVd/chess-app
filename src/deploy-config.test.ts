import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { HOSTED_PLAYER_HOST, HOSTED_PLAYER_PATH } from './features/video/utils/video-source';



const CONFIG = readFileSync(
  fileURLToPath(new URL('../deploy/nginx.conf.example', import.meta.url)),
  'utf8',
);

 function locationBlock(
  uri: string,
): string {
  const start = CONFIG.indexOf(`location = ${uri} {`);
  expect(start, `в конфиге нет \`location = ${uri}\``).toBeGreaterThan(-1);
  const end = CONFIG.indexOf('\n    }', start);
  expect(end, `блок ${uri} не закрыт`).toBeGreaterThan(start);
  return CONFIG.slice(start, end);
}

describe('Конфиг хостинга: нет открытого прокси и SSRF', () => {
  
  const CODE = CONFIG.split('\n')
    .filter((line) => !line.trim().startsWith('#'))
    .join('\n');

  
  const targets = [...CODE.matchAll(/proxy_pass\s+([^;]+);/g)].map((m) => m[1]!.trim());

  it('цели `proxy_pass` — литеральные адреса, без переменных из запроса', () => {
    
    
    expect(targets.length).toBeGreaterThan(0);
    for (const target of targets) expect(target).not.toContain('$');
  });

  it('в конфиге нет `$arg_*`: адрес апстрима не берётся из query', () => {
    expect(CODE).not.toMatch(/\$arg_/);
  });

  it('`resolver` нет: все апстримы фиксированные', () => {
    
    
    
    expect(CODE).not.toMatch(/\bresolver\s+[\d.]/);
  });

  it('API проксируется на свой бэкенд, а не на произвольный хост', () => {
    
    const api = CONFIG.slice(CONFIG.indexOf('location /api/ {'));
    expect(api.slice(0, api.indexOf('\n    }'))).toContain('proxy_pass http://127.0.0.1:8080;');
  });

  it('обходного пути `/media-proxy` нет (он был открытым прокси)', () => {
    
    expect(CONFIG).not.toMatch(/location\s+\/media-proxy/);
  });
});

describe('Конфиг хостинга: прокси видео-страницы хостинга', () => {
  
  function prefixBlock(header: string): string {
    const start = CONFIG.indexOf(`location ${header} {`);
    expect(start, `в конфиге нет \`location ${header}\``).toBeGreaterThan(-1);
    return CONFIG.slice(start, CONFIG.indexOf('\n    }', start));
  }

  const block = prefixBlock(`^~ ${HOSTED_PLAYER_PATH}/`);

  it('апстрим — литеральный адрес того же хоста, что знает клиент', () => {
    
    
    
    expect(block).toContain(`proxy_pass https://${HOSTED_PLAYER_HOST}/;`);
    
    expect(block).toContain('proxy_ssl_server_name on;');
  });

  it('куки и токены наружу не уходят', () => {
    
    
    expect(block).toContain('proxy_set_header Cookie "";');
    expect(block).toContain('proxy_set_header Authorization "";');
  });

  it('только чтение: блок не стал «универсальным» шлюзом', () => {
    expect(block).toMatch(/limit_except GET HEAD OPTIONS \{\s*deny all;/);
  });

  it('кадру снимаются запреты на вставку, а свой `COEP` — `unsafe-none`', () => {
    
    
    expect(block).toContain('proxy_hide_header X-Frame-Options;');
    expect(block).toContain('proxy_hide_header Content-Security-Policy;');
    expect(block).toContain('add_header Cross-Origin-Embedder-Policy "unsafe-none" always;');
    
    expect(block).toContain('access_log off;');
  });
});

describe('Конфиг хостинга: кеш документа', () => {
  it('документ отдаётся с `no-cache`: `expires -1` в `location /`', () => {
    
    
    const root = CONFIG.slice(CONFIG.indexOf('    location / {'));
    const block = root.slice(0, root.indexOf('\n    }'));
    expect(block).toContain('expires -1;');
  });

  it('в блоке документа нет `add_header`: он рвёт наследование COOP/COEP', () => {
    
    const root = CONFIG.slice(CONFIG.indexOf('    location / {'));
    expect(root.slice(0, root.indexOf('\n    }'))).not.toContain('add_header');
    expect(CONFIG).toContain('add_header Cross-Origin-Opener-Policy same-origin always;');
    expect(CONFIG).toContain('add_header Cross-Origin-Embedder-Policy require-corp always;');
  });

  it('SPA-маршруты приводят к документу, а отсутствующий файл — 404', () => {
    
    
    expect(CONFIG).toContain('try_files $uri $uri/ /index.html =404;');
  });

  it('service worker, его регистрация и манифест — тоже без кеша', () => {
    
    for (const uri of ['/sw.js', '/registerSW.js', '/manifest.webmanifest']) {
      expect(locationBlock(uri)).toContain('no-cache');
    }
  });
});
