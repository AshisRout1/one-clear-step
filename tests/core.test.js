import test from "node:test";
import assert from "node:assert/strict";
import { chooseNext, cleanTask, loadTasks, saveTasks, scoreTask, STORAGE_KEY } from "../src/core.js";
import { parseCommand, runCommand } from "../src/chat.js";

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

test("assistant parses supported list commands and falls back to help", () => {
  assert.deepEqual(parseCommand("add call the dentist"), { type: "add", title: "call the dentist" });
  assert.deepEqual(parseCommand("what should I do next?"), { type: "next" });
  assert.deepEqual(parseCommand("mark the dentist done"), { type: "done", query: "the dentist" });
  assert.deepEqual(parseCommand("remove old note"), { type: "remove", query: "old note" });
  assert.deepEqual(parseCommand("clear completed"), { type: "clear" });
  assert.deepEqual(parseCommand("show my tasks"), { type: "list" });
  assert.equal(parseCommand("do something magical").type, "help");
});

test("assistant adds actions with sensible defaults and can complete or remove a match", () => {
  const added = runCommand(parseCommand("add call the dentist"), [], { id: "chat-1", createdAt: 2 });
  assert.equal(added.tasks[0].title, "call the dentist");
  assert.equal(added.tasks[0].minutes, 20);
  const done = runCommand(parseCommand("done dentist"), added.tasks);
  assert.equal(done.tasks[0].done, true);
  const removed = runCommand(parseCommand("remove dentist"), added.tasks);
  assert.equal(removed.tasks.length, 0);
});

test("assistant does not guess when a task phrase is ambiguous", () => {
  const tasks = [task("a", { title: "Email Sam" }), task("b", { title: "Email Lee" })];
  const result = runCommand(parseCommand("done email"), tasks);
  assert.match(result.reply, /more specific/);
  assert.equal(result.tasks.filter(item => item.done).length, 0);
});

test("assistant lists tasks, chooses the next action, and clears completed items", () => {
  const tasks = [task("a", { title: "Email Sam" }), task("b", { title: "Old note", done: true })];
  assert.match(runCommand(parseCommand("list"), tasks).reply, /Email Sam/);
  assert.equal(runCommand(parseCommand("next"), tasks).task.id, "a");
  const cleared = runCommand(parseCommand("clear completed"), tasks);
  assert.equal(cleared.tasks.length, 1);
  assert.equal(cleared.tasks[0].id, "a");
});
