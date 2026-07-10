import { spawn } from 'child_process';

console.log('🚀 Launching Next.js dev server, ignoring extra arguments...');

const child = spawn('npx', ['next', 'dev', '-p', '3000', '-H', '0.0.0.0'], {
  stdio: 'inherit',
  shell: true
});

child.on('close', (code) => {
  process.exit(code);
});
