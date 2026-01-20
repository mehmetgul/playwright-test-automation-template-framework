/**
 * Simple Credentials Utility
 * Reads credentials directly from environment variables
 * Much simpler than the previous complex approach
 */

/**
 * Get credentials for The Internet demo site
 */
function getTheInternetCredentials() {
    const username = process.env.THE_INTERNET_USERNAME;
    const password = process.env.THE_INTERNET_PASSWORD;
    
    if (!username || !password) {
        throw new Error(
            'The Internet credentials not found in environment variables. ' +
            'Please set THE_INTERNET_USERNAME and THE_INTERNET_PASSWORD in your .env file.'
        );
    }
    
    return { username, password };
}

/**
 * Get wrong credentials for The Internet demo site
 */
function getTheInternetWrongCredentials() {
    const username = process.env.THE_INTERNET_USERNAME;
    const password = process.env.THE_INTERNET_PASSWORD;
    
    if (!username || !password) {
        throw new Error(
            'The Internet credentials not found in environment variables. ' +
            'Please set THE_INTERNET_USERNAME and THE_INTERNET_PASSWORD in your .env file.'
        );
    }
    
    return { username, password };
}

/**
 * Get API credentials (example for future use)
 */
function getApiCredentials() {
    const username = process.env.API_USERNAME;
    const password = process.env.API_PASSWORD;
    
    if (!username || !password) {
        throw new Error(
            'API credentials not found in environment variables. ' +
            'Please set API_USERNAME and API_PASSWORD in your .env file.'
        );
    }
    
    return { username, password };
}

/**
 * Get invalid credentials for testing
 * Reads from environment variables to avoid hard-coded credentials
 */
function getInvalidCredentials() {
    const invalidCredentials = [];
    
    // Read up to 3 sets of invalid credentials from environment variables
    for (let i = 1; i <= 3; i++) {
        const username = process.env[`INVALID_CRED_${i}_USERNAME`];
        const password = process.env[`INVALID_CRED_${i}_PASSWORD`];
        const description = process.env[`INVALID_CRED_${i}_DESC`];
        
        if (username !== undefined && password !== undefined && description) {
            invalidCredentials.push({
                username: username,
                password: password,
                description: description
            });
        }
    }
    
    // Fallback if no environment variables are set (shouldn't happen in normal usage)
    if (invalidCredentials.length === 0) {
        throw new Error(
            'Invalid credentials not found in environment variables. ' +
            'Please ensure INVALID_CRED_1_USERNAME, INVALID_CRED_1_PASSWORD, INVALID_CRED_1_DESC, etc. are set.'
        );
    }
    
    return invalidCredentials;
}

module.exports = {
    getTheInternetCredentials,
    getApiCredentials,
    getInvalidCredentials
}; 