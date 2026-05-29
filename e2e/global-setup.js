const { execSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

module.exports = async function globalSetup() {
  const root = path.resolve(__dirname, '..');
  const backendEnv = path.join(root, 'backend/.env');
  const backendEnvExample = path.join(root, 'backend/.env.example');
  if (!fs.existsSync(backendEnv) && fs.existsSync(backendEnvExample)) {
    fs.copyFileSync(backendEnvExample, backendEnv);
  }

  const frontendEnv = path.join(root, 'frontend/.env');
  const frontendEnvExample = path.join(root, 'frontend/.env.example');
  if (!fs.existsSync(frontendEnv) && fs.existsSync(frontendEnvExample)) {
    fs.copyFileSync(frontendEnvExample, frontendEnv);
  }

  execSync('npm run init-db:force', { cwd: root, stdio: 'inherit', env: process.env });
};
