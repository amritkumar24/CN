import { readFileSync } from "node:fs";

export function demoApi() {
  function addDemoRoutes(server) {
    // Read the sample products from db.json.
    const filePath = new URL("./db.json", import.meta.url);
    const fileData = readFileSync(filePath, "utf8");
    const { products } = JSON.parse(fileData);

    // Handle requests sent to the local product API.
    server.middlewares.use("/api/products", async (request, response) => {
      // Send a JSON response with a status code.
      function send(status, data) {
        response.writeHead(status, {
          "Content-Type": "application/json",
        });
        response.end(JSON.stringify(data));
      }

      const path = request.url.split("?")[0];
      const isList = path === "/" || path === "";
      const product = products.find((item) => "/" + item.id === path);
      const method = request.method;

      try {
        // Send all products when the app requests the list.
        if (method === "GET" && isList) {
          return send(200, products);
        }

        // Check whether the requested product exists.
        if (!isList && !product) {
          return send(404, { message: "Product not found" });
        }

        // Simulate deleting an existing product.
        if (method === "DELETE" && product) {
          return send(200, {});
        }

        // Simulate adding or updating a product.
        if (
          (method === "POST" && isList) ||
          (method === "PATCH" && product)
        ) {
          let body = "";

          for await (const chunk of request) {
            body += chunk;
          }

          const changes = JSON.parse(body);
          const result = { ...product, ...changes };

          if (method === "POST") {
            return send(201, result);
          }

          return send(200, result);
        }

        return send(405, { message: "Method not allowed" });
      } catch {
        return send(400, { message: "Invalid request" });
      }
    });
  }

  // Run the demo API with Vite's development and preview servers.
  return {
    name: "easyshop-demo-api",
    configureServer: addDemoRoutes,
    configurePreviewServer: addDemoRoutes,
  };
}