import { spawn, spawnSync } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npxCmd = isWindows ? 'npx.cmd' : 'npx';
const args = process.argv.slice(2);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function isReady(url) {
  try {
    const response = await fetch(url);
    return response.ok;
  } catch {
    return false;
  }
}

async function waitFor(url, label) {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    if (await isReady(url)) return;
    await sleep(1000);
  }

  throw new Error(`${label} did not become ready at ${url}`);
}

function killTree(child) {
  if (!child?.pid) return;

  if (isWindows) {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    return;
  }

  child.kill('SIGTERM');
}

async function main() {
  const apiUrl = 'http://127.0.0.1:5000/api/health';
  const webUrl = 'http://127.0.0.1:5173';
  const existingServers = (await isReady(apiUrl)) && (await isReady(webUrl));
  let serverProcess;

  if (!existingServers) {
    serverProcess = spawn(process.execPath, ['scripts/dev-e2e.mjs'], {
      stdio: 'inherit',
      env: {
        ...process.env,
        MONGODB_URI:
          process.env.MONGODB_URI ?? 'mongodb://localhost:27017/stockflow_e2e?replicaSet=rs0'
      }
    });
  }

  try {
    await waitFor(apiUrl, 'API');
    await waitFor(webUrl, 'Web app');

    const playwright = spawn(npxCmd, ['playwright', 'test', ...args], {
      stdio: 'inherit',
      shell: isWindows,
      env: process.env
    });

    const code = await new Promise((resolve) => {
      playwright.on('exit', (exitCode) => resolve(exitCode ?? 1));
      playwright.on('error', () => resolve(1));
    });

    process.exitCode = Number(code);
  } finally {
    if (serverProcess) {
      killTree(serverProcess);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
