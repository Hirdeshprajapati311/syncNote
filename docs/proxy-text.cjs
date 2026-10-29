const http = require("node:http");

const hopByHopHeaders = [
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
];

http
  .createServer((req, res) => {
    const start = Date.now();

    console.log("INCOMING:", req.method, req.url);

    const headers = { ...req.headers };

    // Let Node manage the proxy's own connections.
    delete headers.connection;
    headers.host = "127.0.0.1:8000";

    const upstream = http.request(
      {
        hostname: "127.0.0.1",
        port: 8000,
        path: req.url,
        method: req.method,
        headers,
      },
      (response) => {
        console.log(
          "UPSTREAM RESPONSE:",
          response.statusCode,
          "after",
          Date.now() - start,
          "ms",
        );

        const responseHeaders = { ...response.headers };

        // Remove hop-by-hop headers before forwarding.
        for (const header of hopByHopHeaders) {
          delete responseHeaders[header];
        }

        res.writeHead(response.statusCode, responseHeaders);

        response.on("error", (err) => {
          console.error("UPSTREAM RESPONSE ERROR:", err.message);
          res.destroy(err);
        });

        response.pipe(res);
      },
    );

    upstream.on("error", (err) => {
      console.error("UPSTREAM REQUEST ERROR:", err.message);

      if (!res.headersSent) {
        res.writeHead(502, { "Content-Type": "text/plain" });
        res.end("Proxy error");
      } else {
        res.destroy(err);
      }
    });

    req.on("error", (err) => {
      console.error("INCOMING REQUEST ERROR:", err.message);
      upstream.destroy(err);
    });

    res.on("error", (err) => {
      console.error("CLIENT RESPONSE ERROR:", err.message);
      upstream.destroy(err);
    });

    req.pipe(upstream);
  })
  .listen(3002, "127.0.0.1", () => {
    console.log("Proxy listening on port 3002");
  });

// const http = require("node:http");

// http
//   .createServer((req, res) => {
//     const start = Date.now();

//     console.log("INCOMING:", req.method, req.url);

//     const upstream = http.request(
//       {
//         hostname: "127.0.0.1",
//         port: 8000,
//         path: req.url,
//         method: req.method,
//         headers: {
//           ...req.headers,
//           host: "127.0.0.1:8000",
//           connection: "close",
//         },
//       },
//       (response) => {
//         console.log(
//           "UPSTREAM RESPONSE:",
//           response.statusCode,
//           "after",
//           Date.now() - start,
//           "ms",
//         );

//         res.writeHead(response.statusCode, response.headers);

//         response.on("error", (err) => {
//           console.error("UPSTREAM RESPONSE ERROR:", err.message);
//         });

//         res.on("error", (err) => {
//           console.error("CLIENT RESPONSE ERROR:", err.message);
//         });

//         response.pipe(res);
//       },
//     );

//     upstream.on("error", (err) => {
//       console.error("UPSTREAM REQUEST ERROR:", err.message);

//       if (!res.headersSent) {
//         res.writeHead(502, { "Content-Type": "text/plain" });
//       }

//       res.end("Proxy error");
//     });

//     req.on("error", (err) => {
//       console.error("INCOMING REQUEST ERROR:", err.message);
//     });

//     req.pipe(upstream);
//   })
//   .listen(3002, "127.0.0.1", () => {
//     console.log("Proxy listening on port 3002");
//   });
