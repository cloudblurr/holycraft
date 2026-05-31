import { isDevelopmentEnvironment } from "./constants";

export function shouldUseSecureAuthCookie(requestUrl: string | URL) {
  const url = typeof requestUrl === "string" ? new URL(requestUrl) : requestUrl;

  return !isDevelopmentEnvironment && url.protocol === "https:";
}
