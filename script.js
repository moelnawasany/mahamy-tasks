const $ = s => document.querySelector(s);
let tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
let filter = "all", q = "";
const save = () => localStorage.setItem("tasks", JSON.stringify(tasks));
const PR = { high: "عاجلة", mid: "مهمة", low: "عادية" };

function render() {
  const list = $("#list"); list.innerHTML = "";
  const today = new Date().toISOString().split("T")[0];
  const shown = tasks.filter(t => (filter === "all" || (filter === "done") === t.done) && t.title.includes(q.trim()));
  if (!shown.length) list.innerHTML = '<p class="empty">مفيش مهام هنا 🎉</p>';
  shown.forEach(t => {
    const li = document.createElement("li");
    li.className = `${t.prio} ${t.done ? "done" : ""} ${t.due && t.due < today && !t.done ? "late" : ""}`;
    const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = t.done;
    cb.onchange = () => { t.done = cb.checked; save(); render(); };
    const box = document.createElement("div"); box.className = "txt";
    const b = document.createElement("b"); b.textContent = t.title;
    const s = document.createElement("small"); s.textContent = PR[t.prio] + (t.due ? " · " + t.due : "");
    box.append(b, s);
    const d = document.createElement("button"); d.className = "del"; d.textContent = "🗑"; d.setAttribute("aria-label", "حذف");
    d.onclick = () => { tasks = tasks.filter(x => x.id !== t.id); save(); render(); };
    li.append(cb, box, d); list.appendChild(li);
  });
  const done = tasks.filter(t => t.done).length;
  $("#summary").textContent = tasks.length ? `${done} من ${tasks.length} مهمة اتنفذت` : "لا توجد مهام";
  $("#bar").style.width = tasks.length ? (done / tasks.length * 100) + "%" : "0";
}
$("#addForm").addEventListener("submit", e => {
  e.preventDefault();
  const title = $("#title").value.trim(); if (!title) return;
  tasks.unshift({ id: Date.now(), title, prio: $("#prio").value, due: $("#due").value, done: false });
  save(); e.target.reset(); render();
});
$("#tabs").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  document.querySelectorAll("#tabs button").forEach(x => x.classList.remove("on"));
  b.classList.add("on"); filter = b.dataset.f; render();
});
$("#search").addEventListener("input", e => { q = e.target.value; render(); });
$("#clear").onclick = () => { tasks = tasks.filter(t => !t.done); save(); render(); };
$("#theme").onclick = () => {
  document.body.classList.toggle("dark");
  const dark = document.body.classList.contains("dark");
  $("#theme").textContent = dark ? "☀️" : "🌙"; localStorage.setItem("dark", dark ? "1" : "");
};
if (localStorage.getItem("dark")) { document.body.classList.add("dark"); $("#theme").textContent = "☀️"; }
render();
