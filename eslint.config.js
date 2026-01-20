const js = require('@eslint/js');

module.exports = [
  // Base configuration for all JS files
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: 'commonjs',
      globals: {
        // Node.js globals
        browser: 'readonly',
        node: 'readonly',
        console: 'readonly',
        process: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        Buffer: 'readonly',
        global: 'readonly',
        module: 'readonly',
        require: 'readonly',
        exports: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        // Browser globals (for browser context code)
        window: 'readonly',
        document: 'readonly',
        localStorage: 'readonly',
        performance: 'readonly',
        PerformanceObserver: 'readonly',
        URL: 'readonly',
        fetch: 'readonly',
        navigator: 'readonly'
      }
    },
    rules: {
      ...js.configs.recommended.rules,
      // Relaxed rules for automation framework
      'no-unused-vars': ['warn', { 
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_|^error$' 
      }],
      'no-console': 'off', // Allow console.log in automation
      'prefer-const': 'warn',
      'no-var': 'warn',
      'no-empty-pattern': 'off', // Allow empty patterns for fixtures
      'no-undef': 'warn', // Warn instead of error for undefined vars
      'no-useless-escape': 'warn',
      'no-async-promise-executor': 'warn'
    }
  },
  
  // Configuration specific to test files
  {
    files: ['tests/**/*.js', '**/*.spec.js', '**/*.test.js'],
    rules: {
      'no-console': 'off',
      'no-unused-vars': ['warn', { 
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_|^page$|^config$|^error$|^metrics$' 
      }]
    },
    languageOptions: {
      globals: {
        // Playwright/test globals
        test: 'readonly',
        expect: 'readonly',
        describe: 'readonly',
        beforeAll: 'readonly',
        afterAll: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly'
      }
    }
  },
  
  // Configuration for framework source files
  {
    files: ['packages/**/*.js'],
    rules: {
      'no-console': 'warn', // Warn about console in framework files
      'prefer-const': 'warn',
      'no-var': 'error'
    }
  },
  
  // Configuration for ES modules
  {
    files: ['**/test-data-generator.js'],
    languageOptions: {
      sourceType: 'module'
    }
  },
  
  // Configuration for config and script files
  {
    files: ['config/**/*.js', '*.config.js', 'global-*.js', 'scripts/**/*.js'],
    languageOptions: {
      sourceType: 'commonjs'
    },
    rules: {
      'no-console': 'off', // Allow console in config/script files
      'no-unused-vars': ['warn', { 
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_|^config$|^error$' 
      }]
    }
  },
  
  // Ignore patterns
  {
    ignores: [
      'node_modules/**',
      'artifacts/**',
      'allure-results/**',
      'test-results/**',
      'coverage/**',
      '*.min.js'
    ]
  }
];