module.exports = {
  env: {
    browser: true,
    node: true,
    'playwright/test': true,
  },
  extends: [
    'eslint:recommended',
    'plugin:playwright/recommended',
  ],
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: 'module',
  },
  rules: {
    // Add any custom rules here
  },
};
