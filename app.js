const STORAGE_KEY = "kunlik_tartib";
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

const addTaskBtn = document.getElementById("addTaskBtn");
const newTaskSection = document.getElementById("newTaskSection");
const taskForm = document.getElementById("taskForm");
const cancelBtn = document.getElementById("cancelBtn");
const tasksList = document.getElementById("tasksList");
const taskTpl = document.getElementById("taskTpl");

const search = document.getElementById("search");
const filter = document.getElementById("filter");
const sort = document.getElementById("sort");
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const fileInput = document.getElementById("fileInput");

// Helpers
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
function uid() { return Date.now().toString(36)+Math.random().toString(36).substr(2,5); }
function formatDate(dt) { return dt ? new Date(dt).toLocaleString() : ""; }

// Render tasks
function render() {
  tasksList.innerHTML = "";
  let q = search.value.toLowerCase();
  let list = tasks.filter(t => t.title.toLowerCase().includes(q));

  const now = new Date();
  if(filter.value==="today") {
    list = list.filter(t => t.datetime && new Date(t.datetime).toDateString()===now.toDateString());
  } else if(filter.value==="tomorrow") {
    let tom = new Date(); tom.setDate(now.getDate()+1);
    list = list.filter(t => t.datetime && new Date(t.datetime).toDateString()===tom.toDateString());
  } else if(filter.value==="overdue") {
    list = list.filter(t => t.datetime && new Date(t.datetime)<now && !t.done);
  } else if(filter.value==="completed") {
    list = list.filter(t => t.done);
  }

  if(sort.value==="time") list.sort((a,b)=>(a.datetime||"").localeCompare(b.datetime||""));
  if(sort.value==="priority") list.sort((a,b)=>a.priority.localeCompare(b.priority));
  if(sort.value==="title") list.sort((a,b)=>a.title.localeCompare(b.title));

  list.forEach(t=>{
    const node = taskTpl.content.cloneNode(true);
    const art = node.querySelector(".task");
    if(t.done) art.classList.add("completed");
    art.dataset.id = t.id;
    node.querySelector(".taskTitle").textContent = t.title;
    node.querySelector(".taskMeta").textContent = `${formatDate(t.datetime)} | Prioritet: ${t.priority}`;
    node.querySelector(".taskNotes").textContent = t.notes;

    node.querySelector(".doneChk").checked = t.done;
    node.querySelector(".doneChk").onchange=()=>{t.done=!t.done; save(); render();};
    node.querySelector(".deleteBtn").onclick=()=>{tasks=tasks.filter(x=>x.id!==t.id); save(); render();};
    node.querySelector(".editBtn").onclick=()=>{
      document.getElementById("title").value=t.title;
      document.getElementById("datetime").value=t.datetime;
      document.getElementById("priority").value=t.priority;
      document.getElementById("notes").value=t.notes;
      newTaskSection.hidden=false;
      taskForm.onsubmit=(e)=>{
        e.preventDefault();
        t.title=document.getElementById("title").value;
        t.datetime=document.getElementById("datetime").value;
        t.priority=document.getElementById("priority").value;
        t.notes=document.getElementById("notes").value;
        save(); render();
        newTaskSection.hidden=true;
        taskForm.reset();
      };
    };

    tasksList.appendChild(node);
  });
}

// Add task
addTaskBtn.onclick=()=>{
  newTaskSection.hidden=false;
  taskForm.reset();
};
cancelBtn.onclick=()=>newTaskSection.hidden=true;

taskForm.onsubmit=(e)=>{
  e.preventDefault();
  tasks.push({
    id: uid(),
    title: document.getElementById("title").value,
    datetime: document.getElementById("datetime").value,
    priority: document.getElementById("priority").value,
    notes: document.getElementById("notes").value,
    done: false
  });
  save(); render();
  newTaskSection.hidden=true;
  taskForm.reset();
};

// Export & Import
exportBtn.onclick=()=>{
  const blob=new Blob([JSON.stringify(tasks,null,2)],{type:"application/json"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="kunlik_tartib.json";
  a.click();
};
importBtn.onclick=()=>fileInput.click();
fileInput.onchange=(e)=>{
  const f=e.target.files[0];
  if(!f) return;
  const reader=new FileReader();
  reader.onload=ev=>{
    tasks=JSON.parse(ev.target.result);
    save(); render();
  };
  reader.readAsText(f);
};

// Live filters
search.oninput=render;
filter.onchange=render;
sort.onchange=render;

render();
