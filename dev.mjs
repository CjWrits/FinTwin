import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';

function startProcess(name, command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    stdio: 'inherit',
    shell: isWindows,
  });

  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return child;
}

console.log('Starting Personal Financial Digital Twin (Backend + Frontend)...');
const serverProc = startProcess('API', 'npm', ['--prefix', 'server', 'run', 'dev'], process.cwd());
const clientProc = startProcess('WEB', 'npm', ['--prefix', 'client', 'run', 'dev'], process.cwd());

function shutdown() {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
