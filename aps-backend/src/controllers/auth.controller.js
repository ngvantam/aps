const apsService = require("../services/aps.service");

async function getToken(req, res) {
  try {
    const token = await apsService.getAccessToken();
    const expiresIn = apsService.tokenExpiry 
      ? Math.floor((apsService.tokenExpiry - Date.now()) / 1000)
      : 3600;

    res.json({
      access_token: token,
      expires_in: expiresIn,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  getToken,
};
