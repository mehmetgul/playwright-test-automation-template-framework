"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InteractivityPage = void 0;
const { UIInteractions } = require('@your-company/playwright-framework');
class InteractivityPage {
    constructor(page) {
        this.page = page;
        this.ui = new UIInteractions(this.page);
        this.locators = {
            viewAdditionalServicesAndEnvironment: this.page.locator("span[class='pt-4 ml-auto cursor-pointer'] sdf-link[class='size-sm action-standard emphasis-none hydrated']"),
            environments: this.page.locator('sdf-card-header'), // Environment headers like "Production", "IAT", etc.
            environmentCards: this.page.locator('sdf-card'), // Cards containing environment details
            dropdown: this.page.locator('sdf-select-simple'), // Dropdown element
            dropdownOptions: this.page.locator('sdf-select-item'), // Dropdown options
            viewRawResponseLinks: this.page.locator('sdf-link:has-text("View Raw response")'), // Links to view raw responses
        };
    }
    // Navigate to base URL
    navigateTo() {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.page.goto('/');
        });
    }
    // Get all dropdown items
    getDropdownItems() {
        return __awaiter(this, void 0, void 0, function* () {
            const options = yield this.locators.dropdownOptions.all();
            const items = [];
            for (const option of options) {
                const label = yield option.textContent();
                const value = yield option.getAttribute('value');
                items.push({ label: label || '', value: value || '' });
            }
            return items;
        });
    }
    // Select a dropdown item by label
    selectDropdownItem(label) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.locators.dropdown.first().click();
            yield this.page.locator(`sdf-select-item:has-text("${label}")`).click();
        });
    }
    // View the "Additional Services and Environment" link
    viewAdditionalServicesAndEnvironmentLink() {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.ui.click(this.locators.viewAdditionalServicesAndEnvironment);
        });
    }
    // Get all available environments
    getAvailableEnvironments() {
        return __awaiter(this, void 0, void 0, function* () {
            const envCount = yield this.locators.environments.count();
            const envNames = [];
            for (let i = 0; i < envCount; i++) {
                const name = yield this.locators.environments.nth(i).textContent();
                if (name) {
                    envNames.push(name.trim());
                }
            }
            return envNames;
        });
    }
    // Get details for a specific environment
    getEnvironmentDetails(envIndex) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            // Select the specific environment card
            const envCard = this.locators.environmentCards.nth(envIndex);
            // Extract details scoped to this specific environment card
            const version = (_b = (_a = (yield envCard.locator('tbody tr:nth-child(1) td:nth-child(2)').first().textContent())) === null || _a === void 0 ? void 0 : _a.trim()) !== null && _b !== void 0 ? _b : '';
            const canonicalMap = (_d = (_c = (yield envCard.locator('tbody tr:nth-child(2) td:nth-child(2)').first().textContent())) === null || _c === void 0 ? void 0 : _c.trim()) !== null && _d !== void 0 ? _d : '';
            const providerConflict = (_f = (_e = (yield envCard.locator('tbody tr:nth-child(3) td:nth-child(2)').first().textContent())) === null || _e === void 0 ? void 0 : _e.trim()) !== null && _f !== void 0 ? _f : '';
            const date = (_h = (_g = (yield envCard.locator('tbody tr:nth-child(4) td:nth-child(2)').first().textContent())) === null || _g === void 0 ? void 0 : _g.trim()) !== null && _h !== void 0 ? _h : '';
            return { version, canonicalMap, providerConflict, date };
        });
    }
    // Fetch raw JSON for a specific environment
    getRawJsonForEnvironment(envIndex) {
        return __awaiter(this, void 0, void 0, function* () {
            const envCard = this.locators.environmentCards.nth(envIndex);
            const rawResponseLink = envCard.locator('sdf-link:has-text("View Raw response")');
            // Open the raw JSON in a new page
            const newPagePromise = this.page.context().waitForEvent('page');
            yield rawResponseLink.first().click();
            // await this.page.waitForTimeout(200)
            const newPage = yield newPagePromise;
            yield newPage.waitForLoadState();
            // Extract JSON data
            const rawJson = yield newPage.evaluate(() => JSON.parse(document.body.innerText));
            yield newPage.close();
            return rawJson;
        });
    }
}
exports.InteractivityPage = InteractivityPage;
