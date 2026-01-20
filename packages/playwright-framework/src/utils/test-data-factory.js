const { faker } = require('@faker-js/faker');
const { logger } = require('./logger');

/**
 * Base factory class for generating test data
 */
class BaseFactory {
    constructor(defaults = {}) {
        this.defaults = defaults;
        this.sequences = {};
    }

    /**
     * Generate a sequence number for unique values
     * @param {string} key - Sequence key
     */
    sequence(key = 'default') {
        if (!this.sequences[key]) {
            this.sequences[key] = 0;
        }
        return ++this.sequences[key];
    }

    /**
     * Build a single instance
     * @param {Object} overrides - Override default values
     */
    build(overrides = {}) {
        const data = {
            ...this.generate(),
            ...overrides
        };
        logger.debug(`Generated ${this.constructor.name} data:`, data);
        return data;
    }

    /**
     * Build multiple instances
     * @param {number} count - Number of instances to build
     * @param {Object} overrides - Override default values
     */
    buildMany(count, overrides = {}) {
        return Array.from({ length: count }, () => this.build(overrides));
    }

    /**
     * Generate method to be implemented by subclasses
     */
    generate() {
        throw new Error('generate() method must be implemented by subclass');
    }

    /**
     * Create and save to database (to be implemented if needed)
     * @param {Object} overrides - Override default values
     */
    async create(overrides = {}) {
        const data = this.build(overrides);
        // Implement database save logic here if needed
        return data;
    }

    /**
     * Create multiple and save to database
     * @param {number} count - Number of instances to create
     * @param {Object} overrides - Override default values
     */
    async createMany(count, overrides = {}) {
        const items = this.buildMany(count, overrides);
        // Implement batch database save logic here if needed
        return items;
    }
}

/**
 * User data factory
 */
class UserFactory extends BaseFactory {
    generate() {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();
        const email = faker.internet.email({ firstName, lastName }).toLowerCase();
        
        return {
            id: faker.string.uuid(),
            firstName,
            lastName,
            fullName: `${firstName} ${lastName}`,
            email,
            username: faker.internet.username({ firstName, lastName }).toLowerCase(),
            password: faker.internet.password({ length: 12, memorable: false }),
            phone: faker.phone.number(),
            avatar: faker.image.avatar(),
            dateOfBirth: faker.date.birthdate({ min: 18, max: 65, mode: 'age' }),
            address: {
                street: faker.location.streetAddress(),
                city: faker.location.city(),
                state: faker.location.state(),
                zipCode: faker.location.zipCode(),
                country: faker.location.country()
            },
            company: faker.company.name(),
            jobTitle: faker.person.jobTitle(),
            department: faker.commerce.department(),
            isActive: faker.datatype.boolean({ probability: 0.9 }),
            createdAt: faker.date.past(),
            updatedAt: faker.date.recent()
        };
    }

    /**
     * Generate admin user
     */
    buildAdmin(overrides = {}) {
        return this.build({
            role: 'admin',
            permissions: ['read', 'write', 'delete', 'admin'],
            isActive: true,
            ...overrides
        });
    }

    /**
     * Generate test user with predictable data
     */
    buildTestUser(overrides = {}) {
        const seq = this.sequence('testUser');
        return this.build({
            firstName: `Test`,
            lastName: `User${seq}`,
            email: `testuser${seq}@example.com`,
            username: `testuser${seq}`,
            password: `TestPassword${seq}!`,
            ...overrides
        });
    }
}

/**
 * Product data factory
 */
class ProductFactory extends BaseFactory {
    generate() {
        const name = faker.commerce.productName();
        
        return {
            id: faker.string.uuid(),
            name,
            slug: faker.helpers.slugify(name).toLowerCase(),
            description: faker.commerce.productDescription(),
            price: parseFloat(faker.commerce.price({ min: 10, max: 1000 })),
            sku: faker.string.alphanumeric({ length: 8 }).toUpperCase(),
            category: faker.commerce.department(),
            tags: faker.helpers.arrayElements(
                ['new', 'featured', 'sale', 'popular', 'limited'],
                faker.number.int({ min: 1, max: 3 })
            ),
            images: Array.from({ length: faker.number.int({ min: 1, max: 5 }) }, () => ({
                url: faker.image.url(),
                alt: faker.lorem.words(3)
            })),
            inventory: {
                quantity: faker.number.int({ min: 0, max: 1000 }),
                lowStockThreshold: faker.number.int({ min: 5, max: 20 })
            },
            specifications: {
                weight: `${faker.number.float({ min: 0.1, max: 50, multipleOf: 0.1 })} kg`,
                dimensions: `${faker.number.int({ min: 10, max: 100 })}x${faker.number.int({ min: 10, max: 100 })}x${faker.number.int({ min: 10, max: 100 })} cm`,
                material: faker.commerce.productMaterial(),
                color: faker.color.human()
            },
            rating: faker.number.float({ min: 1, max: 5, multipleOf: 0.1 }),
            reviewCount: faker.number.int({ min: 0, max: 1000 }),
            isAvailable: faker.datatype.boolean({ probability: 0.8 }),
            createdAt: faker.date.past(),
            updatedAt: faker.date.recent()
        };
    }

    /**
     * Generate out of stock product
     */
    buildOutOfStock(overrides = {}) {
        return this.build({
            inventory: { quantity: 0, lowStockThreshold: 10 },
            isAvailable: false,
            ...overrides
        });
    }

    /**
     * Generate discounted product
     */
    buildOnSale(overrides = {}) {
        const regularPrice = parseFloat(faker.commerce.price({ min: 50, max: 1000 }));
        const discountPercentage = faker.number.int({ min: 10, max: 50 });
        
        return this.build({
            price: regularPrice,
            salePrice: regularPrice * (1 - discountPercentage / 100),
            discountPercentage,
            tags: ['sale', ...this.generate().tags],
            ...overrides
        });
    }
}

/**
 * Order data factory
 */
class OrderFactory extends BaseFactory {
    constructor() {
        super();
        this.userFactory = new UserFactory();
        this.productFactory = new ProductFactory();
    }

    generate() {
        const items = Array.from(
            { length: faker.number.int({ min: 1, max: 5 }) },
            () => {
                const product = this.productFactory.build();
                const quantity = faker.number.int({ min: 1, max: 3 });
                return {
                    product,
                    quantity,
                    price: product.price,
                    total: product.price * quantity
                };
            }
        );
        
        const subtotal = items.reduce((sum, item) => sum + item.total, 0);
        const tax = subtotal * 0.08; // 8% tax
        const shipping = faker.number.float({ min: 5, max: 25, multipleOf: 0.01 });
        
        return {
            id: faker.string.uuid(),
            orderNumber: `ORD-${faker.string.numeric({ length: 8 })}`,
            customer: this.userFactory.build(),
            items,
            status: faker.helpers.arrayElement(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
            paymentMethod: faker.helpers.arrayElement(['credit_card', 'paypal', 'bank_transfer']),
            paymentStatus: faker.helpers.arrayElement(['pending', 'paid', 'failed', 'refunded']),
            shipping: {
                method: faker.helpers.arrayElement(['standard', 'express', 'overnight']),
                address: {
                    street: faker.location.streetAddress(),
                    city: faker.location.city(),
                    state: faker.location.state(),
                    zipCode: faker.location.zipCode(),
                    country: faker.location.country()
                },
                trackingNumber: faker.string.alphanumeric({ length: 12 }).toUpperCase(),
                estimatedDelivery: faker.date.future()
            },
            pricing: {
                subtotal,
                tax,
                shipping,
                total: subtotal + tax + shipping
            },
            notes: faker.lorem.sentence(),
            createdAt: faker.date.past(),
            updatedAt: faker.date.recent()
        };
    }

    /**
     * Generate completed order
     */
    buildCompleted(overrides = {}) {
        return this.build({
            status: 'delivered',
            paymentStatus: 'paid',
            deliveredAt: faker.date.recent(),
            ...overrides
        });
    }
}

/**
 * API request/response factory
 */
class ApiFactory extends BaseFactory {
    generate() {
        return {
            endpoint: faker.internet.url() + faker.system.directoryPath(),
            method: faker.helpers.arrayElement(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']),
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-Request-ID': faker.string.uuid(),
                'User-Agent': faker.internet.userAgent()
            },
            query: {
                page: faker.number.int({ min: 1, max: 10 }),
                limit: faker.helpers.arrayElement([10, 20, 50, 100]),
                sort: faker.helpers.arrayElement(['asc', 'desc']),
                filter: faker.lorem.word()
            },
            body: {
                data: faker.lorem.words(5)
            },
            response: {
                status: faker.helpers.arrayElement([200, 201, 204, 400, 401, 403, 404, 500]),
                data: {
                    id: faker.string.uuid(),
                    message: faker.lorem.sentence()
                }
            }
        };
    }

    /**
     * Generate successful response
     */
    buildSuccess(overrides = {}) {
        return this.build({
            response: {
                status: 200,
                data: {
                    success: true,
                    message: 'Operation completed successfully',
                    ...overrides.data
                }
            },
            ...overrides
        });
    }

    /**
     * Generate error response
     */
    buildError(statusCode = 400, overrides = {}) {
        const errorMessages = {
            400: 'Bad Request',
            401: 'Unauthorized',
            403: 'Forbidden',
            404: 'Not Found',
            500: 'Internal Server Error'
        };
        
        return this.build({
            response: {
                status: statusCode,
                data: {
                    success: false,
                    error: {
                        code: statusCode,
                        message: errorMessages[statusCode] || 'Error occurred',
                        details: faker.lorem.sentence()
                    }
                }
            },
            ...overrides
        });
    }
}

/**
 * Factory manager to access all factories
 */
class TestDataFactory {
    constructor() {
        this.user = new UserFactory();
        this.product = new ProductFactory();
        this.order = new OrderFactory();
        this.api = new ApiFactory();
        this.faker = faker;
    }

    /**
     * Reset all sequences
     */
    resetSequences() {
        Object.values(this).forEach(factory => {
            if (factory instanceof BaseFactory) {
                factory.sequences = {};
            }
        });
    }

    /**
     * Set faker locale
     * @param {string} locale - Locale code (e.g., 'en_US', 'de_DE')
     */
    setLocale(locale) {
        faker.locale = locale;
    }

    /**
     * Set faker seed for reproducible data
     * @param {number} seed - Seed value
     */
    setSeed(seed) {
        faker.seed(seed);
    }

    /**
     * Generate custom data using faker directly
     * @param {Function} generator - Generator function
     */
    custom(generator) {
        return generator(faker);
    }
}

// Export singleton instance
const testDataFactory = new TestDataFactory();

module.exports = {
    BaseFactory,
    UserFactory,
    ProductFactory,
    OrderFactory,
    ApiFactory,
    TestDataFactory,
    testDataFactory
};