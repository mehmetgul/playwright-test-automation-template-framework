"use strict";
const __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getShadowElement = getShadowElement;
exports.clickShadowElement = clickShadowElement;
exports.fillShadowElement = fillShadowElement;
exports.hoverShadowElement = hoverShadowElement;
exports.selectShadowElement = selectShadowElement;
exports.setCheckboxShadowElement = setCheckboxShadowElement;
exports.getTextShadowElement = getTextShadowElement;
exports.getShadowTableColumnTexts = getShadowTableColumnTexts;
/**
 * Traverse shadow DOMs dynamically using a selector with shadow boundaries (>>>).
 * @param page - Playwright's Page object.
 * @param selector - A string representing the combined shadow DOM path, using `>>>` to separate shadow boundaries.
 * @returns ElementHandle of the target element.
 */
function getShadowElement(page, selector) {
    return __awaiter(this, void 0, void 0, function* () {
        const parts = selector.split('>>>');
        let context = null;
        const lengthh = selector.length;
        for (let i = 0; i < parts.length; i++) {
            const part = parts[i].trim();
            if (i === 0) {
                // First shadow host
                context = (yield page.$(part));
            }
            else {
                if (!context) {
                    throw new Error(`Shadow host not found for selector: ${part}`);
                }
                // Extract shadowRoot and assert its type
                const shadowRootHandle = yield context.evaluateHandle((host) => {
                    const shadowRoot = host.shadowRoot;
                    if (!shadowRoot) {
                        throw new Error(`Shadow root not found for element.`);
                    }
                    return shadowRoot;
                });
                // Safely cast shadowRootHandle to ElementHandle
                context = (yield shadowRootHandle.$(part));
            }
            if (!context) {
                throw new Error(`Element not found for part "${part}" in selector "${selector}"`);
            }
        }
        if (!context) {
            throw new Error(`Final element not found for selector "${selector}"`);
        }
        return context;
    });
}
/**
 * Click an element inside nested shadow DOMs.
 * @param page - Playwright's Page object.
 * @param selector - Combined selector to locate the element in shadow DOMs.
 */
function clickShadowElement(page, selector) {
    return __awaiter(this, void 0, void 0, function* () {
        const element = yield getShadowElement(page, selector);
        if (!element) {
            throw new Error(`Element not found: ${selector}`);
        }
        yield element.click();
    });
}
/**
 * Fill an input field inside nested shadow DOMs.
 * @param page - Playwright's Page object.
 * @param selector - Combined selector to locate the input field in shadow DOMs.
 * @param value - Value to input.
 */
function fillShadowElement(page, selector, value) {
    return __awaiter(this, void 0, void 0, function* () {
        const element = yield getShadowElement(page, selector);
        if (!element) {
            throw new Error(`Input field not found: ${selector}`);
        }
        yield element.fill(value);
    });
}
/**
 * Hover over an element inside nested shadow DOMs.
 * @param page - Playwright's Page object.
 * @param selector - Combined selector to locate the element in shadow DOMs.
 */
function hoverShadowElement(page, selector) {
    return __awaiter(this, void 0, void 0, function* () {
        const element = yield getShadowElement(page, selector);
        if (!element) {
            throw new Error(`Element not found: ${selector}`);
        }
        yield element.hover();
    });
}
/**
 * Select an option from a dropdown inside nested shadow DOMs.
 * @param page - Playwright's Page object.
 * @param selector - Combined selector to locate the dropdown in shadow DOMs.
 * @param value - Value to select.
 */
function selectShadowElement(page, selector, value) {
    return __awaiter(this, void 0, void 0, function* () {
        const element = yield getShadowElement(page, selector);
        if (!element) {
            throw new Error(`Dropdown not found: ${selector}`);
        }
        yield element.selectOption(value);
    });
}
/**
 * Check or uncheck a checkbox inside nested shadow DOMs.
 * @param page - Playwright's Page object.
 * @param selector - Combined selector to locate the checkbox in shadow DOMs.
 * @param check - Whether to check or uncheck the checkbox.
 */
function setCheckboxShadowElement(page, selector, check) {
    return __awaiter(this, void 0, void 0, function* () {
        const element = yield getShadowElement(page, selector);
        if (!element) {
            throw new Error(`Checkbox not found: ${selector}`);
        }
        const isChecked = yield element.isChecked();
        if (check !== isChecked) {
            yield element.click();
        }
    });
}
/**
 * Get text content from an element inside nested shadow DOMs.
 * @param page - Playwright's Page object.
 * @param selector - Combined selector to locate the element in shadow DOMs.
 * @returns The text content of the target element.
 */
function getTextShadowElement(page, selector) {
    return __awaiter(this, void 0, void 0, function* () {
        const element = yield getShadowElement(page, selector);
        if (!element) {
            throw new Error(`Element not found: ${selector}`);
        }
        return element.textContent();
    });
}
/**
 * Get all text contents from a specific column of a shadow DOM table.
 * @param page - Playwright's Page object.
 * @param tableSelector - Combined selector to locate the table in shadow DOMs.
 * @param columnIndex - Index of the column to extract (0-based).
 * @returns An array of text contents from the column.
 */
function getShadowTableColumnTexts(page, tableSelector, columnIndex) {
    return __awaiter(this, void 0, void 0, function* () {
        const tableHandle = yield getShadowElement(page, tableSelector);
        if (!tableHandle) {
            throw new Error(`Table not found with selector: ${tableSelector}`);
        }
        return tableHandle.evaluate((table, columnIndex) => {
            // Ensure the table is correctly typed as HTMLTableElement
            const rows = Array.from(table.querySelectorAll('tbody tr'));
            return rows.map((row) => {
                let _a;
                // Cast row to HTMLTableRowElement to access cells
                const cell = row.cells[columnIndex];
                return ((_a = cell === null || cell === void 0 ? void 0 : cell.textContent) === null || _a === void 0 ? void 0 : _a.trim()) || '';
            });
        }, columnIndex);
    });
}
