
// ---------------- Data ----------------
const avatars = [
  { id: "warrior", name: "Aurek the Warrior" },
  { id: "mage", name: "Lyra the Mage" },
  { id: "rogue", name: "Sable the Rogue" },
  { id: "healer", name: "Ilyen the Healer" }
];

let selected = localStorage.getItem("selected") || "warrior";
let progress = JSON.parse(localStorage.getItem("progress") || '{}');
let tasks = JSON.parse(localStorage.getItem("tasks") || '[]');

if (Object.keys(progress).length === 0) {
  avatars.forEach(a => progress[a.id] = { level: 1, xp: 0 });
}
if (tasks.length === 0) {
  tasks = [
    { id: 1, title: "Practice skill", xp: 30, done: false },
    { id: 2, title: "Mini quest", xp: 50, done: false }
  ];
}

const MAX_LEVEL = 10;

// ---------------- UI Rendering ----------------
function renderAvatars() {
  const box = document.getElementById("avatarList");
  box.innerHTML = avatars.map(a => `
    <div onclick="selectAvatar('${a.id}')" class="avatar-card flex items-center p-3 rounded cursor-pointer bg-gray-900 border ${selected === a.id ? 'border-yellow-400' : 'border-gray-700'}">
      <div class="ml-3">
        <div class="font-semibold">${a.name}</div>
        <div class="text-sm text-gray-400">Lv ${progress[a.id].level}</div>
      </div>
    </div>
  `).join('');
}

function renderSelectedAvatar() {
  const p = progress[selected];
  const stage = Math.floor((p.level - 1) / 3);
  const needed = p.level < MAX_LEVEL ? p.level * 100 : 0;

  document.getElementById("avatarDisplay").innerHTML = `
    <div class="text-center">
      <h2 class="text-xl font-bold mb-2">${avatars.find(a => a.id === selected).name}</h2>
      <div class="mb-4">Level ${p.level}</div>
      <div class="w-48 h-48 mx-auto bg-gray-700 rounded-xl flex items-center justify-center text-5xl">${['✦','✸','✹'][stage]}</div>

      <div class="mt-4 w-full">
        <div class="bg-gray-700 h-3 rounded-full">
          <div class="bg-yellow-400 h-3 rounded-full" style="width:${p.level >= MAX_LEVEL ? 100 : (p.xp/needed)*100}%"></div>
        </div>
        <div class="text-xs text-gray-400 mt-1">${p.xp} XP</div>
      </div>
    </div>
  `;
}

function renderTasks() {
  const box = document.getElementById("taskList");
  box.innerHTML = tasks.map(t => `
    <div class="flex items-center p-3 bg-gray-900 rounded border border-gray-700">
      <input type="checkbox" ${t.done ? 'checked' : ''} onclick="toggleTask(${t.id})" />
      <div class="ml-3 flex-1 ${t.done ? 'line-through text-gray-500' : ''}">
        <div>${t.title}</div>
        <div class="text-xs text-gray-400">${t.xp} XP</div>
      </div>
    </div>
  `).join('');
}

// ---------------- Logic ----------------
function selectAvatar(id) {
  selected = id;
  localStorage.setItem("selected", id);
  renderAvatars();
  renderSelectedAvatar();
}

function grantXP(amount) {
  const p = progress[selected];
  if (p.level >= MAX_LEVEL) return;

  let xpLeft = amount;
  while (xpLeft > 0 && p.level < MAX_LEVEL) {
    const needed = p.level * 100 - p.xp;
    if (xpLeft >= needed) {
      xpLeft -= needed;
      p.level++;
      p.xp = 0;
      alert(`Level Up! ${avatars.find(a => a.id === selected).name} reached level ${p.level}`);
    } else {
      p.xp += xpLeft;
      xpLeft = 0;
    }
  }
  progress[selected] = p;
  save();
  renderSelectedAvatar();
  renderAvatars();
}

function toggleTask(id) {
  tasks = tasks.map(t => {
    if (t.id === id) {
      if (!t.done) grantXP(t.xp);
      return { ...t, done: !t.done };
    }
    return t;
  });
  save();
  renderTasks();
}

function addTask() {
  const title = document.getElementById("newTaskTitle").value;
  const xp = Number(document.getElementById("newTaskXP").value);
  if (!title) return;
  tasks.push({ id: Date.now(), title, xp, done: false });
  document.getElementById("newTaskTitle").value = "";
  renderTasks();
  save();
}

function resetAll() {
  avatars.forEach(a => progress[a.id] = { level: 1, xp: 0 });
  tasks = [];
  save();
  renderAvatars();
  renderSelectedAvatar();
  renderTasks();
}

function save() {
  localStorage.setItem("progress", JSON.stringify(progress));
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ---------------- Init ----------------
renderAvatars();
renderSelectedAvatar();
renderTasks();
