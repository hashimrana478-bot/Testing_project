// Removes generated output so every run starts from a clean slate.
const fs = require('node:fs');

for (const dir of ['allure-results', 'allure-report', 'reports', 'screenshots']) {
  fs.rmSync(dir, { recursive: true, force: true });
}
console.log('Cleaned allure-results, allure-report, reports, screenshots');
