const netlifyFn = require(
  "../netlify/functions/yahoo.js"
);

module.exports = async (req, res) => {
  const qs = req.query || {};
  let rawBody = "";
  if (req.body) {
    rawBody =
      typeof req.body === "string"
        ? req.body
        : JSON.stringify(req.body);
  }
  const event = {
    queryStringParameters: qs,
    body: rawBody
  };
  const out =
    await netlifyFn.handler(event);
  const hdrs = out.headers || {};
  for (const k of Object.keys(hdrs)) {
    res.setHeader(k, hdrs[k]);
  }
  res
    .status(out.statusCode || 200)
    .send(out.body);
};
