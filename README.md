# 🚀 Playwright Test Automation Framework

> A comprehensive, enterprise-grade test automation framework built on Playwright with advanced features for modern web applications.

[![npm version](https://badge.fury.io/js/%40adp-marketplace%2Fplaywright-framework.svg)](https://www.npmjs.com/package/@adp-marketplace/playwright-framework)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Build Status](https://github.com/your-org/playwright-framework/workflows/CI/badge.svg)](https://github.com/your-org/playwright-framework/actions)

## What You'll Learn

In this comprehensive documentation, you will learn how to:

- 🎯 **Get started** with the framework in 5 minutes
- 🏗️ **Build maintainable tests** using page object patterns
- 📊 **Generate rich reports** with Allure integration
- 🔧 **Use advanced features** like performance monitoring and visual testing
- 🚀 **Scale your test automation** across teams and projects
- 🛠️ **Extend the framework** with custom utilities

## Quick Start

Get up and running with your first test in under 5 minutes:

<details open>
<summary><strong>📋 Prerequisites</strong></summary>

- Node.js 16+ 
- npm 8+ or yarn 1.22+
- Git

</details>

### Installation

#### Option 1: Local Installation
```bash
# Clone the framework
git clone <your-repository-url>
cd api-explorer-test-automation

# Install dependencies
npm install

# Set up credentials (creates .env.dev - use actual values for The Internet demo)
echo "THE_INTERNET_USERNAME=<your_test_username>" >> .env.dev
echo "THE_INTERNET_PASSWORD=<your_test_password>" >> .env.dev
```

#### Option 2: Docker Installation (Recommended)
```bash
# Clone the framework
git clone <your-repository-url>
cd api-explorer-test-automation

# Set up environment for Docker
cp docker.env.example .env
# Edit .env with your actual credentials

# Build and run tests
npm run docker:build
npm run docker:test
```

> 🔐 **Security Note**: We use environment-specific `.env` files for credentials. This eliminates DevSecOps warnings about hard-coded credentials. See [**Credentials Guide**](./docs/secure-credentials-guide.md) for complete setup instructions.

### Your First Test

#### Local Execution
```bash
# Run sample tests
npm test -- --grep "@smoke"

# View results
npm run allure:open
```

#### Docker Execution
```bash
# Run sample smoke tests
npm run docker:smoke

# View results (starts report servers)
npm run docker:reports
# Access reports at http://localhost:5050 (Allure) or http://localhost:8080 (All reports)
```

**🎉 That's it!** You now have a working test automation framework.

## 📚 Documentation

### Getting Started
- [⚡ **Quick Start Guide**](./docs/quick-start.md) - Get running in 5 minutes
- [🐳 **Docker Setup Guide**](./DOCKER.md) - Complete Docker implementation guide
- [🔐 **Credentials Setup**](./docs/secure-credentials-guide.md) - Secure credential management (DevSecOps compliant)
- [📝 **Test Creation Guide**](./docs/test-creation-guide.md) - Comprehensive test writing guide
- [📋 **Universal Checklist**](./docs/universal-test-development-checklist.md) - Step-by-step development process
- [🖥️ **CLI Reference**](./docs/cli-reference.md) - Complete command reference

### Framework Guide
- [🏗️ **Development Process**](./docs/test-development-process.md) - Framework architecture and patterns
- [🚫 **Anti-Patterns**](./docs/framework-anti-patterns.md) - Common mistakes to avoid
- [📝 **Quick Start Checklist**](./docs/quick-start-checklist.md) - Team guidelines

### Advanced Features
- [📈 **Performance Testing**](./docs/performance.md) - Core Web Vitals monitoring
- [📊 **Allure Reports**](./docs/allure-reports.md) - Rich test reporting

### API Reference
- [🔧 **Core Utilities**](./docs/api/utilities.md) - Framework utility functions
- [🧪 **Fixtures**](./docs/api/fixtures.md) - Available test fixtures

### Documentation Hub
- [📚 **Documentation Index**](./docs/README.md) - Complete documentation navigation

## 🌟 Key Features

### 🎯 **Core Capabilities**
- **Multi-browser Testing** - Chrome, Firefox, Safari, Edge
- **Page Object Model** - Maintainable test architecture
- **Smart Waits** - Intelligent element waiting strategies
- **Rich Fixtures** - Comprehensive test utilities
- **Data Management** - Factory patterns and static data

### 📊 **Advanced Reporting**
- **Allure Integration** - Beautiful, interactive reports
- **Custom Dashboards** - Team-specific metrics
- **Failure Analysis** - Detailed error investigation
- **Historical Trends** - Track test stability over time

### 🔧 **Developer Experience**
- **TypeScript Support** - Full type safety (optional)
- **IntelliSense** - IDE autocompletion
- **Debug Tools** - Built-in debugging utilities
- **Hot Reload** - Fast development cycles

### ⚡ **Performance & Scale**
- **Parallel Execution** - Run tests concurrently
- **Test Sharding** - Distribute across workers
- **Smart Retries** - Automatic failure recovery
- **Resource Optimization** - Efficient test execution

### 🐳 **Docker & DevOps**
- **Containerized Execution** - Consistent test environment
- **Multi-Service Orchestration** - Docker Compose setup
- **Report Servers** - Allure and Nginx for report hosting
- **CI/CD Ready** - Seamless integration with pipelines
- **Distributed Testing** - Shard tests across containers

## 🚀 What's Next?

### New to Test Automation?
👉 Start with our [**Quick Start Guide**](./docs/quick-start.md)

### Prefer Docker Setup?
👉 Follow the [**Docker Setup Guide**](./DOCKER.md)

### Ready to Write Tests?
👉 Follow the [**Test Creation Guide**](./docs/test-creation-guide.md)

### Need Team Guidelines?
👉 Use the [**Universal Checklist**](./docs/universal-test-development-checklist.md)

### Want Advanced Features?
👉 Explore [**Performance Testing**](./docs/performance.md) or [**Allure Reports**](./docs/allure-reports.md)

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

Built with ❤️ using:
- [Playwright](https://playwright.dev/) - The foundation of our framework
- [Allure](https://docs.qameta.io/allure/) - Beautiful test reporting
- [Faker.js](https://fakerjs.dev/) - Test data generation
- And many other amazing open source projects

---

**Ready to get started?** 👉 [**Begin with the Quick Start Guide**](./docs/quick-start.md)