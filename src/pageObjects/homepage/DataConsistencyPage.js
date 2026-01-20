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
exports.DataConsistencyPage = void 0;
const { UIInteractions } = require('@your-company/playwright-framework');
class DataConsistencyPage {
    constructor(page) {
        this.page = page;
        this.ui = new UIInteractions(this.page);
        this.locators = {
            domainNames: this.page.locator("div:nth-child(1) > sdf-card:nth-child(1) > table:nth-child(2) > tbody:nth-child(2) > tr> td:nth-child(1)"),
            sourceNames: this.page.locator("div:nth-child(2) > sdf-card:nth-child(1) > table:nth-child(2) > tbody:nth-child(2) > tr> td:nth-child(1)"),
            domainNumbers: this.page.locator("div:nth-child(1) > sdf-card:nth-child(1) > table:nth-child(2) > tbody:nth-child(2) > tr"),
            environmentDates: this.page.locator("table:nth-child(2) > tbody:nth-child(1) > tr:nth-child(4) > td:nth-child(2)"),
            sourceNamesLocator: this.page.locator("div:nth-child(2) > sdf-card:nth-child(1) > table:nth-child(2) > tbody:nth-child(2) > tr > td:nth-child(1)"),
        };
    }
    // implementations
    getDomainNames() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.ui.getAllText(this.locators.domainNames);
        });
    }
    getSourceNames() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.ui.getAllText(this.locators.sourceNames);
        });
    }
    getDomainNumbers() {
        return __awaiter(this, void 0, void 0, function* () {
            let results = [];
            for (let x = 2; x <= 5; x++) {
                const values = yield this.ui.getAllText(this.locators.domainNumbers.locator(`td:nth-child(${x})`));
                values.forEach(value => {
                    const parsedNumber = parseInt(value.trim(), 10);
                    if (!isNaN(parsedNumber)) {
                        results.push(parsedNumber);
                    }
                });
            }
            return results;
        });
    }
    getEnvironmentDates() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.ui.getAllText(this.locators.environmentDates);
        });
    }
    getSourceNamesToCompare() {
        return __awaiter(this, void 0, void 0, function* () {
            const sourceNames = yield this.ui.getAllText(this.locators.sourceNamesLocator);
            return sourceNames.map(name => name.trim()); // Clean up whitespace
        });
    }
}
exports.DataConsistencyPage = DataConsistencyPage;