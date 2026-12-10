import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { cp, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

// Run outside the checkout so the app cannot load its .env or Vite's hot file.
const cwd = await mkdtemp(join(tmpdir(), 'rust-episode-browser-'));

try {
    await mkdir(join(cwd, 'public'));
    await mkdir(join(cwd, 'resources'));
    await cp('public/build', join(cwd, 'public/build'), { recursive: true });
    await cp('public/mark.svg', join(cwd, 'public/mark.svg'));
    await cp('resources/views', join(cwd, 'resources/views'), { recursive: true });

    const executable = process.platform === 'win32' ? 'rust-is-not-hard.exe' : 'rust-is-not-hard';
    const child = spawn(resolve('target', 'debug', executable), {
        cwd,
        stdio: ['ignore', 'inherit', 'inherit'],
        env: {
            APP_ENV: 'testing',
            APP_DEBUG: 'false',
            APP_KEY: `base64:${randomBytes(32).toString('base64')}`,
            APP_URL: 'http://127.0.0.1',
            SERVER_HOST: '127.0.0.1',
            SERVER_PORT: '0',
            SESSION_DRIVER: 'cookie',
            CACHE_STORE: 'memory',
            QUEUE_CONNECTION: 'sync',
            INERTIA_SSR: 'false',
            OTEL_SDK_DISABLED: 'true',
        },
    });

    const stop = () => child.kill('SIGTERM');
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
    try {
        const [code, signal] = await once(child, 'exit');
        process.exitCode = code ?? (signal === 'SIGTERM' ? 0 : 1);
    } finally {
        process.off('SIGINT', stop);
        process.off('SIGTERM', stop);
    }
} finally {
    await rm(cwd, { recursive: true, force: true });
}
