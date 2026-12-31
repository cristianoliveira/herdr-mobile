import { describe, expect, test } from "vitest";
const { configureApp } = require("../app.config.js") as {
  configureApp: (config: any, standalone: boolean) => any;
};

const base = {
  name: "Herdr",
  scheme: "herdrmobile",
  android: { package: "dev.juanibiapina.herdrmobile", versionCode: 2 },
  updates: { url: "https://u.expo.dev/project", requestHeaders: { channel: "preview" } },
};

describe("Expo config selection", () => {
  test("keeps normal builds on the existing package, scheme, and OTA config", () => {
    expect(configureApp(base, false)).toEqual(base);
  });

  test("standalone builds use a separate package and scheme with OTA disabled", () => {
    expect(configureApp(base, true)).toEqual({
      ...base,
      scheme: "herdrmobile-standalone",
      android: { ...base.android, package: "dev.juanibiapina.herdrmobile.standalone" },
      updates: { ...base.updates, enabled: false },
    });
  });
});
