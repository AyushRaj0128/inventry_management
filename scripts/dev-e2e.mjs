import { spawn, spawnSync } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

const apiEnv = {
  ...process.env,
  NODE_ENV: 'test',
  PORT: process.env.PORT ?? '5000',
  MONGODB_URI:
    process.env.MONGODB_URI ?? 'mongodb://localhost:27017/stockflow_e2e?replicaSet=rs0',
  CLIENT_URL: process.env.CLIENT_URL ?? 'http://127.0.0.1:5173'
};

const webEnv = {
  ...process.env,
  VITE_API_URL: process.env.VITE_API_URL ?? 'http://127.0.0.1:5000/api'
};

const processes = [
  spawn(npmCmd, ['run', 'dev', '-w', '@stockflow/api'], {
    stdio: 'inherit',
    env: apiEnv,
    shell: isWindows
  }),
  spawn(npmCmd, ['run', 'dev', '-w', '@stockflow/web', '--', '--host', '127.0.0.1'], {
    stdio: 'inherit',
    env: webEnv,
    shell: isWindows
  })
];

function shutdown(code = 0) {
  for (const child of processes) {
    if (child.pid && isWindows) {
      spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } else if (!child.killed) {
      child.kill();
    }
  }
  process.exit(code);
}

for (const child of processes) {
  child.on('exit', (code) => {
    if (code && code !== 0) shutdown(code);
  });
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
