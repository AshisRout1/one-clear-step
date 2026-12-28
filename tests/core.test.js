import test from "node:test";
import assert from "node:assert/strict";
import { chooseNext, cleanTask, loadTasks, saveTasks, scoreTask, STORAGE_KEY } from "../src/core.js";

const task = (id, values = {}) => cleanTask({ id, title: `Task ${id}`, importance: "medium", effort: "steady", minutes: 20, createdAt: 1, ...values });

test("cleanTask trims, bounds, and normalizes user input", () => {
  assert.equal(cleanTask({ title: "  call Sam  ", minutes: 500 }).title, "call Sam");
  assert.equal(cleanTask({ title: "  call Sam  ", minutes: 500 }).minutes, 240);
  assert.equal(cleanTask({ title: "   " }), null);
  assert.equal(cleanTask({ title: "x", importance: "bogus" }).importance, "medium");
});

test("chooseNext picks a useful open task and excludes completed tasks", () => {
  const easy = task("a", { importance: "low", effort: "light", minutes: 10 });
  const important = task("b", { importance: "high", effort: "steady", minutes: 20 });
  assert.equal(chooseNext([easy, important], "2026-01-01").id, "b");
  assert.equal(chooseNext([{ ...important, done: true }]), null);
});

test("due today and overdue actions receive urgency; future dates do not", () => {
  const base = task("x", { importance: "low", effort: "heavy", minutes: 60 });
  assert.equal(scoreTask({ ...base, due: "2026-04-10" }, "2026-04-10") - scoreTask(base, "2026-04-10"), 18);
  assert.equal(scoreTask({ ...base, due: "2026-04-09" }, "2026-04-10") - scoreTask(base, "2026-04-10"), 18);
  assert.equal(scoreTask({ ...base, due: "2026-04-11" }, "2026-04-10"), scoreTask(base, "2026-04-10"));
});

test("storage round-trips tasks and tolerates malformed data", () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  saveTasks(storage, [task("a")]);
  assert.equal(loadTasks(storage)[0].id, "a");
  assert.equal(values.has(STORAGE_KEY), true);
  values.set(STORAGE_KEY, "not json");
  assert.deepEqual(loadTasks(storage), []);
  values.set(STORAGE_KEY, "{}");
  assert.deepEqual(loadTasks(storage), []);
});
