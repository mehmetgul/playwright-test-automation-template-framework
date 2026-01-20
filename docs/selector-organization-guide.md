# 🎯 Selector Organization Guide

## When to Separate Selectors

### ✅ **Use Separate Selector Files When:**
- Page has **30+ selectors**
- Multiple pages share common selectors
- Complex dynamic selectors with business logic
- Large team working on same page objects
- Need centralized selector management
- Working with component-based architecture

### ✅ **Keep Selectors in Page Object When:**
- Simple pages with **< 30 selectors**
- Quick prototyping
- Small team (1-3 developers)
- Page-specific selectors with no reuse

## 📁 Recommended File Structure

```
src/pageObjects/
├── common/
│   ├── BasePage.js
│   └── selectors/
│       ├── CommonSelectors.js      # Shared across all pages
│       └── ComponentSelectors.js   # Reusable components
├── theInternet/
│   ├── HomePage.js
│   ├── DropdownPage.js             # Simple page - selectors inside
│   ├── ComplexPage.js              # Uses separate selectors
│   └── selectors/
│       ├── ComplexPageSelectors.js # 100+ selectors organized
│       ├── DropdownSelectors.js    # Example separation
│       └── SharedSelectors.js      # Shared between pages
└── ecommerce/
    ├── ProductPage.js
    ├── CartPage.js
    └── selectors/
        ├── ProductSelectors.js
        ├── CartSelectors.js
        └── CheckoutSelectors.js
```

## 🏗️ Selector Organization Patterns

### 1. **Grouped by UI Section**
```javascript
class PageSelectors {
    static get HEADER() { return {...}; }
    static get NAVIGATION() { return {...}; }
    static get CONTENT() { return {...}; }
    static get FOOTER() { return {...}; }
}
```

### 2. **Grouped by Functionality**
```javascript
class PageSelectors {
    static get FORMS() { return {...}; }
    static get BUTTONS() { return {...}; }
    static get LINKS() { return {...}; }
    static get INPUTS() { return {...}; }
}
```

### 3. **Grouped by Component**
```javascript
class ComponentSelectors {
    static get MODAL() { return {...}; }
    static get DROPDOWN() { return {...}; }
    static get DATEPICKER() { return {...}; }
    static get CAROUSEL() { return {...}; }
}
```

### 4. **Hybrid Approach** (Recommended for Large Apps)
```javascript
class ComplexPageSelectors {
    // By Section
    static get HEADER() { return {...}; }
    static get SIDEBAR() { return {...}; }
    
    // By Functionality  
    static get FORMS() { return {...}; }
    static get FILTERS() { return {...}; }
    
    // Dynamic selectors
    static productById(id) { return `[data-id="${id}"]`; }
    static filterByType(type) { return `.filter-${type}`; }
}
```

## 🎯 Best Practices

### ✅ **DO:**

1. **Use Semantic Grouping**
```javascript
static get SEARCH() {
    return {
        container: '.search-container',
        input: '.search-input',
        button: '.search-button',
        results: '.search-results',
        noResults: '.no-results-message'
    };
}
```

2. **Create Dynamic Selectors**
```javascript
static searchResultAt(index) {
    return `.search-results .result:nth-child(${index + 1})`;
}

static filterByValue(filterType, value) {
    return `.filter-${filterType} [data-value="${value}"]`;
}
```

3. **Use Constants for Reused Values**
```javascript
class Selectors {
    static get COMMON_CLASSES() {
        return {
            BUTTON: 'btn',
            PRIMARY: 'btn-primary', 
            DISABLED: 'disabled',
            LOADING: 'loading'
        };
    }
}
```

4. **Include Accessibility Selectors**
```javascript
static get A11Y() {
    return {
        skipLink: '.skip-to-content',
        landmarks: '[role="main"], [role="navigation"]',
        focusable: 'a, button, input, [tabindex]'
    };
}
```

### ❌ **DON'T:**

1. **Mix Data and Selectors**
```javascript
// BAD
static get PRODUCTS() {
    return {
        container: '.products',
        testData: { name: 'Test Product' } // ❌ Don't mix
    };
}
```

2. **Use Overly Complex Nesting**
```javascript
// BAD - Too deep
static get DEEP() {
    return {
        level1: {
            level2: {
                level3: {
                    selector: '.too-deep' // ❌ Hard to use
                }
            }
        }
    };
}
```

3. **Hardcode Values in Selectors**
```javascript
// BAD
static productPrice() {
    return '.price:contains("$19.99")'; // ❌ Hardcoded
}

// GOOD
static productWithPrice(price) {
    return `.price:contains("${price}")`;
}
```

## 📊 Performance Considerations

### Selector File Loading
```javascript
// Lazy loading for large selector files
class PageSelectors {
    static get COMPLEX_SECTION() {
        if (!this._complexSection) {
            this._complexSection = require('./ComplexSectionSelectors');
        }
        return this._complexSection;
    }
}
```

### Selector Caching
```javascript
class OptimizedSelectors {
    static _cache = new Map();
    
    static cached(key, selectorFn) {
        if (!this._cache.has(key)) {
            this._cache.set(key, selectorFn());
        }
        return this._cache.get(key);
    }
}
```

## 🔄 Migration Strategy

### From Inline to Separate Files:

1. **Phase 1: Extract Complex Pages**
```bash
# Identify large page objects
find src/pageObjects -name "*.js" -exec wc -l {} + | sort -n

# Move 50+ selector pages first
```

2. **Phase 2: Create Shared Selectors**
```javascript
// Extract common patterns
class SharedSelectors {
    static button(type) { return `.btn-${type}`; }
    static modal(name) { return `.modal-${name}`; }
}
```

3. **Phase 3: Update Imports**
```javascript
// Before
class ProductPage extends BasePage {
    constructor(page, config) {
        super(page);
        this.selectors = { /* 100 selectors */ };
    }
}

// After  
const { ProductSelectors } = require('./selectors/ProductSelectors');
class ProductPage extends BasePage {
    constructor(page, config) {
        super(page);
        this.selectors = ProductSelectors;
    }
}
```

## 📋 Decision Matrix

| Factor | Inline Selectors | Separate Files |
|--------|------------------|----------------|
| **Page Complexity** | Simple (< 30) | Complex (30+) |
| **Team Size** | 1-3 developers | 4+ developers |
| **Reusability** | Page-specific | Shared components |
| **Maintenance** | Easy for small | Better for large |
| **Readability** | Good for simple | Better organization |
| **Testing** | Basic | Advanced scenarios |

## 🎯 Recommendations by Project Size

### **Small Projects** (< 10 pages)
- Keep selectors in page objects
- Use consistent naming conventions
- Extract only if sharing across pages

### **Medium Projects** (10-50 pages) 
- Separate selectors for complex pages (30+ selectors)
- Create shared selector files for components
- Use hybrid approach

### **Large Projects** (50+ pages)
- Always use separate selector files
- Implement selector namespacing
- Use dynamic selector generation
- Consider selector validation tools

## 🛠️ Tools and Utilities

### Selector Validation
```javascript
class SelectorValidator {
    static validate(page, selectors) {
        const results = {};
        for (const [key, selector] of Object.entries(selectors)) {
            results[key] = page.locator(selector).count() > 0;
        }
        return results;
    }
}
```

### Selector Testing
```javascript
test('Validate all selectors exist', async ({ page }) => {
    await page.goto('/dropdown');
    const validation = await SelectorValidator.validate(page, DropdownSelectors.DROPDOWN);
    
    Object.entries(validation).forEach(([key, exists]) => {
        expect(exists, `Selector ${key} should exist`).toBe(true);
    });
});
```

Remember: **Start simple, refactor when needed**. Don't over-engineer for small projects, but plan for growth in larger applications.