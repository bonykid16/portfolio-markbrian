import { expect, test } from "vitest";
import nextConfig from "../../next.config";

test("a picture replaced under the same name shows up within an hour, not after the default four", () => {
  const ttl = nextConfig.images?.minimumCacheTTL;
  expect(ttl).toBeDefined();
  expect(ttl!).toBeLessThanOrEqual(3600);
});
