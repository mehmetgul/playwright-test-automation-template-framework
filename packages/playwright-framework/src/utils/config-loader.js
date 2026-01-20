const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

// Load environment-specific .env file if it exists
const env = process.env.ENV || 'dit';
const envPath = path.resolve(process.cwd(), `.env.${env}`);
if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
}

// Initialize cachedConfig as null
let cachedConfig = null;

function loadConfig() {
    // Check if cachedConfig is already loaded
    if (cachedConfig !== null) {
        return cachedConfig;
    }

    // Determine environment and config file path
    const env = process.env.ENV || 'dit'; // Default to 'dit'
    // Look for config in the main project root, not in the framework package
    const configPath = path.resolve(process.cwd(), `config/${env}.json`);

    // Check if the configuration file exists
    if (!fs.existsSync(configPath)) {
        throw new Error(`Configuration file not found: ${configPath}`);
    }

    // Parse the configuration
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

    // Merge secrets from .env file
    cachedConfig = {
        ...config,
        apiKey: process.env.API_KEY,
        apiSecret: process.env.API_SECRET
    };

    // Return the cached configuration
    return cachedConfig;
}

module.exports = { loadConfig };