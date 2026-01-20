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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WidgetsVerification = void 0;
const { UIInteractions, logger } = require('@your-company/playwright-framework');
class WidgetsVerification {
    constructor(page) {
        this.page = page;
        this.ui = new UIInteractions(this.page);
        this.locators = {
            environmentFieldNames: this.page.locator("sdf-card:nth-child(1) > div:nth-child(2) > sdf-card:nth-child(3) > table:nth-child(2)"),
            environmentNames: this.page.locator("sdf-card:nth-child(1) > div:nth-child(2)"),
            totalApisCell: this.page.locator("tfoot td:nth-child(2)"),
            totalPublicApisCell: this.page.locator("tfoot td:nth-child(3)"),
            totalOpsCell: this.page.locator("tfoot td:nth-child(4)"),
            totalPublicOpsCell: this.page.locator("tfoot td:nth-child(5)"),
        };
    }
    getEnvironmentFieldNamesSequential(envs) {
        return __awaiter(this, void 0, void 0, function* () {
            const results = {}; // Initialize the result object
            for (let envIndex = 1; envIndex <= envs.length; envIndex++) {
                const envName = envs[envIndex - 1]; // Get the environment name from the passed list
                // Log the environment being processed
                logger.info(`Processing environment: ${envName}`);
                // Locate the fields for the current environment
                const actualEnv = yield this.ui.getText(this.locators.environmentNames
                    .locator(`sdf-card:nth-child(${envIndex}) > sdf-card-header:nth-child(1)`));
                let fieldValues = [];
                if (actualEnv === envName) {
                    fieldValues = yield this.ui.getAllText(this.locators.environmentFieldNames
                        .locator(`tbody:nth-child(1)> tr > td:nth-child(1)`));
                }
                // Trim and clean field values, skipping the environment name itself
                const trimmedValues = fieldValues.map((value) => value.trim().replace(/:$/, ""));
                results[envName] = trimmedValues; // Store values for the current environment
            }
            return results;
        });
    }
    getTotalsFromUi() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d;
            const totalApisUI = parseInt((_a = yield this.locators.totalApisCell.textContent()) !== null && _a !== void 0 ? _a : '0', 10);
            const totalPublicApisUI = parseInt((_b = yield this.locators.totalPublicApisCell.textContent()) !== null && _b !== void 0 ? _b : '0', 10);
            const totalOpsUI = parseInt((_c = yield this.locators.totalOpsCell.textContent()) !== null && _c !== void 0 ? _c : '0', 10);
            const totalPublicOpsUI = parseInt((_d = yield this.locators.totalPublicOpsCell.textContent()) !== null && _d !== void 0 ? _d : '0', 10);
            return { totalApisUI, totalPublicApisUI, totalOpsUI, totalPublicOpsUI };
        });
    }
}
exports.WidgetsVerification = WidgetsVerification;