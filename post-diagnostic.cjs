const http = require("http");

const body = JSON.stringify({
  title: "Autocannon Comparison",
  content: "Checking request body."
});

const req = http.request({
  hostname: "127.0.0.1",
  port: 3002,
  path: "/api/v1/notes",
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.SYNCNOTE_TOKEN}`,
    Accept: "application/json",
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(body)
  }
}, res => {
  let data = "";
  res.on("data", chunk => data += chunk);
  res.on("end", () => {
    console.log("Status:", res.statusCode);
    console.log("Response:", data);
  });
});

req.write(body);
req.end();
