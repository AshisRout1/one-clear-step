export const STORAGE_KEY = "one-clear-step.tasks.v1";
const urgencyWeight = 18;
const importanceWeight = { high: 30, medium: 18, low: 8 };
const effortCost = { light: 0, steady: 7, heavy: 14 };

export function cleanTask(input) {
  if (!input || typeof input.title !== "string") return null;
  const title = input.title.trim().slice(0, 120);
  if (!title) return null;
  const minutes = Number(input.minutes);
  return {
    id: String(input.id || ""), title,
    importance: ["high", "medium", "low"].includes(input.importance) ? input.importance : "medium",
    effort: ["light", "steady", "heavy"].includes(input.effort) ? input.effort : "steady",
    minutes: Number.isFinite(minutes) ? Math.max(5, Math.min(240, Math.round(minutes))) : 15,
    due: /^\d{4}-\d{2}-\d{2}$/.test(input.due || "") ? input.due : "",
    done: Boolean(input.done), createdAt: Number(input.createdAt) || 0,
  };
}

export function scoreTask(task, today = new Date().toISOString().slice(0, 10)) {
  if (task.done) return -Infinity;
  const timeBonus = Math.max(0, 16 - task.minutes / 5);
  const urgency = task.due && task.due <= today ? urgencyWeight : 0;
  const tieBreaker = [...task.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 5;
  return (importanceWeight[task.importance] ?? importanceWeight.medium)
    + timeBonus - (effortCost[task.effort] ?? effortCost.steady) + urgency + tieBreaker;
}

export function chooseNext(tasks, today) {
  return tasks.filter(task => !task.done)
    .map(task => ({ task, score: scoreTask(task, today) }))
    .sort((a, b) => b.score - a.score || a.task.createdAt - b.task.createdAt)[0]?.task ?? null;
}

export function loadTasks(storage) {
  try {
    const parsed = JSON.parse(storage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.map(cleanTask).filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function saveTasks(storage, tasks) {
  storage.setItem(STORAGE_KEY, JSON.stringify(tasks.map(cleanTask).filter(Boolean)));
}
