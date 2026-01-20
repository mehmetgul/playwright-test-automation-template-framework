/**
 * SUPER SIMPLE Allure Helper for Beginners
 * Part of @adp-marketplace/playwright-framework
 * Hides all complexity behind easy-to-use functions
 */
class SimpleAllure {
    /**
     * One-line test setup for beginners
     * @param {Object} allure - Allure fixture
     * @param {string} testType - 'smoke', 'regression', 'api'
     * @param {string} feature - Feature name (optional)
     */
    static setup(allure, testType = 'smoke', feature = 'My Feature') {
        // Simple setup without overwhelming beginners
        allure.setSeverity(testType === 'smoke' ? 'critical' : 'normal');
        allure.addTags(String(testType));
        
        if (feature) {
            allure.addBehavior('API Explorer', feature, 'Test');
        }
    }

    /**
     * Simple step that beginners can understand
     * @param {Object} allure - Allure fixture
     * @param {string} name - Step name
     * @param {Function} action - What to do
     */
    static async step(allure, name, action) {
        return await allure.step(name, action);
    }

    /**
     * Take screenshot and attach to report
     * @param {Object} allure - Allure fixture
     * @param {Object} page - Playwright page
     * @param {string} name - Screenshot name
     */
    static async screenshot(allure, page, name = 'Screenshot') {
        const screenshot = await page.screenshot();
        allure.attachment(name, screenshot, 'image/png');
    }

    /**
     * Attach data to report
     * @param {Object} allure - Allure fixture
     * @param {string} name - Data name
     * @param {Object} data - Data to attach
     */
    static attachData(allure, name, data) {
        allure.attachment(name, JSON.stringify(data, null, 2), 'application/json');
    }

    /**
     * Simple API test for beginners
     * @param {Object} allure - Allure fixture
     * @param {Object} api - API client
     * @param {string} url - URL to test
     */
    static async apiTest(allure, api, url) {
        return await allure.step(`Test API: ${url}`, async () => {
            const response = await api.get(url);
            // Note: expect should be available from test context
            if (typeof expect !== 'undefined') {
                expect(response.status).toBe(200);
            }
            return await response.json();
        });
    }

    /**
     * Simple comparison with visual table
     * @param {Object} allure - Allure fixture
     * @param {string} name1 - First value name
     * @param {any} value1 - First value
     * @param {string} name2 - Second value name
     * @param {any} value2 - Second value
     */
    static compare(allure, name1, value1, name2, value2) {
        const match = value1 === value2;
        
        // Create simple table
        allure.addCustomWidget('Comparison', 'table', {
            headers: ['Source', 'Value', 'Match'],
            rows: [
                [name1, String(value1), match ? '✅' : '❌'],
                [name2, String(value2), match ? '✅' : '❌']
            ]
        });

        // Attach comparison data
        this.attachData(allure, 'Comparison Details', {
            [name1]: value1,
            [name2]: value2,
            match,
            difference: Math.abs(value1 - value2)
        });

        return match;
    }

    /**
     * Handle errors simply
     * @param {Object} allure - Allure fixture
     * @param {Object} page - Playwright page
     * @param {Error} error - Error object
     */
    static async handleError(allure, page, error) {
        await this.screenshot(allure, page, 'Error Screenshot');
        this.attachData(allure, 'Error Details', {
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }
}

module.exports = { SimpleAllure };