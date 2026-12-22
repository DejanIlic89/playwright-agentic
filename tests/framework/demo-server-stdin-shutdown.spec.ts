import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';

const serverPath = fileURLToPath(
  new URL('../../demo/server.mjs', import.meta.url),
);

test('a managed demo server exits when its stdin closes', async () => {
  const child = spawn(process.execPath, [serverPath], {
    env: { ...process.env, PORT: '0', DEMO_EXIT_ON_STDIN_CLOSE: '1' },
    stdio: 'pipe',
  });

  try {
    await once(child.stdout, 'data');
    const exited = once(child, 'exit');

    // The same happens when the parent process dies.
    child.stdin.end();

    expect((await exited)[0]).toBe(0);
  } finally {
    child.kill();
  }
});
