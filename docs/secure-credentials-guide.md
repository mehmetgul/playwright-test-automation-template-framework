# Simple Credentials Management Guide

## Overview

This guide explains the **simple and effective** approach to managing test credentials securely, avoiding DevSecOps warnings about hard-coded credentials.

## Problem

Hard-coded credentials in test files trigger security warnings from DevSecOps tools because:
- Credentials are exposed in source code
- They can be accidentally committed to repositories
- They're visible in logs and CI/CD outputs
- They don't support environment-specific configurations

## Simple Solution: Environment-Specific .env Files

We use **environment-specific .env files** that load automatically based on your `ENV` variable:

- **`.env.dev`** - Development credentials
- **`.env.staging`** - Staging credentials  
- **`.env.prod`** - Production credentials
- **`.env.local`** - Local overrides (highest priority)

## Architecture Decision

### Why `src/utils/credentials.js` (not in framework packages)?

```
✅ CORRECT:
src/utils/credentials.js          → Project-specific (The Internet demo site)

❌ WRONG:
packages/playwright-framework/    → Reusable framework components
```

**Reasoning:**
- **Framework packages** = Generic, reusable across all projects
- **src/utils/** = Project-specific helpers (like page objects)
- **Credentials are test-specific** = They belong with your test code, not the framework

## Architecture

### Components

- **`src/utils/credentials.js`** - Project-specific utility for reading environment variables
- **`config-loader.js`** - Framework utility that loads environment-specific .env files
- **`.env.{environment}`** - Environment-specific credential files (git-ignored)

## Usage

### 1. In Page Objects

```javascript
const { getTheInternetCredentials } = require('../../utils/credentials');

class LoginPage extends BasePage {
    async loginWithValidCredentials() {
        const credentials = getTheInternetCredentials();
        return await this.login(credentials.username, credentials.password);
    }
}
```

### 2. In Test Files

```javascript
const { getTheInternetCredentials, getInvalidCredentials } = require('../../../src/utils/credentials');

test('Login Test', async () => {
    // Get valid credentials
    const validCreds = getTheInternetCredentials();
    
    // Get invalid credentials for testing
    const invalidCreds = getInvalidCredentials();
});
```

## Setup Instructions

### Step 1: Create Environment-Specific .env Files

Create these files in your project root (they're git-ignored):

**`.env.dev`**
```bash
# Development Environment Credentials
THE_INTERNET_USERNAME=your_dev_username
THE_INTERNET_PASSWORD=your_dev_password
```

**`.env.staging`**  
```bash
# Staging Environment Credentials
THE_INTERNET_USERNAME=your_staging_username
THE_INTERNET_PASSWORD=your_staging_password
```

**`.env.prod`**
```bash
# Production Environment Credentials  
THE_INTERNET_USERNAME=your_prod_username
THE_INTERNET_PASSWORD=your_prod_password
```

> 💡 **Credential Values**: For The Internet demo site (herokuapp.com/login), check your team's credential vault or contact your test lead for the correct username and password values.

### Step 2: Run Tests with Environment

```bash
# Development environment
ENV=dev npm test

# Staging environment  
ENV=staging npm test

# Production environment
ENV=prod npm test
```

The framework automatically loads the correct `.env.{environment}` file!

## Alternative Approaches

### Option A: Integrate into Page Objects
```javascript
// src/pageObjects/theInternet/LoginPage.js
class LoginPage extends BasePage {
    getCredentials() {
        return {
            username: process.env.THE_INTERNET_USERNAME,
            password: process.env.THE_INTERNET_PASSWORD
        };
    }
    
    async loginWithValidCredentials() {
        const creds = this.getCredentials();
        return await this.login(creds.username, creds.password);
    }
}
```

### Option B: Add to BasePage
```javascript
// src/pageObjects/common/BasePage.js
class BasePage {
    getTheInternetCredentials() {
        return {
            username: process.env.THE_INTERNET_USERNAME,
            password: process.env.THE_INTERNET_PASSWORD
        };
    }
}
```

### Option C: Current Approach (Recommended)
```javascript
// src/utils/credentials.js - Separate utility
// Clean separation of concerns
// Easy to test and maintain
```

## Best Practices

### 1. Git Security

Add these files to `.gitignore`:
```
.env
.env.local
**/credentials.json
```

### 2. CI/CD Pipeline Setup

Set environment variables in your CI/CD system:

**GitHub Actions:**
```yaml
env:
  THE_INTERNET_USERNAME: ${{ secrets.THE_INTERNET_USERNAME }}
  THE_INTERNET_PASSWORD: ${{ secrets.THE_INTERNET_PASSWORD }}
```

**Jenkins:**
```groovy
environment {
    THE_INTERNET_USERNAME = credentials('the-internet-username')
    THE_INTERNET_PASSWORD = credentials('the-internet-password')
}
```

### 3. Local Development

1. Copy `.env.example` to `.env`
2. Fill in your test credentials
3. The framework will automatically load them

### 4. Validation

Check which credential source is being used:

```javascript
const source = credentialsManager.getCredentialSource('theInternet', 'valid');
console.log(`Using credentials from: ${source}`); // environment, config, or testData
```

## Security Benefits

- ✅ No hard-coded credentials in source code
- ✅ Environment-specific credential management
- ✅ CI/CD pipeline support
- ✅ Secure fallback mechanisms
- ✅ DevSecOps compliance
- ✅ Audit trail of credential sources

## Migration from Hard-coded Credentials

1. **Move credentials** from code to external sources
2. **Update page objects** to use `credentialsManager`
3. **Update test files** to load credentials dynamically
4. **Set up environment variables** in CI/CD
5. **Test all credential sources** work correctly

## Troubleshooting

### Credentials Not Found Error

If you get "Credentials not found" errors:

1. Check the credential source priority
2. Verify environment variable names match exactly
3. Ensure config files have correct structure
4. Validate test-data files exist and are valid JSON

### Debugging Credential Loading

```javascript
// Check what sources are available
console.log('Credential source:', credentialsManager.getCredentialSource('theInternet', 'valid'));

// Validate credentials exist
if (credentialsManager.validateCredentials('theInternet', 'valid')) {
    console.log('Credentials are available');
} else {
    console.log('Credentials not found or invalid');
}
```

## Adding New Credential Sources

To add credentials for a new service:

1. **Add environment variables** following the pattern:
   ```bash
   NEW_SERVICE_USERNAME=username
   NEW_SERVICE_PASSWORD=password
   ```

2. **Update credentials-manager.js** in the `loadFromEnvironment()` method:
   ```javascript
   if (process.env.NEW_SERVICE_USERNAME && process.env.NEW_SERVICE_PASSWORD) {
       envCredentials.newService = {
           username: process.env.NEW_SERVICE_USERNAME,
           password: process.env.NEW_SERVICE_PASSWORD
       };
   }
   ```

3. **Use in tests**:
   ```javascript
   const creds = credentialsManager.getCredentials('newService', 'valid');
   ``` 