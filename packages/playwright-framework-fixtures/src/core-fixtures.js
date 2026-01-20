const { 
    loadConfig, 
    logger, 
    testDataFactory,
    testDataLoader,
    featureLoader 
} = require('@adp-marketplace/playwright-framework');

// Import allure for enhanced reporting
let allure = null;
try {
    allure = require('allure-playwright').allure;
} catch (error) {
    // Allure not available - that's okay, we'll provide a mock
}

/**
 * Core framework fixtures that are reusable across all projects
 * These provide fundamental functionality for testing
 */
const coreFixtures = {
    // Navigation Fixture
    navigateTo: async ({ page }, use) => {
        const navigate = async (path = '') => {
            const config = loadConfig();
            const url = new URL(path, config.baseURL).toString();
            logger.info(`Navigating to: ${url}`);
            await page.goto(url);
        };
        await use(navigate);
    },

    // Environment Config Fixture
    config: async ({}, use) => {
        await use(loadConfig());
    },

    // Test Data Fixture (combines factory and static data loader)
    testData: async ({}, use) => {
        const testData = {
            factory: testDataFactory,
            static: testDataLoader,
            // Helper methods for convenience
            getEndpoint: (service, endpoint) => testDataLoader.api.getEndpoint(service, endpoint),
            getPersona: (role) => testDataLoader.users.getPersona(role),
            getConstant: (path) => {
                const parts = path.split('.');
                let value = testDataLoader.common.constants;
                for (const part of parts) {
                    value = value[part];
                    if (!value) return null;
                }
                return value;
            }
        };
        await use(testData);
    },

    // Logger Fixture
    logger: async ({}, use) => {
        await use(logger);
    },

    // Feature Loader Fixture
    featureLoader: async ({}, use) => {
        await use(featureLoader);
    },

    // Allure Enhanced Reporting Fixture
    allure: async ({}, use) => {
        // Create enhanced allure wrapper
        const allureWrapper = {
            // Core Allure methods
            epic: (name) => allure?.epic(name),
            feature: (name) => allure?.feature(name),
            story: (name) => allure?.story(name),
            severity: (level) => allure?.severity(level),
            owner: (name, email) => allure?.owner(name),
            tag: (...tags) => tags.forEach(tag => allure?.tag(String(tag))),
            label: (name, value) => allure?.label(String(name), String(value)),
            parameter: (name, value) => allure?.parameter(String(name), String(value)),
            description: (text) => allure?.description(text),
            
            // Links and issues
            link: (name, url, type = 'custom') => allure?.link(url, name, type),
            issue: (name, url, type = 'issue') => allure?.issue(name, url),
            
            // Attachments
            attachment: (name, content, type = 'text/plain') => allure?.attachment(name, content, type),
            
            // Steps
            step: async (name, body) => {
                if (allure && allure.step) {
                    return allure.step(name, body);
                } else {
                    // Fallback for when allure is not available
                    logger.info(`Step: ${name}`);
                    return body ? await body() : undefined;
                }
            },
            
            // Environment info
            addEnvironmentInfo: (name, value) => {
                if (allure?.addEnvironmentInfo) {
                    allure.addEnvironmentInfo(name, value);
                } else {
                    logger.info(`Environment: ${name} = ${value}`);
                }
            },
            
            // Helper methods
            addBehavior: (epic, feature, story) => {
                if (epic) allureWrapper.epic(epic);
                if (feature) allureWrapper.feature(feature);
                if (story) allureWrapper.story(story);
            },
            
            // New methods for compatibility
            addTags: (...tags) => {
                tags.forEach(tag => allure?.tag(String(tag)));
            },
            
            setSeverity: (severity) => allure?.severity(severity),
            setOwner: (name, contact) => {
                allure?.owner(String(name));
                if (contact) allure?.parameter('Contact', String(contact));
            },
            setLayer: (layer) => allure?.label('layer', String(layer)),
            addLinks: (links) => {
                if (links.issue) allure?.issue(links.issue.name, links.issue.url);
                if (links.tms) allure?.tms(links.tms.name, links.tms.url);
                if (links.documentation) allure?.link(links.documentation.url, links.documentation.name, 'documentation');
            }
        };
        
        await use(allureWrapper);
    }
};

module.exports = { coreFixtures };