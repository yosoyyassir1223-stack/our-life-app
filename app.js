import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const $ = (id) => document.getElementById(id);
let mode = "login";
let currentSpace = null;

const authView = $("auth-view");
const spaceView = $("space-view");
const setupView = $("space-setup");
const homeContent = $("home-content");
const footer = $("footer");

function message(id, text, error=false) {
  const el=$(id); el.textContent=text; el.style.color=error?"#b34d68":"#ad6d83";
}
function setMode(next) {
  mode=next;
  $("tab-login").classList.toggle("selected",mode==="login");
  $("tab-signup").classList.toggle("selected",mode==="signup");
  $("auth-submit").textContent=mode==="login"?"Entrar":"Crear cuenta";
  $("password").autocomplete=mode==="login"?"current-password":"new-password";
  message("auth-message","");
}
$("tab-login").addEventListener("click",()=>setMode("login"));
$("tab-signup").addEventListener("click",()=>setMode("signup"));

$("auth-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const email=$("email").value.trim();
  const password=$("password").value;
  const btn=$("auth-submit"); btn.disabled=true; btn.textContent="Un momento…";
  try {
    if(mode==="signup") {
      const {data,error}=await supabase.auth.signUp({email,password});
      if(error) throw error;
      if(!data.session) {
        message("auth-message","Cuenta creada. Revisa tu correo y confirma la dirección antes de iniciar sesión.");
      } else {
        message("auth-message","Cuenta creada correctamente.");
        await boot();
      }
    } else {
      const {error}=await supabase.auth.signInWithPassword({email,password});
      if(error) throw error;
      await boot();
    }
  } catch(err) { message("auth-message",err.message||"No se pudo completar la operación.",true); }
  finally { btn.disabled=false; btn.textContent=mode==="login"?"Entrar":"Crear cuenta"; }
});

async function boot() {
  const {data:{user}}=await supabase.auth.getUser();
  if(!user){showAuth();return;}
  authView.hidden=true; spaceView.hidden=false; footer.hidden=false;
  $("user-badge").textContent=(user.email||"♡").slice(0,1).toUpperCase();
  await loadSpace();
}
function showAuth(){authView.hidden=false;spaceView.hidden=true;footer.hidden=true;}
async function loadSpace() {
  setupView.hidden=true;homeContent.hidden=true;currentSpace=null;
  const {data,error}=await supabase.from("space_members")
    .select("space_id, role, spaces(id,name,invite_code)")
    .limit(1);
  if(error){setupView.hidden=false;message("space-message","No se pudo cargar el espacio: "+error.message,true);return;}
  const membership=data?.find(x=>x.spaces)?.spaces;
  if(!membership){setupView.hidden=false;return;}
  currentSpace=membership;
  $("invite-code-display").textContent=membership.invite_code;
  homeContent.hidden=false;
  $("today").textContent=new Date().toLocaleDateString("es-ES",{day:"numeric",month:"short"});
  await loadTasks();
}
$("create-space").addEventListener("click",async()=>{
  const btn=$("create-space");btn.disabled=true;btn.textContent="Creando…";
  const {data,error}=await supabase.rpc("create_space",{p_name:"OUR LIFE"});
  btn.disabled=false;btn.textContent="Crear espacio OUR LIFE";
  if(error){message("space-message",error.message,true);return;}
  await loadSpace();
});
$("join-form").addEventListener("submit",async e=>{
  e.preventDefault();const code=$("invite-code").value.trim();
  const {error}=await supabase.rpc("join_space",{p_invite_code:code});
  if(error){message("space-message",error.message,true);return;}
  message("space-message","¡Te has unido al espacio!");
  await loadSpace();
});
async function loadTasks() {
  const {data,error}=await supabase.from("tasks").select("id,title,completed").eq("space_id",currentSpace.id).order("created_at",{ascending:true});
  if(error){message("task-message",error.message,true);return;}
  const ul=$("task-list");ul.innerHTML="";
  if(!data?.length){const li=document.createElement("li");li.className="empty";li.textContent="Aún no hay tareas. Añadid la primera.";ul.append(li);}
  for(const task of data||[]){
    const li=document.createElement("li");
    const cb=document.createElement("input");cb.type="checkbox";cb.checked=task.completed;
    cb.addEventListener("change",async()=>{const {error}=await supabase.from("tasks").update({completed:cb.checked}).eq("id",task.id);if(error)message("task-message",error.message,true);else loadTasks();});
    const span=document.createElement("span");span.textContent=task.title;if(task.completed)span.className="done";
    const del=document.createElement("button");del.className="delete";del.textContent="×";del.setAttribute("aria-label","Eliminar tarea");
    del.addEventListener("click",async()=>{const {error}=await supabase.from("tasks").delete().eq("id",task.id);if(error)message("task-message",error.message,true);else loadTasks();});
    li.append(cb,span,del);ul.append(li);
  }
}
$("task-form").addEventListener("submit",async e=>{
  e.preventDefault();if(!currentSpace)return;
  const title=$("task-input").value.trim();if(!title)return;
  const {error}=await supabase.from("tasks").insert({space_id:currentSpace.id,title});
  if(error){message("task-message",error.message,true);return;}
  $("task-input").value="";message("task-message","Tarea guardada para los dos.");await loadTasks();
});
$("copy-code").addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText($("invite-code-display").textContent);$("copy-code").textContent="Copiado";}
  catch{$("copy-code").textContent="Selecciona el código";}
});
$("logout").addEventListener("click",async()=>{await supabase.auth.signOut();showAuth();});
// Avoid doing asynchronous Supabase calls inside onAuthStateChange callbacks.
boot();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
