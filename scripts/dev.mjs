import { spawn, spawnSync } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

const processes = [
  spawn(npmCmd, ['run', 'dev', '-w', '@stockflow/api'], { stdio: 'inherit', shell: isWindows }),
  spawn(npmCmd, ['run', 'dev', '-w', '@stockflow/web'], { stdio: 'inherit', shell: isWindows })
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
