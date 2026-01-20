# 🖥️ CLI Reference

> Complete reference for all available npm scripts and commands

## Overview

This framework provides a comprehensive set of npm scripts for different testing scenarios, environments, and maintenance tasks. All commands are designed to be composable and environment-aware.

## Table of Contents

- [Test Execution](#test-execution)
- [Environment-Specific Testing](#environment-specific-testing)
- [Tag-Based Testing](#tag-based-testing)
- [Reporting Commands](#reporting-commands)
- [Maintenance Commands](#maintenance-commands)
- [Development Commands](#development-commands)
- [Advanced Usage](#advanced-usage)

## Test Execution

### Basic Test Commands

```bash
# Run all tests (includes cleanup)
npm test

# Run all tests with full coverage
npm run test:all
```

**What it does:**
- Runs cleanup before tests
- Executes tests on Chromium by default
- Generates test artifacts

### Environment-Specific Testing

```bash
# Development environment
npm run test:dev

# Staging environment
npm run test:staging

# Production environment
npm run test:prod

# All environments sequentially
npm run test:all
```

**Environment Configuration:**
- `test:dev` - Uses `config/dev.json`
- `test:staging` - Uses `config/staging.json` 
- `test:prod` - Uses `config/prod.json`

## Tag-Based Testing

### Smoke Tests
> Critical functionality tests for quick validation

```bash
# Smoke tests - default environment
npm run smoke-test

# Smoke tests - specific environments
npm run smoke-test:dev
npm run smoke-test:staging
npm run smoke-test:prod
```

**Usage:** Run before deployments or after major changes

### Regression Tests
> Comprehensive test coverage for full validation

```bash
# Regression tests - default environment
npm run regression-test

# Regression tests - development
npm run regression-test:dev
```

**Usage:** Run during release cycles or major feature development

### Specialized Test Types

```bash
# API tests only
npm run api-test

# Visual regression tests
npm run visual-test

# Accessibility tests
npm run a11y-test

# Custom tag filtering
npm run test:tag "@yourCustomTag"
```

## Reporting Commands

### Allure Reports

```bash
# Generate Allure report from existing results
npm run allure:generate

# Generate and open report in browser
npm run allure:open

# Generate and serve report (auto-opens browser)
npm run allure:serve

# Check Allure setup and configuration
npm run allure:check
```

**Report Locations:**
- Results: `allure-results/`
- Generated reports: `artifacts/allure/allure-report/`

### Playwright Reports

```bash
# Open Playwright HTML report
npx playwright show-report

# Open Playwright trace viewer
npx playwright show-trace trace.zip
```

## Maintenance Commands

### Cleanup Commands

```bash
# Clean all test artifacts
npm run clean

# Clean only Allure reports and results
npm run clean:allure
```

**What gets cleaned:**
- `clean` - All test artifacts, screenshots, videos
- `clean:allure` - Allure results and generated reports

### Code Quality

```bash
# Run ESLint on source and test files
npm run lint

# Fix automatically fixable ESLint issues
npm run lint:fix
```

## Development Commands

### Debugging

```bash
# Run tests in headed mode (visible browser)
npm test -- --headed
npm run smoke-test:dev -- --headed

# Alternative: Set CI=false for headed mode
CI=false npm test
CI=false npm run smoke-test:dev

# Run with Playwright inspector (debugging mode)
PWDEBUG=1 npm test

# Run specific test file
npm test -- tests/specific-test.spec.js

# Run tests matching pattern
npm test -- --grep "login"
```

### Browser Selection

```bash
# Run on specific browser
npm test -- --project=Chromium
npm test -- --project=Firefox
npm test -- --project=WebKit     # Safari engine

# Run on multiple browsers
npm test -- --project=Chromium --project=Firefox

# Run all available browsers (default: Chromium, Firefox, WebKit)
npm test                          # Runs on all configured browsers
```

### Sequential vs Parallel Execution

```bash
# Sequential execution (one test at a time)
npm test -- --workers=1

# Parallel execution with specific worker count
npm test -- --workers=2          # 2 parallel workers
npm test -- --workers=4          # 4 parallel workers

# Disable parallel execution completely
npm test -- --fully-parallel=false

# Single browser + sequential execution
npm test -- --project=Chromium --workers=1
```

### Common Execution Patterns

```bash
# Single browser, one test at a time (most controlled)
npm test -- --project=Chromium --workers=1

# Single browser, parallel execution (faster)
npm test -- --project=Chromium --workers=4

# All browsers, sequential per browser (thorough but slow)
npm test -- --workers=1

# All browsers, parallel execution (fastest, default)
npm test -- --workers=6
```

### Browser-Specific Scripts

```bash
# Individual browser testing
npm run test:chromium                    # Chromium only
npm run test:firefox                     # Firefox only  
npm run test:webkit                      # WebKit (Safari) only

# Sequential execution (one test at a time)
npm run test:sequential                  # All browsers, sequential
npm run test:chromium-sequential         # Chromium only, sequential

# Browser-specific smoke tests
npm run smoke-test:chromium              # Chromium smoke tests
npm run smoke-test:firefox               # Firefox smoke tests
npm run smoke-test:webkit                # WebKit smoke tests
npm run smoke-test:sequential            # All browsers, sequential
npm run smoke-test:chromium-sequential   # Chromium smoke, sequential
```

### 🎯 Quick Reference: One Browser at a Time

**For maximum control and easier debugging:**

```bash
# Method 1: Using new convenience scripts
npm run test:chromium-sequential         # Chromium only, one test at a time
npm run smoke-test:chromium-sequential   # Chromium smoke tests, sequential

# Method 2: Manual command line
npm test -- --project=Chromium --workers=1
npm run smoke-test -- --project=Chromium --workers=1

# Method 3: Environment + headed mode for debugging
CI=false npm run smoke-test:chromium-sequential -- --headed
```

**Quick browser switching:**
```bash
# Test same scenario on different browsers
npm run smoke-test:chromium-sequential
npm run smoke-test:firefox-sequential  
npm run smoke-test:webkit-sequential
```

## Advanced Usage

### Custom Environment Variables

```bash
# Set custom environment
ENV=custom npm test

# Enable debug logging
DEBUG=true npm test

# Run with custom timeout
TIMEOUT=60000 npm test

# Combine multiple variables
ENV=dev DEBUG=true npm run smoke-test
```

### Playwright CLI Options

```bash
# Run tests in parallel
npm test -- --workers=4

# Run tests with retries
npm test -- --retries=2

# Run tests with specific timeout
npm test -- --timeout=30000

# Run tests with reporter
npm test -- --reporter=html

# Run tests with specific config
npm test -- --config=playwright.config.js
```

### Tag Combinations

```bash
# Multiple tags (AND logic)
npm test -- --grep "@smoke.*@critical"

# Multiple tags (OR logic)
npm test -- --grep "@smoke|@critical"

# Exclude tags
npm test -- --grep "^(?!.*@skip).*$"

# Complex tag patterns
npm test -- --grep "@smoke.*@api.*@critical"
```

## Command Recipes

### Quick Development Workflow

```bash
# 1. Clean and run smoke tests on dev
npm run clean && npm run smoke-test:dev

# 2. If smoke tests pass, run full regression
npm run regression-test:dev

# 3. Generate report
npm run allure:open
```

### Pre-Deployment Validation

```bash
# 1. Clean everything
npm run clean:allure

# 2. Run smoke tests on staging
npm run smoke-test:staging

# 3. If successful, run critical regression tests
npm run regression-test:staging

# 4. Generate comprehensive report
npm run allure:serve
```

### Local Development Testing

```bash
# Quick feedback loop
npm run clean && npm run smoke-test:dev -- --headed

# Test specific feature
npm test -- --grep "@feature-name" --headed

# Debug failing test
PWDEBUG=1 npm test -- tests/failing-test.spec.js
```

### CI/CD Pipeline Commands

```bash
# Stage 1: Lint and smoke tests
npm run lint && npm run smoke-test:staging

# Stage 2: Full regression (if smoke passes)
npm run regression-test:staging

# Stage 3: Generate reports
npm run allure:generate

# Stage 4: Production smoke test (after deployment)
npm run smoke-test:prod
```

## Environment Configuration

### Available Environments

| Environment | Config File | Purpose |
|-------------|-------------|---------|
| `dev` | `config/dev.json` | Development testing |
| `staging` | `config/staging.json` | Pre-production validation |
| `prod` | `config/prod.json` | Production monitoring |
| `dit` | `config/dit.json` | DIT environment (default) |

### Environment-Specific Features

```bash
# Development - includes debug features
ENV=dev npm test

# Staging - production-like testing
ENV=staging npm test

# Production - minimal, non-intrusive tests
ENV=prod npm run smoke-test
```

## Troubleshooting Commands

### Common Issues

```bash
# Check Playwright installation
npx playwright --version

# Install/update browsers
npx playwright install

# Check test configuration
npm test -- --list

# Verify Allure setup
npm run allure:check

# Clean everything and reinstall
npm run clean && npm install && npx playwright install
```

### Debug Information

```bash
# Show test plan without running
npm test -- --list

# Show configuration
npm test -- --config=playwright.config.js --list

# Verbose output
npm test -- --reporter=list

# Show trace information
npm test -- --trace=on
```

## Best Practices

### 1. Always Clean Before Important Runs
```bash
# ✅ Good
npm run clean && npm run smoke-test:prod

# ❌ Not recommended
npm run smoke-test:prod
```

### 2. Use Appropriate Test Types
```bash
# ✅ Good - Quick validation
npm run smoke-test:dev

# ✅ Good - Comprehensive testing
npm run regression-test:staging

# ❌ Overkill - Full regression for small changes
npm run regression-test:prod
```

### 3. Environment-Specific Commands
```bash
# ✅ Good - Environment-specific
npm run smoke-test:staging

# ❌ Less clear - Generic with ENV
ENV=staging npm run smoke-test
```

### 4. Combine Commands for Workflows
```bash
# ✅ Good - Complete workflow
npm run clean && npm run smoke-test:dev && npm run allure:open

# ❌ Manual - Running separately
npm run clean
npm run smoke-test:dev
npm run allure:open
```

---

**Next Steps:**
- [⚡ Quick Start Guide](./quick-start.md) - Basic usage examples
- [📝 Test Creation Guide](./test-creation-guide.md) - Writing tests
- [📊 Allure Reports](./allure-reports.md) - Report configuration