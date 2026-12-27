const CATS=["School Education (Class 1–12)","RBSE Study Material","CBSE Study Material","College Education (BA, BSc, BCom)","Polytechnic Notes","Previous Year Question Papers","Rajasthan GK","SSC Preparation","Railway Preparation","Police Exam Preparation","Science & Technology","General Knowledge"];
const DEMO=[{title:"DEMO: Sample notes (not real content)",category:CATS[0]},{title:"DEMO: Sample Rajasthan GK entry",category:CATS[6]}];
const db=CONFIG.url&&CONFIG.key?supabase.createClient(CONFIG.url,CONFIG.key):null;
const app=document.getElementById("app"),$=s=>app.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const PAGES={about:"DIPPU EDUHUB is an education platform for school, college and competitive exam students.",contact:"DRAFT: add your real email or phone number here.",privacy:"DRAFT: We store your email and login data with Supabase to run your account. Get this reviewed before launch.",terms:"DRAFT: Use the material for personal study only. Get this reviewed before launch.",disclaimer:"DIPPU EDUHUB is not affiliated with RBSE, CBSE, SSC, Railways, Police or any government body."};
async function materials(){if(!db)return DEMO;const{data,error}=await db.from("materials").select("*").order("created_at",{ascending:false});if(error)throw error;return data}
const list=a=>a.length?a.map(m=>`<div class="card"><h3>${esc(m.title)}</h3><p>${esc(m.category)}</p>${/^https:\/\//.test(m.file_url||"")?`<a class="btn" href="${esc(m.file_url)}" target="_blank" rel="noopener">Download PDF</a>`:"<small>No file yet</small>"}</div>`).join(""):"<p>No material here yet.</p>";
async function session(){if(!db)return{};const{data}=await db.auth.getSession(),user=data.session?.user;if(!user)return{};const p=await db.from("profiles").select("role").eq("id",user.id).single();return{user,admin:p.data?.role==="admin"}}
async function route(){const[,r="",a=""]=location.hash.split("/");scrollTo(0,0);try{
if(r==="page"&&PAGES[a])app.innerHTML=`<h1>${a[0].toUpperCase()+a.slice(1)}</h1><p>${PAGES[a]}</p>`;
else if(r==="account")await account();
else if(r==="cat"&&CATS[a])app.innerHTML=`<h1>${esc(CATS[a])}</h1><div class="grid">${list((await materials()).filter(m=>m.category===CATS[a]))}</div>`;
else if(r==="search"){const all=await materials();app.innerHTML=`<h1>Search</h1><input id="q" placeholder="Type a title or category"><div class="grid" id="res">${list(all)}</div>`;$("#q").oninput=e=>{const q=e.target.value.toLowerCase();$("#res").innerHTML=list(all.filter(m=>(m.title+" "+m.category).toLowerCase().includes(q)))}}
else app.innerHTML=`<h1>Learn Today, Lead Tomorrow.</h1><p>Notes and study material for school, college and competitive exams.</p>${db?"":"<p><b>Demo mode:</b> database not connected.</p>"}<a class="btn" href="#/search">Search material</a><h2>Categories</h2><div class="grid">${CATS.map((c,i)=>`<a class="card" href="#/cat/${i}">${esc(c)}</a>`).join("")}</div>`;
}catch(e){app.innerHTML=`<p>Something went wrong: ${esc(e.message)}</p>`}}
async function account(){if(!db){app.innerHTML="<h1>Account</h1><p>Login works after you connect Supabase (see README).</p>";return}
const{user,admin}=await session();
if(!user){app.innerHTML=`<h1>Login or register</h1><form id="f"><input name="email" type="email" placeholder="Email" required><input name="password" type="password" placeholder="Password (min 8)" minlength="8" required><button value="in">Login</button><button value="up">Create account</button></form><p id="msg"></p>`;
$("#f").onsubmit=async e=>{e.preventDefault();const c=Object.fromEntries(new FormData(e.target));const{data,error}=e.submitter.value==="up"?await db.auth.signUp(c):await db.auth.signInWithPassword(c);if(error)$("#msg").textContent=error.message;else if(!data.session)$("#msg").textContent="Check your email to confirm, then login.";else route()};return}
app.innerHTML=`<h1>${admin?"Admin":"Student"} dashboard</h1><p>${esc(user.email)}</p><button id="out">Logout</button>`+(admin?`<h2>Add material</h2><form id="add"><input name="title" placeholder="Title" required maxlength="150"><select name="category">${CATS.map(c=>`<option>${esc(c)}</option>`).join("")}</select><input name="file" type="file" accept="application/pdf" required><button>Upload</button></form><p id="msg"></p><div id="mine"></div>`:"");
$("#out").onclick=async()=>{await db.auth.signOut();route()};if(!admin)return;
const rows=await materials();$("#mine").innerHTML=rows.map(m=>`<div class="card">${esc(m.title)}<button data-id="${esc(m.id)}">Delete</button></div>`).join("");
$("#mine").onclick=async e=>{const m=rows.find(x=>String(x.id)===e.target.dataset.id);if(!m||!confirm("Delete this?"))return;const{error}=await db.from("materials").delete().eq("id",m.id);if(error)return alert(error.message);await db.storage.from("files").remove([m.path]);route()};
$("#add").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),file=f.get("file"),say=t=>$("#msg").textContent=t;
if(file.type!=="application/pdf"||file.size>10485760)return say("Only PDF up to 10 MB.");say("Uploading…");
const path=crypto.randomUUID()+".pdf",up=await db.storage.from("files").upload(path,file);if(up.error)return say(up.error.message);
const{error}=await db.from("materials").insert({title:f.get("title").trim(),category:f.get("category"),path,file_url:db.storage.from("files").getPublicUrl(path).data.publicUrl});
if(error){await db.storage.from("files").remove([path]);return say(error.message)}route()}}
onhashchange=route;route();
