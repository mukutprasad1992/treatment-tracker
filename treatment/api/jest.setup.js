const dotenv = require('dotenv');
const path = require('path');

// Load environment variables for testing
dotenv.config({ path: path.join(__dirname, '../.env.test') });
