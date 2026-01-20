const { test, expect } = require('@your-company/playwright-framework');
const { DataConsistencyPage } = require("../../../src/pageObjects/homepage/DataConsistencyPage");
const { NavigationPage } = require('@your-company/playwright-framework');
const { logger } = require('@your-company/playwright-framework');

test.use({ headless: false });

test.describe('@regression @description=Data Consistency and Format Verification', () => {
    let dataConsistencyPage;
    let navigationPage;

    test.beforeEach(async ({ page }) => {
        dataConsistencyPage = new DataConsistencyPage(page);
        navigationPage = new NavigationPage(page);
        await navigationPage.navigateTo(); // Default navigation to the base URL
    });

    test('@MKPMNGINT-T679 - Verify that each domain and source name is displayed in the correct case without leading or trailing whitespace', async () => {
        const domainNames = await dataConsistencyPage.getDomainNames();
        const sourceNames = await dataConsistencyPage.getSourceNames();

        logger.info('Domain Names:', domainNames);
        logger.info('Source Names:', sourceNames);

        expect(domainNames).toBeTruthy(); // Ensure domainNames is not null or undefined
        expect(domainNames.length).toBeGreaterThan(0); // Ensure domainNames is not empty
        expect(sourceNames).toBeTruthy(); // Ensure sourceNames is not null or undefined
        expect(sourceNames.length).toBeGreaterThan(0); // Ensure sourceNames is not empty 

        // Verify domain names
        domainNames.forEach((name) => {
            expect(name).not.toMatch(/^\s|\s$/); // No leading or trailing spaces
        });

        // Verify source names
        sourceNames.forEach((name) => {
            expect(name).not.toMatch(/^\s|\s$/); // No leading or trailing spaces
        });
    });

    test('@MKPMNGINT-T678 - Verify that numbers in the API Summary by Domain widget are formatted correctly', async () => {
        const domainNumbers = await dataConsistencyPage.getDomainNumbers();

        expect(domainNumbers).toBeTruthy;
        expect(domainNumbers.length).toBeGreaterThanOrEqual(0);

        domainNumbers.forEach(number => {
            expect(Number.isInteger(number)).toBe(true);
            expect(number).toBeGreaterThanOrEqual(0);
        });
    });

    test('@MKPMNGINT-T677 - Verify that the date format in each environment section follows the expected format (MM/DD/YYYY)', async () => {
        const dates = await dataConsistencyPage.getEnvironmentDates();

        dates.forEach(date => {
            expect(date).toMatch(/^(0?[1-9]|1[0-2])\/(0?[1-9]|[12]\d|3[01])\/\d{4}$/); // 01/12/2000 or 1/12/2000 format
        });
    });

    test('@MKPMNGINT-T673 - Verify that each source name is unique in the API Sources widget', async () => {
        const sourceNames = await dataConsistencyPage.getSourceNamesToCompare();

        // Log for debugging
        logger.info('Source Names:', sourceNames);

        // Ensure the list is not empty
        expect(sourceNames).toBeTruthy(); // Not null or undefined
        expect(sourceNames.length).toBeGreaterThan(0); // Not empty

        // Validate uniqueness
        const uniqueSourceNames = new Set(sourceNames);
        expect(uniqueSourceNames.size).toBe(sourceNames.length); // Check for duplicates
    });
});
