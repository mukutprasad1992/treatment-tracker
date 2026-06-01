const axios = require('axios');
const qs = require('qs'); // for handling query parameters

class OAuthClient {
  constructor(options) {
    this.clientId = options.clientId;
    this.clientSecret = options.clientSecret;
    this.tokenEndpoint = options.tokenEndpoint;
    this.resourceEndpoint = options.resourceEndpoint;
    this.tokenCache = {}; // In-memory cache for simplicity. Consider using a persistent store
  }

  async request(method, url, data, headers = {}) {
    const accessToken = await this.getAccessToken();

    const config = {
      method,
      url,
      data,
      headers: {
        ...headers,
        Authorization: `Bearer ${accessToken}`,
      },
    };

    if (method === 'GET') {
      config.params = data;
    } else if (method === 'POST' || method === 'PUT') {
      config.headers['Content-Type'] = 'application/json';
      config.data = JSON.stringify(data);
    }

    try {
      const response = await axios(config);
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 401) {
        // Handle token expiration
        await this.refreshToken();
        return this.request(method, url, data, headers);
      } else {
        throw error;
      }
    }
  }

  async getAccessToken() {
    const cachedToken = this.tokenCache.accessToken;
    const expiresAt = this.tokenCache.expiresAt;

    if (cachedToken && expiresAt > Date.now()) {
      return cachedToken;
    }

    const refreshToken = this.tokenCache.refreshToken;
    const tokenResponse = await axios.post(this.tokenEndpoint, {
      client_id: this.clientId,
      client_secret: this.clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    });

    const { access_token, refresh_token, expires_in } = tokenResponse.data;
    this.tokenCache = {
      accessToken: access_token,
      refreshToken: refresh_token,
      expiresAt: Date.now() + expires_in * 1000,
    };

    return access_token;
  }
}

module.exports = OAuthClient;