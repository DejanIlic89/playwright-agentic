import { spawn, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export type ManagedServer = {
  readonly url: string;
  readonly pid: number;
  stop(): Promise<void>;
};

export type ServerOptions = {
  // Arguments for the Node.js executable that runs the server.
  args: string[];
  env?: Record<string, string>;
  readyTimeoutMs?: number;
};

const demoServerPath = fileURLToPath(
  new URL('../../demo/server.mjs', import.meta.url),
);

// Starts the local demo app as a separate process on a free port.
export function startDemoServer(): Promise<ManagedServer> {
  return startServer({
    args: [demoServerPath],
    env: { PORT: '0', DEMO_EXIT_ON_STDIN_CLOSE: '1' },
  });
}

// Starts a Node.js server process and resolves once it prints its local URL.
export async function startServer({
  args,
  env = {},
  readyTimeoutMs = 10_000,
}: ServerOptions): Promise<ManagedServer> {
  const child = spawn(process.execPath, args, {
    env: { ...process.env, ...env },
    stdio: 'pipe',
  });
  let stdout = '';
  let stderr = '';
  let timer: NodeJS.Timeout | undefined;

  try {
    const url = await new Promise<string>((resolve, reject) => {
      const fail = (reason: string) =>
        reject(new Error(`Server ${reason}. stderr: ${stderr.trim()}`));

      // Both streams stay consumed, so the server never blocks on a full pipe.
      child.stderr.on('data', (chunk) => {
        stderr = (stderr + chunk).slice(-4000);
      });
      child.stdout.on('data', (chunk) => {
        stdout = (stdout + chunk).slice(-4000);
        const match = /(http:\/\/127\.0\.0\.1:\d+\/)\r?\n/.exec(stdout);
        if (match) resolve(match[1]);
      });
      child.on('error', (error) => fail(`could not start: ${error.message}`));
      // "close" follows the end of the output streams, so stderr is complete.
      child.on('close', (code) => fail(`exited with code ${code}`));
      timer = setTimeout(
        () => fail(`was not ready after ${readyTimeoutMs} ms`),
        readyTimeoutMs,
      );
    });

    return { url, pid: child.pid!, stop: () => stopProcess(child) };
  } catch (error) {
    await stopProcess(child);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function stopProcess(child: ChildProcess): Promise<void> {
  // No pid means the process never started.
  if (child.pid === undefined) return;
  if (child.exitCode !== null || child.signalCode !== null) return;

  const exited = new Promise((resolve) => child.once('exit', resolve));
  child.kill();
  const forceKill = setTimeout(() => child.kill('SIGKILL'), 5_000);
  await exited;
  clearTimeout(forceKill);
}
