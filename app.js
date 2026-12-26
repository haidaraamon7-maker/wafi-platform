(() => {
const $ = id => document.getElementById(id);
$("year").textContent = new Date().getFullYear();
const auth = $("auth"), dash = $("dashboard");
let client = null, currentRestaurant = null;
const configured = window.WAFI_CONFIG && window.WAFI_CONFIG.supabaseKey && !window.WAFI_CONFIG.supabaseKey.startsWith("PASTE_");
if (configured && window.supabase) client = window.supabase.createClient(window.WAFI_CONFIG.supabaseUrl, window.WAFI_CONFIG.supabaseKey);
function showAuth(mode){auth.classList.remove("hidden");$("registerForm").classList.toggle("hidden",mode!=="register");$("loginForm").classList.toggle("hidden",mode!=="login");$("authTitle").textContent=mode==="register"?"إنشاء حساب مطعم":"تسجيل الدخول";$("authMessage").textContent=client?"":"أضف مفتاح Supabase العام في config.js أولاً."}
function hideAuth(){auth.classList.add("hidden")}
["registerTop"].forEach(id=>$(id).onclick=()=>showAuth("register"));
["loginTop","loginHero"].forEach(id=>$(id).onclick=()=>showAuth("login"));
$("closeAuth").onclick=hideAuth;
function message(id,text,error=false){$(id).textContent=text;$(id).style.color=error?"#b42318":"#237a57"}
async function refreshDashboard(){
 const {data:{user}}=await client.auth.getUser(); if(!user)return;
 const {data:rest,error}=await client.from("wafi_restaurants").select("id,name,owner_name").eq("owner_id",user.id).single();
 if(error){message("dashMessage","تعذر تحميل بيانات المطعم: "+error.message,true);return}
 currentRestaurant=rest;$("dashRestaurant").textContent=rest.name;dash.classList.remove("hidden");auth.classList.add("hidden");await loadCustomers();
}
async function loadCustomers(){
 const {data,error}=await client.from("wafi_customers").select("id,name,phone,points").eq("restaurant_id",currentRestaurant.id).order("created_at",{ascending:false});
 if(error){message("dashMessage",error.message,true);return}
 $("customerCount").textContent=data.length;$("pointsTotal").textContent=data.reduce((s,c)=>s+Number(c.points||0),0);
 $("customerRows").innerHTML=data.map(c=>`<tr><td>${escapeHtml(c.name)}</td><td>${escapeHtml(c.phone)}</td><td>${c.points}</td></tr>`).join("");
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("registerForm").onsubmit=async e=>{
 e.preventDefault();if(!client)return message("authMessage","أكمل إعداد Supabase أولاً.",true);
 const email=$("regEmail").value.trim(),password=$("regPassword").value;
 const {data,error}=await client.auth.signUp({email,password,options:{data:{owner_name:$("ownerName").value.trim(),restaurant_name:$("restaurantName").value.trim()}}});
 if(error)return message("authMessage",error.message,true);
 if(data.session){message("authMessage","تم إنشاء الحساب. جارٍ فتح لوحة المطعم...");await refreshDashboard();}
 else message("authMessage","تم إنشاء الحساب. تحقق من بريدك الإلكتروني ثم سجّل الدخول. سيتم إنشاء ملف المطعم تلقائياً.");
};
$("loginForm").onsubmit=async e=>{e.preventDefault();if(!client)return message("authMessage","أكمل إعداد Supabase أولاً.",true);const {error}=await client.auth.signInWithPassword({email:$("loginEmail").value.trim(),password:$("loginPassword").value});if(error)return message("authMessage",error.message,true);await refreshDashboard()};
$("customerForm").onsubmit=async e=>{
 e.preventDefault();if(!client||!currentRestaurant)return;
 const name=$("customerName").value.trim(),phone=$("customerPhone").value.trim(),points=Number($("points").value||0);
 const {error}=await client.from("wafi_customers").insert({restaurant_id:currentRestaurant.id,name,phone,points});
 if(error)return message("dashMessage",error.message,true);
 e.target.reset();$("points").value=0;message("dashMessage","تم حفظ الزبون بنجاح.");await loadCustomers();
};
$("logout").onclick=async()=>{await client.auth.signOut();dash.classList.add("hidden");showAuth("login")};
if(client){client.auth.getSession().then(({data})=>{if(data.session)refreshDashboard()});}
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("/service-worker.js").catch(()=>{}));
})();