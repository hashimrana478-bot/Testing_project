require('dotenv').config();

const browser = process.env.BROWSER || 'chromium';

module.exports = {
  default: {
    requireModule: ['ts-node/register'],
    require: ['src/support/**/*.ts', 'src/steps/**/*.ts'],
    paths: ['features/**/*.feature'],
    format: [
  'progress',
  'allure-cucumberjs/reporter:reports/allure-formatter.log',
  'html:reports/cucumber-report.html',
  'json:reports/cucumber-report.json',
],
    formatOptions: {
      resultsDir: 'allure-results',
      // Shows up in the "Environment" widget of the Allure report
      environmentInfo: {
        Browser: browser,
        'Base URL': process.env.BASE_URL || 'https://www.saucedemo.com',
        Node: process.version,
        OS: process.platform,
      },
    },
    parallel: Number(process.env.PARALLEL || 2),
    retry: Number(process.env.RETRY || 0),
    tags: process.env.TAGS || undefined,
  },
};
