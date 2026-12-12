/** Allow non-browser clients, but reject browser requests from any unconfigured origin. CORS remains a separate browser-enforced control. */
export function isAllowedRequestOrigin(request, configuredOrigin) {
  const requestOrigin = request.headers.get("origin");
  if (requestOrigin === null) return true;
  if (typeof configuredOrigin !== "string" || configuredOrigin === "" || configuredOrigin === "*") {
    return false;
  }
  return requestOrigin === configuredOrigin;
}
