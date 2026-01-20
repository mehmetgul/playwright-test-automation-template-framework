
const { test, expect } = require('@your-company/playwright-framework');
const { InteractivityPage } = require("../../../src/pageObjects/homepage/InteractivityPage");
const { NavigationPage } = require('@your-company/playwright-framework');
test.use({ headless: false });
test.describe('@regression @description=Dropdown and Raw JSON Validation', () => {
    let navigationPage;
    let interactivityPage;
    test.beforeEach(async ({ page }) => {
        interactivityPage = new InteractivityPage(page);
        navigationPage = new NavigationPage(page);
        await navigationPage.navigateTo(); // Default navigation to the base URL
        // await page.waitForTimeout(100);
    });
    // This test case is not ready. Need clarification for validation.
    test('@MKPMNGINT-T680 - Validate all dropdown items and environment details', async ({ page }) => {
        const interactivityPage = new InteractivityPage(page);
        await interactivityPage.viewAdditionalServicesAndEnvironmentLink();
        // Step 1: Get all dropdown items
        const dropdownItems = await interactivityPage.getDropdownItems();
        console.log('Dropdown Items:', dropdownItems);
        // Step 2: Iterate through all dropdown items
        for (const item of dropdownItems) {
            console.log(`Validating dropdown item: ${item.label}`);
            // Step 2.1: Select the dropdown item
            await interactivityPage.selectDropdownItem(item.label);
            // Step 3: Get available environments
            const availableEnvironments = await interactivityPage.getAvailableEnvironments();
            console.log('Available Environments:', availableEnvironments);
            // Step 4: Loop through each environment
            for (let i = 0; i < availableEnvironments.length; i++) {
                const envName = availableEnvironments[i];
                console.log(`Validating environment: ${envName}`);
                // Step 4.1: Get UI details
                const uiDetails = await interactivityPage.getEnvironmentDetails(i);
                console.log(`UI Details for ${envName}:`, uiDetails);
                // Step 4.2: Get raw JSON data
                const rawJson = await interactivityPage.getRawJsonForEnvironment(i);
                console.log(`Raw JSON for ${envName}:`, rawJson);
                // Step 4.3: Validate details
                // expect.soft(rawJson.version).toContain(uiDetails.version ?? '');
                // expect.soft(rawJson.mapVersion).toBe(uiDetails.canonicalMap ?? '');
                // expect.soft(rawJson.providerConflictRulesVersion).toBe(uiDetails.providerConflict ?? '');
                // expect.soft(uiDetails.date).toContain(
                //     new Date(rawJson.versionDate ?? rawJson.mapEffectiveDate).toLocaleDateString('en-US')
                // );
            }
        }
    });
})