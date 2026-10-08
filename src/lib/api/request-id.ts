import { randomUUID } from "crypto";

/** One id per HTTP call so logs and error bodies can point at the same request. */
export function newRequestId(): string {
  return `req_${randomUUID().replace(/-/g, "").slice(0, 12)}`;
}
