/**
 * Dropdown Page Selectors
 * Centralized selector management for maintainability
 */

class DropdownSelectors {
    static get PAGE() {
        return {
            title: 'h3:has-text("Dropdown List")',
            content: '.example',
            backLink: 'a:has-text("Elemental Selenium")'
        };
    }

    static get DROPDOWN() {
        return {
            container: '#dropdown',
            selectedOption: '#dropdown option:checked',
            allOptions: '#dropdown option',
            optionByValue: (value) => `#dropdown option[value="${value}"]`,
            optionByText: (text) => `#dropdown option:has-text("${text}")`
        };
    }

    static get STATES() {
        return {
            enabled: '#dropdown:enabled',
            disabled: '#dropdown:disabled',
            visible: '#dropdown:visible'
        };
    }

    // Dynamic selectors for complex scenarios
    static optionContaining(text) {
        return `#dropdown option:text-matches(".*${text}.*", "i")`;
    }

    static optionAt(index) {
        return `#dropdown option:nth-of-type(${index + 1})`;
    }

    // Grouped selectors for specific workflows
    static get ACCESSIBILITY() {
        return {
            label: 'label[for="dropdown"]',
            ariaExpanded: '#dropdown[aria-expanded]',
            ariaSelected: '#dropdown option[aria-selected="true"]'
        };
    }
}

module.exports = { DropdownSelectors };