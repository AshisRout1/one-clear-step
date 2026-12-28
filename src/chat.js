import { chooseNext, cleanTask } from "./core.js";

export function parseCommand(message) {
  const text = String(message || "").trim();
  const add = text.match(/^add(?: task)?\s+(.+)$/i);
  if (add) return { type: "add", title: add[1].trim() };

  const done = text.match(/^(?:done|finish|complete)\s+(.+)$/i)
    || text.match(/^mark\s+(.+?)\s+done$/i);
  if (done) return { type: "done", query: done[1].trim() };

  const remove = text.match(/^(?:remove|delete)\s+(.+)$/i);
  if (remove) return { type: "remove", query: remove[1].trim() };

  if (/^(?:next|what(?:'s| is) next|what should i do(?: next)?|pick (?:one|my next step))\??$/i.test(text)) return { type: "next" };
  if (/^(?:list|show(?: me)?(?: my)? tasks|what(?:'s| is) on my list)\??$/i.test(text)) return { type: "list" };
  if (/^clear completed$/i.test(text)) return { type: "clear" };
  return { type: "help" };
}

function matchTask(tasks, query) {
  const needle = query.toLocaleLowerCase().trim();
  if (!needle) return { error: "Tell me which action you mean." };
  const matches = tasks.filter(task => !task.done && task.title.toLocaleLowerCase().includes(needle));
  if (!matches.length) return { error: `I couldn't find an open action matching “${query}”.` };
  if (matches.length > 1) return { error: `I found a few matches: ${matches.slice(0, 3).map(task => task.title).join(", ")}. Try a more specific phrase.` };
  return { task: matches[0] };
}

export function runCommand(command, tasks, { id = "chat-task", createdAt = Date.now(), today } = {}) {
  if (command.type === "add") {
    const task = cleanTask({ id, title: command.title, importance: "medium", effort: "steady", minutes: 20, createdAt });
    if (!task) return { tasks, reply: "Give me a short action to add." };
    return { tasks: [task, ...tasks], reply: `Added “${task.title}” (20 min, some focus).` };
  }
  if (command.type === "next") {
    const task = chooseNext(tasks, today);
    return task ? { tasks, task, reply: `A good place to start: “${task.title}”.` } : { tasks, reply: "Your list is clear. Add an action whenever something comes up." };
  }
  if (command.type === "done" || command.type === "remove") {
    const found = matchTask(tasks, command.query);
    if (found.error) return { tasks, reply: found.error };
    if (command.type === "done") {
      return { tasks: tasks.map(task => task.id === found.task.id ? { ...task, done: true } : task), reply: `Marked “${found.task.title}” done. Nice work.` };
    }
    return { tasks: tasks.filter(task => task.id !== found.task.id), reply: `Removed “${found.task.title}”.` };
  }
  if (command.type === "clear") {
    const count = tasks.filter(task => task.done).length;
    return { tasks: tasks.filter(task => !task.done), reply: count ? `Cleared ${count} completed ${count === 1 ? "action" : "actions"}.` : "There are no completed actions to clear." };
  }
  if (command.type === "list") {
    const open = tasks.filter(task => !task.done);
    return { tasks, reply: open.length ? `You have ${open.length} open: ${open.slice(0, 5).map(task => task.title).join("; ")}${open.length > 5 ? "; and more" : ""}.` : "You don't have any open actions right now." };
  }
  return { tasks, reply: "I can add, suggest, finish, remove, or list actions. Try “add call the dentist”, “next”, “done call the dentist”, “remove call the dentist”, or “list”." };
}
