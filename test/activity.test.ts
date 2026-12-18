import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { ModCopy, type CopyHost, type ModData } from "../src/mods/copy";
import type { UIElement, UINode } from "../src/mods/description";
import type { EngineFactory } from "../src/mods/engine";
import { wasmEngine } from "../src/mods/engine-wasm";
import { RUNTIME_FILES } from "../src/mods/runtime.generated";

const MOD = readFileSync(join(process.cwd(), "customizations/mods/personal-activity/main.js"), "utf8");
const THEME = {
  background: "#101010", foreground: "#ffffff", muted: "#aaaaaa", dim: "#777777",
  accent: "#55aaff", accent_foreground: "#000000", raised: "#222222", border: "#333333",
};

const text = (node: UINode | null | undefined): string =>
  node == null ? "" : typeof node === "string" ? node : (node.k ?? []).map(text).join(" ");

async function until<T>(check: () => T | undefined | false | null, timeoutMs = 3000): Promise<T> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const value = check();
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  throw new Error("timed out waiting for activity update");
}

function byId(node: UINode | null, id: string): UIElement | null {
  if (!node || typeof node === "string") return null;
  if (node.key === id) return node;
  for (const child of node.k ?? []) {
    const found = byId(child, id);
    if (found) return found;
  }
  return null;
}

function session(address: string, space: string, title: string, statusAt: number | null, machine = "server") {
  return {
    address, machine, space, tab: "tab", name: null, title, cwd: "/repo", state: "live",
    status: "working", message: "", statusAt, createdAt: 100, turn: 1, parent: null,
    labels: {}, argv: ["pi"], program: { key: "pi", name: "Pi", icon: null, tint: true, agent: true },
    space_name: "Project",
  };
}

function setup(sessions: unknown[], storage: Record<string, string>, calls: string[]) {
  const data: ModData = { props: {}, agents: [], terminals: sessions, spaces: [], machines: [], theme: THEME };
  const host: CopyHost = {
    engine: wasmEngine as EngineFactory,
    runtime: RUNTIME_FILES,
    call: async (name, args) => {
      calls.push(`${name}:${JSON.stringify(args)}`);
      return null;
    },
    post: () => {},
  };
  return new ModCopy("personal-activity", host, () => data, storage, () => {});
}

test("sorts updates newest-first, pins a stable project without opening its terminal, and restores pins", async () => {
  const calls: string[] = [];
  const storage: Record<string, string> = {};
  const items = [
    session("core-a:t1", "space-1", "Older update", 100),
    session("core-a:t2", "space-1", "Newer in same project", 150),
    session("core-b:t3", "space-1", "Newest other machine", 200),
    { ...session("core-a:finished", "space-1", "Finished session", 300), state: "finished" },
  ];
  const copy = setup(items, storage, calls);
  expect(await copy.load({ "main.js": MOD })).toBe(true);
  let rendered = text(copy.current.description);
  expect(rendered).not.toContain("Finished session");
  expect(rendered.indexOf("Newest other machine")).toBeLessThan(rendered.indexOf("Newer in same project"));
  expect(rendered.indexOf("Newer in same project")).toBeLessThan(rendered.indexOf("Older update"));

  const pin = byId(copy.current.description, "activity-pin-core-a:t1");
  expect(pin && text(pin)).toContain("Pin project");
  copy.event(pin!.on!.click!);
  await until(() => storage["activity.pins"]);
  await until(() => text(copy.current.description).includes("Unpin project"));

  rendered = text(copy.current.description);
  expect(rendered.indexOf("Newer in same project")).toBeLessThan(rendered.indexOf("Newest other machine"));
  expect(rendered.indexOf("Older update")).toBeLessThan(rendered.indexOf("Newest other machine"));
  expect(text(byId(copy.current.description, "activity-pin-core-a:t2"))).toBe("Unpin project");
  expect(text(byId(copy.current.description, "activity-pin-core-b:t3"))).toBe("Pin project");
  expect(calls).toEqual([]);
  expect(storage["activity.pins"]).toContain("core-a");

  await copy.close();
  const renamed = items.map((item) => ({ ...item, machine: "renamed machine", space_name: "Renamed project" }));
  const restored = setup(renamed, storage, calls);
  expect(await restored.load({ "main.js": MOD })).toBe(true);
  expect(text(byId(restored.current.description, "activity-pin-core-a:t1"))).toBe("Unpin project");
  expect(text(byId(restored.current.description, "activity-pin-core-b:t3"))).toBe("Pin project");

  restored.event(byId(restored.current.description, "activity-pin-core-a:t1")!.on!.click!);
  await until(() => !text(restored.current.description).includes("Unpin project"));
  rendered = text(restored.current.description);
  expect(rendered.indexOf("Newest other machine")).toBeLessThan(rendered.indexOf("Newer in same project"));
  expect(calls).toEqual([]);

  restored.event(byId(restored.current.description, "activity-core-b:t3")!.on!.click!);
  await until(() => calls.length > 0);
  expect(calls).toContain('run:["terminal.show",{"terminal":"core-b:t3"}]');
  await restored.close();
});

test("uses session start time when no status update time is reported", async () => {
  const calls: string[] = [];
  const sessions = [
    { ...session("core-a:new", "one", "Started later", null), createdAt: 500 },
    { ...session("core-b:update", "two", "Updated earlier", 400), createdAt: 100 },
  ];
  const copy = setup(sessions, {}, calls);
  expect(await copy.load({ "main.js": MOD })).toBe(true);
  const rendered = text(copy.current.description);
  expect(rendered.indexOf("Started later")).toBeLessThan(rendered.indexOf("Updated earlier"));
  await copy.close();
});

test("breaks equal update times by stable session address", async () => {
  const calls: string[] = [];
  const sessions = [
    session("core-b:t1", "one", "Machine B", 500),
    session("core-a:t2", "two", "Machine A second", 500),
    session("core-a:t1", "three", "Machine A first", 500),
  ];
  const copy = setup(sessions, {}, calls);
  expect(await copy.load({ "main.js": MOD })).toBe(true);
  const rendered = text(copy.current.description);
  expect(rendered.indexOf("Machine A first")).toBeLessThan(rendered.indexOf("Machine A second"));
  expect(rendered.indexOf("Machine A second")).toBeLessThan(rendered.indexOf("Machine B"));
  await copy.close();
});
