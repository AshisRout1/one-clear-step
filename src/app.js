import { chooseNext, cleanTask, loadTasks, saveTasks } from "./core.js";
import { parseCommand, runCommand } from "./chat.js";

const $ = selector => document.querySelector(selector);
const form = $("#task-form");
const list = $("#task-list");
const suggestion = $("#suggestion");
const status = $("#status");
const chatLog = $("#chat-log");
const chatForm = $("#chat-form");
let tasks = loadTasks(localStorage);
let selectedId = null;

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const store = () => saveTasks(localStorage, tasks);
const dateLabel = value => value ? new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";

function addChatMessage(role, message) {
  const bubble = document.createElement("p");
  bubble.className = `chat-message ${role}`;
  bubble.textContent = message;
  chatLog.append(bubble);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function sendChatCommand(message) {
  const text = message.trim();
  if (!text) return;
  addChatMessage("user", text);
  const command = parseCommand(text);
  const result = runCommand(command, tasks, { id: crypto.randomUUID(), createdAt: Date.now() });
  tasks = result.tasks;
  if (["add", "done", "remove", "clear"].includes(command.type)) store();
  selectedId = result.task?.id ?? null;
  render();
  if (result.task) {
    $("#suggested-title").textContent = result.task.title;
    suggestion.hidden = false;
  }
  addChatMessage("bot", result.reply);
  status.textContent = result.reply;
}

function render() {
  const active = tasks.filter(task => !task.done);
  const complete = tasks.filter(task => task.done).length;
  $("#count").textContent = `${active.length} open · ${complete} done`;
  $("#empty").hidden = tasks.length > 0;
  $("#clear-done").disabled = complete === 0;
  list.innerHTML = tasks.map(task => `
    <li class="task ${task.done ? "is-done" : ""} ${task.id === selectedId ? "is-selected" : ""}">
      <label class="task-main"><input type="checkbox" data-done="${escapeHtml(task.id)}" ${task.done ? "checked" : ""} aria-label="Mark ${escapeHtml(task.title)} ${task.done ? "open" : "done"}">
        <span class="task-copy"><strong>${escapeHtml(task.title)}</strong><small>${task.minutes} min · ${task.effort} effort · ${task.importance} importance${task.due ? ` · due ${dateLabel(task.due)}` : ""}</small></span></label>
      <button class="delete" data-delete="${escapeHtml(task.id)}" aria-label="Delete ${escapeHtml(task.title)}" title="Delete">×</button>
    </li>`).join("");
  if (selectedId && !tasks.some(task => task.id === selectedId && !task.done)) selectedId = null;
  if (!selectedId) suggestion.hidden = true;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const task = cleanTask({ id: crypto.randomUUID(), title: data.get("title"), importance: data.get("importance"), effort: data.get("effort"), minutes: data.get("minutes"), due: data.get("due"), createdAt: Date.now() });
  if (!task) return;
  tasks.unshift(task); store(); form.reset(); $("#title").focus(); render();
  status.textContent = "Added to your list.";
});

$("#pick").addEventListener("click", () => {
  const task = chooseNext(tasks);
  if (!task) { status.textContent = "Add an action first, then we can find a starting point."; return; }
  selectedId = task.id; render();
  $("#suggested-title").textContent = task.title;
  suggestion.hidden = false;
  status.textContent = `Your next step is ${task.title}.`;
  suggestion.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

list.addEventListener("change", event => {
  const id = event.target.dataset.done;
  if (!id) return;
  tasks = tasks.map(task => task.id === id ? { ...task, done: event.target.checked } : task);
  store(); render(); status.textContent = event.target.checked ? "Nice work. Marked done." : "Back on your list.";
});
list.addEventListener("click", event => {
  const id = event.target.dataset.delete;
  if (!id) return;
  tasks = tasks.filter(task => task.id !== id); store(); render(); status.textContent = "Action removed.";
});
$("#clear-done").addEventListener("click", () => {
  tasks = tasks.filter(task => !task.done); store(); render(); status.textContent = "Completed actions cleared.";
});
chatForm.addEventListener("submit", event => {
  event.preventDefault();
  const input = $("#chat-input");
  sendChatCommand(input.value);
  input.value = "";
  input.focus();
});
$("#chat-log").addEventListener("click", event => {
  const command = event.target.closest("[data-command]")?.dataset.command;
  if (command) sendChatCommand(command);
});
render();
