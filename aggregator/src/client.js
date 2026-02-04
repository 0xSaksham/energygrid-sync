const axios = require("axios");
const crypto = require("crypto");

const CONFIG = {
  BASE_URL: "http://localhost:3000",
  TOKEN: "interview_token_123",
  ENDPOINT: "/device/real/query",
};

const getSecurityHeaders = () => {
  const timestamp = Date.now().toString();
  const rawString = CONFIG.ENDPOINT + CONFIG.TOKEN + timestamp;

  const signature = crypto.createHash("md5").update(rawString).digest("hex");

  return {
    timestamp: timestamp,
    signature: signature,
    "Content-Type": "application/json",
  };
};

const postDeviceQuery = (snList) => {
  return axios.post(
    `${CONFIG.BASE_URL}${CONFIG.ENDPOINT}`,
    { sn_list: snList },
    { headers: getSecurityHeaders() },
  );
};

module.exports = { postDeviceQuery };
