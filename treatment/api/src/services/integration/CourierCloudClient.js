const axios = require('axios');
const qs = require('qs'); // for handling query parameters

class CourierCloudClient {
  constructor(options) {
    this.userid = optoins.userid;
    this.password = options.password;
    this.tokenEndpoint = options.url + '/authentication';
    this.resourceEndpoint = options.url;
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

    const tokenResponse = await axios.post(this.tokenEndpoint, {
      userid: this.userid,
      password: this.password,
      grant_type: 'client-credentials',
    });

    const { access_token } = tokenResponse.data;

    return access_token;
  }

}

module.exports = CourierCloudClient;