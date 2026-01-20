/**
 * Example: Complex Page with 100+ Selectors
 * Demonstrates how to organize large selector files
 */

class ComplexPageSelectors {
    // ==================== HEADER SECTION ====================
    static get HEADER() {
        return {
            container: 'header.main-header',
            logo: 'header .logo img',
            navigation: 'header nav',
            userMenu: 'header .user-menu',
            searchBox: 'header .search-input',
            searchButton: 'header .search-btn',
            cartIcon: 'header .cart-icon',
            cartCount: 'header .cart-count',
            notifications: 'header .notifications-icon',
            notificationsBadge: 'header .notifications-badge'
        };
    }

    // ==================== NAVIGATION SECTION ====================
    static get NAVIGATION() {
        return {
            mainMenu: 'nav.main-navigation',
            homeLink: 'nav a[href="/home"]',
            productsLink: 'nav a[href="/products"]',
            servicesLink: 'nav a[href="/services"]',
            aboutLink: 'nav a[href="/about"]',
            contactLink: 'nav a[href="/contact"]',
            mobileToggle: 'nav .mobile-menu-toggle',
            breadcrumbs: '.breadcrumbs',
            breadcrumbItems: '.breadcrumbs li'
        };
    }

    // ==================== PRODUCT LISTING ====================
    static get PRODUCTS() {
        return {
            container: '.products-container',
            grid: '.products-grid',
            listView: '.products-list',
            item: '.product-item',
            itemTitle: '.product-item .title',
            itemPrice: '.product-item .price',
            itemImage: '.product-item .image',
            itemRating: '.product-item .rating',
            itemReviews: '.product-item .reviews-count',
            addToCartBtn: '.product-item .add-to-cart',
            wishlistBtn: '.product-item .wishlist-btn',
            compareBtn: '.product-item .compare-btn',
            quickViewBtn: '.product-item .quick-view'
        };
    }

    // ==================== FILTERS SECTION ====================
    static get FILTERS() {
        return {
            sidebar: '.filters-sidebar',
            categoryFilter: '.filter-category',
            priceFilter: '.filter-price',
            priceMin: '.filter-price .min-price',
            priceMax: '.filter-price .max-price',
            priceSlider: '.filter-price .price-slider',
            brandFilter: '.filter-brand',
            ratingFilter: '.filter-rating',
            availabilityFilter: '.filter-availability',
            colorFilter: '.filter-color',
            sizeFilter: '.filter-size',
            clearAllBtn: '.filters .clear-all',
            applyBtn: '.filters .apply-filters'
        };
    }

    // ==================== SORTING & PAGINATION ====================
    static get SORTING() {
        return {
            container: '.sorting-container',
            dropdown: '.sort-dropdown',
            relevance: '.sort-option[data-sort="relevance"]',
            priceAsc: '.sort-option[data-sort="price-asc"]',
            priceDesc: '.sort-option[data-sort="price-desc"]',
            newest: '.sort-option[data-sort="newest"]',
            rating: '.sort-option[data-sort="rating"]',
            viewToggle: '.view-toggle',
            gridView: '.view-toggle .grid-view',
            listView: '.view-toggle .list-view'
        };
    }

    static get PAGINATION() {
        return {
            container: '.pagination',
            firstPage: '.pagination .first-page',
            previousPage: '.pagination .previous-page',
            nextPage: '.pagination .next-page',
            lastPage: '.pagination .last-page',
            currentPage: '.pagination .current-page',
            pageNumbers: '.pagination .page-number',
            resultsInfo: '.pagination .results-info',
            itemsPerPage: '.pagination .items-per-page'
        };
    }

    // ==================== MODAL DIALOGS ====================
    static get MODALS() {
        return {
            overlay: '.modal-overlay',
            container: '.modal-container',
            header: '.modal-header',
            title: '.modal-title',
            closeBtn: '.modal-close',
            body: '.modal-body',
            footer: '.modal-footer',
            confirmBtn: '.modal-confirm',
            cancelBtn: '.modal-cancel',
            
            // Specific modals
            loginModal: '.modal-login',
            signupModal: '.modal-signup',
            productModal: '.modal-product-details',
            cartModal: '.modal-cart',
            checkoutModal: '.modal-checkout'
        };
    }

    // ==================== FORMS ====================
    static get FORMS() {
        return {
            contactForm: 'form.contact-form',
            loginForm: 'form.login-form',
            signupForm: 'form.signup-form',
            checkoutForm: 'form.checkout-form',
            
            // Common form elements
            textInput: 'input[type="text"]',
            emailInput: 'input[type="email"]',
            passwordInput: 'input[type="password"]',
            checkbox: 'input[type="checkbox"]',
            radio: 'input[type="radio"]',
            select: 'select',
            textarea: 'textarea',
            submitBtn: 'button[type="submit"]',
            resetBtn: 'button[type="reset"]',
            
            // Validation
            errorMessage: '.error-message',
            successMessage: '.success-message',
            requiredField: '.required',
            invalidField: '.invalid'
        };
    }

    // ==================== SHOPPING CART ====================
    static get CART() {
        return {
            container: '.shopping-cart',
            items: '.cart-item',
            itemName: '.cart-item .name',
            itemPrice: '.cart-item .price',
            itemQuantity: '.cart-item .quantity',
            quantityInput: '.cart-item .quantity-input',
            increaseBtn: '.cart-item .quantity-increase',
            decreaseBtn: '.cart-item .quantity-decrease',
            removeBtn: '.cart-item .remove',
            subtotal: '.cart-subtotal',
            tax: '.cart-tax',
            shipping: '.cart-shipping',
            total: '.cart-total',
            promoCode: '.promo-code-input',
            applyPromo: '.apply-promo-btn',
            checkoutBtn: '.checkout-btn',
            continueShopping: '.continue-shopping'
        };
    }

    // ==================== FOOTER ====================
    static get FOOTER() {
        return {
            container: 'footer.main-footer',
            links: 'footer .footer-links',
            social: 'footer .social-links',
            newsletter: 'footer .newsletter-signup',
            copyright: 'footer .copyright',
            termsLink: 'footer a[href*="terms"]',
            privacyLink: 'footer a[href*="privacy"]',
            supportLink: 'footer a[href*="support"]'
        };
    }

    // ==================== DYNAMIC SELECTORS ====================
    
    // Product by ID
    static productById(id) {
        return `.product-item[data-product-id="${id}"]`;
    }

    // Category by name
    static categoryByName(name) {
        return `.category-item[data-category="${name}"]`;
    }

    // Filter option by value
    static filterOption(filterType, value) {
        return `.filter-${filterType} .option[data-value="${value}"]`;
    }

    // Page number
    static pageNumber(number) {
        return `.pagination .page-number[data-page="${number}"]`;
    }

    // Modal by type
    static modalByType(type) {
        return `.modal-${type}`;
    }

    // Form field by name
    static formField(formType, fieldName) {
        return `form.${formType}-form [name="${fieldName}"]`;
    }

    // Cart item by product ID
    static cartItemById(productId) {
        return `.cart-item[data-product-id="${productId}"]`;
    }

    // Star rating
    static starRating(rating) {
        return `.rating .star:nth-child(${rating})`;
    }

    // Size option
    static sizeOption(size) {
        return `.size-options .size[data-size="${size}"]`;
    }

    // Color option
    static colorOption(color) {
        return `.color-options .color[data-color="${color}"]`;
    }

    // ==================== RESPONSIVE BREAKPOINTS ====================
    static get RESPONSIVE() {
        return {
            mobile: '@media (max-width: 768px)',
            tablet: '@media (min-width: 769px) and (max-width: 1024px)',
            desktop: '@media (min-width: 1025px)'
        };
    }

    // ==================== ACCESSIBILITY SELECTORS ====================
    static get A11Y() {
        return {
            skipLink: '.skip-to-content',
            landmarks: '[role="main"], [role="navigation"], [role="banner"]',
            headings: 'h1, h2, h3, h4, h5, h6',
            focusable: 'a, button, input, select, textarea, [tabindex]',
            ariaLabels: '[aria-label]',
            ariaDescriptions: '[aria-describedby]',
            liveRegions: '[aria-live]'
        };
    }
}

module.exports = { ComplexPageSelectors };