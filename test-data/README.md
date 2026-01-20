# Test Data Organization

This directory contains all test data for the automation framework, organized by type and purpose.

## Directory Structure

```
test-data/
├── api/                    # API-specific test data
│   ├── endpoints.json      # API endpoint configurations
│   ├── payloads/          # Request payload templates
│   └── responses/         # Expected response templates
├── ui/                     # UI-specific test data
│   ├── forms/             # Form fill data
│   ├── validations/       # Validation test data
│   └── locators/          # Dynamic locator data
├── environments/           # Environment-specific data
│   ├── dev.json           # Dev environment data
│   ├── staging.json       # Staging environment data
│   └── prod.json          # Production environment data
├── users/                  # User personas and credentials
│   ├── personas.json      # User personas (roles, permissions)
│   └── test-accounts.json # Test account details
└── common/                # Shared test data
    ├── constants.json     # Global constants
    └── messages.json      # Expected messages/errors
```

## Usage Examples

### 1. Static Test Data (JSON files)

```javascript
// Load user personas
const personas = require('../../test-data/users/personas.json');
const adminUser = personas.admin;

// Load API endpoints
const endpoints = require('../../test-data/api/endpoints.json');
const userEndpoint = endpoints.users;
```

### 2. Dynamic Test Data (using TestDataFactory)

```javascript
const { test } = require('@your-company/playwright-framework');

test('Create dynamic user', async ({ testData }) => {
    // Generate random user data
    const user = testData.factory.user.generate();
    
    // Or build with overrides
    const customUser = testData.factory.user.build({
        role: 'admin',
        country: 'USA'
    });
});
```

### 3. Environment-Specific Data

```javascript
// Automatically loaded based on ENV variable
const envData = require(`../../test-data/environments/${process.env.ENV || 'dev'}.json`);
```

## Best Practices

1. **Separate Static vs Dynamic Data**
   - Static: Reference data, endpoints, constants
   - Dynamic: Use TestDataFactory for random/unique data

2. **Environment Isolation**
   - Keep environment-specific data in separate files
   - Never commit sensitive data (use .env files)

3. **Data Versioning**
   - Version your test data schemas
   - Document breaking changes

4. **Data Cleanup**
   - Track generated test data for cleanup
   - Use fixtures for automatic cleanup

## Security Notes

- Never commit real credentials
- Use environment variables for sensitive data
- Mask sensitive data in logs
- Rotate test credentials regularly