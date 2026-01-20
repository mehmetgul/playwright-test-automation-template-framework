// const { test, expect } = require('@your-company/playwright-framework');
// const { WidgetsVerification } = require("../../../src/pageObjects/homepage/WidgetsVerification");
// const { NavigationPage } = require('@your-company/playwright-framework');
// const { logger } = require('@your-company/playwright-framework');

// test.use({ headless: false });

// test.describe('@regression @description=Homepage Widgets Verification', () => {
//     let widgetsVerification;
//     let navigationPage;

//     test.beforeEach(async ({ page }) => {
//         widgetsVerification = new WidgetsVerification(page);
//         navigationPage = new NavigationPage(page);
//         await navigationPage.navigateTo(); // Default navigation to the base URL
//     });

//     test('@MKPMNGINT-T670 - Verify environment field names sequentially', async () => {
//         // Define environments dynamically
//         const environments = ["Prod", "IAT", "FIT", "DIT"];

//         // Fetch the environment field names sequentially
//         const fieldData = await widgetsVerification.getEnvironmentFieldNamesSequential(environments);

//         // Define expected field names
//         const expectedFields = ["Version", "Canonical Map", "Provider Conflict", "Date"];

//         // Validate each environment
//         Object.entries(fieldData).forEach(([envName, fields]) => {
//             logger.info(`Verifying fields for ${envName}`);
//             expect(fields.length).toBeGreaterThan(0); // Ensure fields are not empty

//             expectedFields.forEach((expectedField) => {
//                 expect(fields).toContain(expectedField); // Ensure all expected fields are present
//             });
//         });
//     });

//     test('@MKPMNGINT-T671 - Verify that the total numbers displayed in API Summary by Domain widget are correct', async ({ page, playwright }) => {
//         const request = await playwright.request.newContext({
//             ignoreHTTPSErrors: true
//         });

//         // Instantiate the page object
//         const widgetsVerification = new WidgetsVerification(page);

//         // Step 1: Navigate to the homepage
//         await navigationPage.navigateTo();

//         // Step 2: Send GET request to the API and retrieve the data
//         const response = await request.get('https://api-library.apiinfra.dit.paascloud.oneadp.com/apiData.json');
//         expect(response.ok()).toBeTruthy(); // Ensure the request is successful

//         const responseData = await response.json();
//         const summary = responseData.summary;

//         // Step 3: Calculate totals from API response
//         let totalApis = 0;
//         let totalPublicApis = 0;
//         let totalOps = 0;
//         let totalPublicOps = 0;

//         for (const key in summary) {
//             totalApis += summary[key].apis;
//             totalPublicApis += summary[key].publicApis;
//             totalOps += summary[key].ops;
//             totalPublicOps += summary[key].publicOps;
//         }

//         // Step 4: Retrieve totals from the UI using the page object
//         const { totalApisUI, totalPublicApisUI, totalOpsUI, totalPublicOpsUI } = await widgetsVerification.getTotalsFromUi();

//         // Step 5: Compare API totals with UI totals
//         expect(totalApis).toBe(totalApisUI);
//         expect(totalPublicApis).toBe(totalPublicApisUI);
//         expect(totalOps).toBe(totalOpsUI);
//         expect(totalPublicOps).toBe(totalPublicOpsUI);

//         // Log the results for debugging
//         logger.info(`Total APIs from API: ${totalApis}, from UI: ${totalApisUI}`);
//         logger.info(`Total Public APIs from API: ${totalPublicApis}, from UI: ${totalPublicApisUI}`);
//         logger.info(`Total Ops from API: ${totalOps}, from UI: ${totalOpsUI}`);
//         logger.info(`Total Public Ops from API: ${totalPublicOps}, from UI: ${totalPublicOpsUI}`);
//     });

//     test.fixme('@MKPMNGINT-T674 - Verify that all links provided in the Links section are valid', async ({ page, logger, config }) => {
//         // Given the user is on the homepage
//         // When the user clicks on each link in the Links section
//         // Then each link should be valid and lead to the correct page
//         // SOME OF THE LINKS ARE NOT WORKING.. SKIPPING THIS AS OF NOW
//     });
// });
