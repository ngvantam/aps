const axios = require("axios");

class APSService {
  constructor() {
    this.baseURL = "https://developer.api.autodesk.com";
    this.token = null;
    this.tokenExpiry = null;
  }

  async getAccessToken() {
    // Check if token is still valid
    if (this.token && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.token;
    }

    // Check if credentials are configured
    if (!process.env.CLIENT_ID || !process.env.CLIENT_SECRET) {
      throw new Error(
        "APS credentials not configured. Please set CLIENT_ID and CLIENT_SECRET in .env file. " +
        "Get credentials from: https://developer.autodesk.com/"
      );
    }

    try {
      const response = await axios.post(
        `${this.baseURL}/authentication/v2/token`,
        new URLSearchParams({
          grant_type: "client_credentials",
          scope: "data:read data:write bucket:create bucket:read",
        }),
        {
          auth: {
            username: process.env.CLIENT_ID,
            password: process.env.CLIENT_SECRET,
          },
        }
      );

      this.token = response.data.access_token;
      // Set expiry to 5 minutes before actual expiry (default is 3600 seconds)
      this.tokenExpiry = Date.now() + (response.data.expires_in - 300) * 1000;

      return this.token;
    } catch (error) {
      console.error("Error getting APS token:", error.response?.data || error.message);
      throw new Error("Failed to get APS access token");
    }
  }

  async createBucket(bucketKey) {
    const token = await this.getAccessToken();

    try {
      const response = await axios.post(
        `${this.baseURL}/oss/v2/buckets`,
        {
          bucketKey: bucketKey,
          policyKey: "persistent",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error) {
      if (error.response?.status === 409) {
        // Bucket already exists
        console.log(`Bucket ${bucketKey} already exists`);
        return { bucketKey };
      }
      console.error("Error creating bucket:", error.response?.data || error.message);
      throw new Error("Failed to create bucket");
    }
  }

  async uploadObject(bucketKey, objectKey, buffer) {
    const token = await this.getAccessToken();

    try {
      const response = await axios.put(
        `${this.baseURL}/oss/v2/buckets/${encodeURIComponent(bucketKey)}/objects/${encodeURIComponent(objectKey)}`,
        buffer,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/octet-stream",
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error uploading object:", error.response?.data || error.message);
      throw new Error("Failed to upload object");
    }
  }

  async submitTranslationJob(bucketKey, objectKey, fileExtension) {
    const token = await this.getAccessToken();
    const urn = Buffer.from(`${bucketKey}/${objectKey}`).toString("base64");

    const formatMap = {
      rvt: "svf2",
      dwg: "svf2",
      ifc: "svf2",
    };

    const outputFormat = formatMap[fileExtension.toLowerCase()] || "svf2";

    try {
      const response = await axios.post(
        `${this.baseURL}/modelderivative/v2/designdata/job`,
        {
          input: {
            urn,
          },
          output: {
            formats: [
              {
                type: outputFormat,
                views: ["2d", "3d"],
              },
            ],
          },
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return { urn, response: response.data };
    } catch (error) {
      console.error("Error submitting translation job:", error.response?.data || error.message);
      throw new Error("Failed to submit translation job");
    }
  }

  async getTranslationStatus(urn) {
    const token = await this.getAccessToken();

    try {
      const response = await axios.get(
        `${this.baseURL}/modelderivative/v2/designdata/${urn}/manifest`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error getting translation status:", error.response?.data || error.message);
      throw new Error("Failed to get translation status");
    }
  }

  async getModels() {
    const token = await this.getAccessToken();
    const bucketKey = process.env.BUCKET_KEY || "aps-models-bucket";

    try {
      const response = await axios.get(
        `${this.baseURL}/oss/v2/buckets/${encodeURIComponent(bucketKey)}/objects`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data.items;
    } catch (error) {
      console.error("Error getting models:", error.response?.data || error.message);
      throw new Error("Failed to get models");
    }
  }
}

module.exports = new APSService();
