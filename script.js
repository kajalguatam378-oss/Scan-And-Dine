const starterBooks=[
{id:1,title:"The Alchemist",author:"Paulo Coelho",category:"Fiction",copies:4,issued:1},
{id:2,title:"Wings of Fire",author:"A. P. J. Abdul Kalam",category:"Biography",copies:5,issued:2},
{id:3,title:"Atomic Habits",author:"James Clear",category:"Self Help",copies:3,issued:0},
{id:4,title:"The Great Gatsby",author:"F. Scott Fitzgerald",category:"Classic",copies:2,issued:1},
{id:5,title:"A Brief History of Time",author:"Stephen Hawking",category:"Science",copies:3,issued:0},
{id:6,title:"Ikigai",author:"Héctor García",category:"Self Help",copies:4,issued:2},
{id:7,title:"Pride and Prejudice",author:"Jane Austen",category:"Classic",copies:2,issued:0},
{id:8,title:"The Blue Umbrella",author:"Ruskin Bond",category:"Fiction",copies:3,issued:1}
];
const palettes=["#b77b5b","#55745f","#6b7895","#bd985b","#758b83","#967a9a","#a56f62","#657d92"];
const $=id=>document.getElementById(id);
let books;
try{books=JSON.parse(localStorage.getItem("pageturn-books"))||starterBooks}catch{books=starterBooks}
let nextId=Math.max(0,...books.map(b=>b.id))+1;
function save(){localStorage.setItem("pageturn-books",JSON.stringify(books));render()}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2400)}
function available(book){return book.copies-book.issued}
function renderStats(){
$("total-books").textContent=books.reduce((n,b)=>n+b.copies,0);
$("available-books").textContent=books.reduce((n,b)=>n+available(b),0);
$("issued-books").textContent=books.reduce((n,b)=>n+b.issued,0);
$("category-count").textContent=new Set(books.map(b=>b.category.toLowerCase())).size;
}
function renderCategories(){
const select=$("category-filter"),current=select.value;
const categories=[...new Set(books.map(b=>b.category))].sort();
select.innerHTML='<option value="All">All categories</option>'+categories.map(c=>'<option value="'+escapeHTML(c)+'">'+escapeHTML(c)+'</option>').join("");
select.value=categories.includes(current)?current:"All";
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}
function renderBooks(){
const query=$("search-input").value.trim().toLowerCase(),category=$("category-filter").value,status=$("availability-filter").value;
const filtered=books.filter(b=>(b.title+" "+b.author+" "+b.category).toLowerCase().includes(query)&&(category==="All"||b.category===category)&&(status==="All"||(status==="Available"?available(b)>0:available(b)===0)));
$("results-count").textContent=filtered.length+" "+(filtered.length===1?"book":"books");
$("book-grid").innerHTML=filtered.map((b,index)=>{const left=available(b),color=palettes[(b.id-1)%palettes.length];return `<article class="book-card"><div class="cover" style="--cover:${color}"><span class="cover-letter">${escapeHTML(b.title.charAt(0).toUpperCase())}</span></div><div class="book-info"><span class="category-tag">${escapeHTML(b.category)}</span><h3>${escapeHTML(b.title)}</h3><p class="author">by ${escapeHTML(b.author)}</p><div class="card-bottom"><span class="availability ${left>0?"available":"issued"}">${left>0?left+" available":"All copies issued"}</span><button class="small-btn" data-details="${b.id}">View details</button></div></div></article>`}).join("");
$("empty-state").classList.toggle("hidden",filtered.length!==0);
}
function render(){renderStats();renderCategories();renderBooks()}
function showDetails(id){
const b=books.find(x=>x.id===id);if(!b)return;
const left=available(b),color=palettes[(b.id-1)%palettes.length];
$("dialog-content").innerHTML=`<div class="dialog-cover" style="background:${color}">${escapeHTML(b.title.charAt(0).toUpperCase())}</div><span class="category-tag">${escapeHTML(b.category)}</span><h2>${escapeHTML(b.title)}</h2><p class="dialog-meta">Written by ${escapeHTML(b.author)}</p><p class="dialog-meta">Total copies: ${b.copies} &nbsp;·&nbsp; Issued: ${b.issued} &nbsp;·&nbsp; Available: ${left}</p><div class="dialog-actions"><button class="primary-btn" data-issue="${b.id}" ${left===0?"disabled":""}>Issue book</button><button class="small-btn" data-return="${b.id}" ${b.issued===0?"disabled":""}>Return book</button></div>`;
$("book-dialog").showModal();
}
$("book-grid").addEventListener("click",e=>{const btn=e.target.closest("[data-details]");if(btn)showDetails(Number(btn.dataset.details))});
$("dialog-content").addEventListener("click",e=>{
const issue=e.target.closest("[data-issue]"),ret=e.target.closest("[data-return]");
if(issue){const b=books.find(x=>x.id===Number(issue.dataset.issue));if(b&&available(b)>0){b.issued++;save();$("book-dialog").close();toast("Book issued successfully (demo).")}}
if(ret){const b=books.find(x=>x.id===Number(ret.dataset.return));if(b&&b.issued>0){b.issued--;save();$("book-dialog").close();toast("Book return recorded (demo).")}}
});
["search-input","category-filter","availability-filter"].forEach(id=>$(id).addEventListener(id==="search-input"?"input":"change",renderBooks));
$("book-form").addEventListener("submit",e=>{
e.preventDefault();const title=$("book-title").value.trim(),author=$("book-author").value.trim(),category=$("book-category").value.trim(),copies=Number($("book-copies").value);
if(!title||!author||!category||!Number.isInteger(copies)||copies<1){toast("Please enter valid book details.");return}
books.push({id:nextId++,title,author,category,copies,issued:0});save();e.target.reset();$("book-copies").value=1;toast("New book added to your catalog.");
});
$("year").textContent=new Date().getFullYear();
render();


let stories=[];
let magazines=[];
try{stories=JSON.parse(localStorage.getItem("pageturn-stories"))||[]}catch{stories=[]}
try{magazines=JSON.parse(localStorage.getItem("pageturn-magazines"))||[]}catch{magazines=[]}
function renderExtraCollections(){
  $("story-count").textContent=stories.length+" "+(stories.length===1?"story":"stories");
  $("magazine-count").textContent=magazines.length+" "+(magazines.length===1?"magazine":"magazines");
  $("story-grid").innerHTML=stories.map(s=>'<article class="content-card"><span class="content-type">'+escapeHTML(s.category)+' · STORY</span><h3>'+escapeHTML(s.title)+'</h3><p class="byline">By '+escapeHTML(s.author)+'</p><p class="description">'+escapeHTML(s.description||"A story in the PageTurn collection.")+'</p></article>').join("");
  $("magazine-grid").innerHTML=magazines.map((m,i)=>'<article class="content-card magazine-card"><div class="magazine-cover" style="background:'+palettes[i%palettes.length]+'">'+(m.image?'<img src="'+escapeHTML(m.image)+'" alt="'+escapeHTML(m.title)+' magazine cover" loading="lazy" onerror="this.remove()">':'')+'<div class="cover-fallback"><span class="cartoon-icons">📚 🐯 ⭐</span><strong>'+escapeHTML(m.title)+'</strong><small>'+escapeHTML(m.edition)+'</small></div></div><div class="magazine-details"><h3>'+escapeHTML(m.title)+'</h3><p class="byline">Publisher: '+escapeHTML(m.publisher)+'</p><span class="edition">'+escapeHTML(m.edition)+'</span><p class="date">'+(m.date?"Published: "+escapeHTML(m.date):"Publication date not specified")+'</p></div></article>').join("");
  $("story-empty").classList.toggle("hidden",stories.length>0);
  $("magazine-empty").classList.toggle("hidden",magazines.length>0);
}
$("story-form").addEventListener("submit",e=>{
  e.preventDefault();
  const story={title:$("story-title").value.trim(),author:$("story-author").value.trim(),category:$("story-category").value.trim(),description:$("story-description").value.trim()};
  if(!story.title||!story.author||!story.category){toast("Please complete the story details.");return}
  stories.unshift(story);localStorage.setItem("pageturn-stories",JSON.stringify(stories));e.target.reset();renderExtraCollections();toast("Story added successfully.");
});
$("magazine-form").addEventListener("submit",e=>{
  e.preventDefault();
  const magazine={title:$("magazine-title").value.trim(),publisher:$("magazine-publisher").value.trim(),edition:$("magazine-edition").value.trim(),date:$("magazine-date").value,image:$("magazine-image").value.trim()};
  if(!magazine.title||!magazine.publisher||!magazine.edition){toast("Please complete the magazine details.");return}
  magazines.unshift(magazine);localStorage.setItem("pageturn-magazines",JSON.stringify(magazines));e.target.reset();renderExtraCollections();toast("Magazine added successfully.");
});
renderExtraCollections();


// Flask + MySQL account integration. Open the site through Flask at http://127.0.0.1:5000.
const API_BASE = window.PAGETURN_API_URL || ((location.hostname==="localhost"||location.hostname==="127.0.0.1") ? location.origin : "http://127.0.0.1:5000");
let apiUser=null;
async function apiRequest(path,options={}){
  const response=await fetch(API_BASE+path,{...options,credentials:"include",headers:{"Content-Type":"application/json",...(options.headers||{})}});
  const result=await response.json().catch(()=>({message:"Server returned an unreadable response."}));
  if(!response.ok||result.success===false)throw new Error(result.message||"Request failed.");
  return result.data;
}
function showSignedIn(user){
  apiUser=user;
  $("auth-area").classList.add("hidden");
  $("signed-in-area").classList.remove("hidden");
  $("signed-in-name").textContent=user.name;
  $("signed-in-role").textContent=user.role==="admin"?"Administrator account":"Student account";
  $("student-panel").classList.toggle("hidden",user.role!=="student");
  $("admin-panel").classList.toggle("hidden",user.role!=="admin");
  $("admin-management").classList.toggle("hidden",user.role!=="admin");
  $("manage").classList.toggle("hidden",user.role!=="admin");
}
function showSignedOut(){
  apiUser=null;
  $("auth-area").classList.remove("hidden");
  $("signed-in-area").classList.add("hidden");
  $("student-panel").classList.add("hidden");
  $("admin-panel").classList.add("hidden");
  $("admin-management").classList.add("hidden");
  $("manage").classList.add("hidden");
}
async function loadServerBooks(){
  const rows=await apiRequest("/api/books");
  books=rows.map(b=>({id:b.id,title:b.title,author:b.author||"Unknown author",category:b.category||"Uncategorised",copies:Number(b.total_copies),issued:Number(b.total_copies)-Number(b.available_copies),isbn:b.isbn,image_url:b.image_url,description:b.description,server:true}));
  nextId=Math.max(0,...books.map(b=>b.id))+1;
  render();
}
async function loadStudentDashboard(){
  const rows=await apiRequest("/api/my/loans");
  $("student-loans").innerHTML=rows.length?'<table class="data-table"><thead><tr><th>Book</th><th>Issue date</th><th>Due date</th><th>Status</th><th>Fine</th><th>Payment</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+escapeHTML(x.title)+'</td><td>'+escapeHTML(x.issue_date)+'</td><td>'+escapeHTML(x.due_date)+'</td><td>'+escapeHTML(x.status)+'</td><td>₹'+escapeHTML(x.fine)+'</td><td>'+escapeHTML(x.payment_status)+'</td></tr>').join("")+'</tbody></table>':'No borrowing history yet.';
}
async function loadAdminDashboard(){
  const report=await apiRequest("/api/admin/reports");
  const metrics=[
    ["Book copies",report.books.total_copies],
    ["Students",report.students.total_students],
    ["Issued",report.issued.issued_books],
    ["Overdue",report.overdue.overdue_books],
    ["Pending fines","₹"+report.pending_fines.pending_fines],
    ["Collected fines","₹"+report.collected_fines.collected_fines]
  ];
  $("admin-metrics").innerHTML=metrics.map(m=>'<div class="admin-metric"><span>'+escapeHTML(m[0])+'</span><strong>'+escapeHTML(m[1])+'</strong></div>').join("");
  const overdue=await apiRequest("/api/admin/overdue");
  $("overdue-list").innerHTML='<h4>Overdue books</h4>'+(overdue.length?'<table class="data-table"><thead><tr><th>Loan ID</th><th>Book</th><th>Student</th><th>Due date</th><th>Late days</th><th>Action</th></tr></thead><tbody>'+overdue.map(x=>'<tr><td>'+x.id+'</td><td>'+escapeHTML(x.title)+'</td><td>'+escapeHTML(x.student)+'</td><td>'+escapeHTML(x.due_date)+'</td><td>'+x.overdue_days+'</td><td><button class="small-btn" data-server-return="'+x.id+'">Return</button></td></tr>').join("")+'</tbody></table>':'No overdue books.');
}
async function refreshRoleDashboard(){
  if(!apiUser)return;
  try{
    if(apiUser.role==="student")await loadStudentDashboard();
    if(apiUser.role==="admin")await loadAdminDashboard();
  }catch(error){toast(error.message)}
}
$("login-form").addEventListener("submit",async e=>{
  e.preventDefault();
  try{
    const user=await apiRequest("/api/login",{method:"POST",body:JSON.stringify({email:$("login-email").value,password:$("login-password").value})});
    showSignedIn(user);await loadServerBooks();await refreshRoleDashboard();toast("Welcome, "+user.name+".");
    $("login-form").reset();
  }catch(error){toast(error.message)}
});
$("register-form").addEventListener("submit",async e=>{
  e.preventDefault();
  try{
    await apiRequest("/api/register",{method:"POST",body:JSON.stringify({name:$("register-name").value,email:$("register-email").value,password:$("register-password").value,student_code:$("register-code").value,phone:$("register-phone").value,course:$("register-course").value})});
    e.target.reset();toast("Registration successful. Please log in.");
  }catch(error){toast(error.message)}
});
$("logout-button").addEventListener("click",async()=>{
  try{await apiRequest("/api/logout",{method:"POST"});showSignedOut();toast("Logged out successfully.");}
  catch(error){toast(error.message)}
});
$("issue-form").addEventListener("submit",async e=>{
  e.preventDefault();
  if(!apiUser||apiUser.role!=="admin"){toast("Please log in as admin.");return}
  try{
    const result=await apiRequest("/api/loans/issue",{method:"POST",body:JSON.stringify({book_id:Number($("issue-book-id").value),student_id:Number($("issue-student-id").value)})});
    await loadServerBooks();await loadAdminDashboard();e.target.reset();toast("Book issued. Due date: "+result.due_date);
  }catch(error){toast(error.message)}
});
$("overdue-list").addEventListener("click",async e=>{
  const button=e.target.closest("[data-server-return]");if(!button)return;
  try{
    const result=await apiRequest("/api/loans/"+button.dataset.serverReturn+"/return",{method:"POST"});
    await loadServerBooks();await loadAdminDashboard();toast("Book returned. Fine: ₹"+result.fine);
  }catch(error){toast(error.message)}
});
$("book-form").addEventListener("submit",async e=>{
  if(!apiUser||apiUser.role!=="admin")return;
  e.preventDefault();e.stopImmediatePropagation();
  try{
    await apiRequest("/api/books",{method:"POST",body:JSON.stringify({title:$("book-title").value.trim(),author:$("book-author").value.trim(),category:$("book-category").value.trim(),total_copies:Number($("book-copies").value),isbn:$("book-isbn").value.trim(),image_url:$("book-image").value.trim()})});
    e.target.reset();$("book-copies").value=1;await loadServerBooks();await loadAdminDashboard();toast("Book saved to MySQL.");
  }catch(error){toast(error.message)}
},true);
$("dialog-content").addEventListener("click",async e=>{
  const button=e.target.closest("[data-issue],[data-return]");
  if(!button||!apiUser)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(apiUser.role==="student"&&button.hasAttribute("data-issue")){
    try{await apiRequest("/api/reservations",{method:"POST",body:JSON.stringify({book_id:Number(button.dataset.issue)})});$("book-dialog").close();toast("Book reservation submitted.");}
    catch(error){toast(error.message)}
  }else if(apiUser.role==="admin"){
    toast("Use the Issue Book form in Admin Dashboard.");
  }else{
    toast("Please use an administrator account for book returns.");
  }
},true);
async function checkApiStatus(){
  try{
    await apiRequest("/api/health");
    $("api-status").textContent="API: connected";
    $("api-status").classList.remove("api-error");
    try{
      const user=await apiRequest("/api/me");
      showSignedIn(user);await loadServerBooks();await refreshRoleDashboard();
    }catch{showSignedOut()}
  }catch{
    $("api-status").textContent="API: not connected";
    $("api-status").classList.add("api-error");
  }
}
checkApiStatus();


// Extended forms and management tables for the 44-feature library scope.
function tableHTML(headers,rows){
  if(!rows.length)return '<p class="muted">No records found.</p>';
  return '<table class="data-table"><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table>';
}
async function loadNotifications(){
  const rows=await apiRequest("/api/notifications");
  $("notification-list").innerHTML=rows.length?tableHTML(["Message","Date","Status"],rows.map(n=>'<tr><td>'+escapeHTML(n.message)+'</td><td>'+escapeHTML(n.created_at)+'</td><td>'+(n.is_read?'Read':'<button class="table-action" data-notification-read="'+n.id+'">Mark read</button>')+'</td></tr>')):'<p class="muted">No notifications yet.</p>';
}
async function loadAdminExtras(){
  const [students,loans,fines,reservations,feedback,messages]=await Promise.all([
    apiRequest("/api/admin/students"),apiRequest("/api/admin/loans"),apiRequest("/api/admin/fines"),
    apiRequest("/api/admin/reservations"),apiRequest("/api/admin/feedback"),apiRequest("/api/admin/contact-messages")
  ]);
  $("admin-students-table").innerHTML=tableHTML(["Student","ID","Course","Status"],students.map(s=>'<tr><td>'+escapeHTML(s.name)+'<br>'+escapeHTML(s.email)+'</td><td>'+escapeHTML(s.student_code)+'</td><td>'+escapeHTML(s.course||"-")+'</td><td>'+(s.is_active?'Active':'Disabled')+' <button class="table-action" data-student-user="'+s.user_id+'" data-active="'+(!s.is_active)+'">'+(s.is_active?'Disable':'Enable')+'</button></td></tr>'));
  $("admin-loans-table").innerHTML=tableHTML(["Book","Student","Dates","Status"],loans.map(l=>'<tr><td>'+escapeHTML(l.title)+'</td><td>'+escapeHTML(l.student)+' ('+escapeHTML(l.student_code)+')</td><td>'+escapeHTML(l.issue_date)+' → '+escapeHTML(l.due_date)+(l.returned_date?'<br>Returned: '+escapeHTML(l.returned_date):'')+'</td><td>'+escapeHTML(l.status)+'</td></tr>'));
  $("admin-fines-table").innerHTML=tableHTML(["Book / Student","Amount","Status","Action"],fines.map(f=>'<tr><td>'+escapeHTML(f.title)+'<br>'+escapeHTML(f.student)+'</td><td>₹'+escapeHTML(f.amount)+'</td><td>'+escapeHTML(f.payment_status)+'</td><td>'+(f.payment_status==='pending'?'<button class="table-action" data-fine-pay="'+f.id+'">Mark paid</button>':'Paid')+'</td></tr>'));
  $("admin-reservations-table").innerHTML=tableHTML(["Book / Student","Date","Status","Action"],reservations.map(r=>'<tr><td>'+escapeHTML(r.title)+'<br>'+escapeHTML(r.student)+' ('+escapeHTML(r.student_code)+')</td><td>'+escapeHTML(r.reserved_at)+'</td><td>'+escapeHTML(r.status)+'</td><td>'+(r.status==='active'?'<button class="table-action" data-reservation="'+r.id+'" data-res-status="fulfilled">Fulfil</button> <button class="table-action" data-reservation="'+r.id+'" data-res-status="cancelled">Cancel</button>':'—')+'</td></tr>'));
  $("admin-feedback-table").innerHTML=tableHTML(["Student","Rating","Feedback"],feedback.map(f=>'<tr><td>'+escapeHTML(f.student||"Visitor")+'</td><td>'+escapeHTML(f.rating||"-")+'/5</td><td>'+escapeHTML(f.message)+'</td></tr>'));
  $("admin-messages-table").innerHTML=tableHTML(["Sender","Subject","Message"],messages.map(m=>'<tr><td>'+escapeHTML(m.name)+'<br>'+escapeHTML(m.email)+'</td><td>'+escapeHTML(m.subject||"-")+'</td><td>'+escapeHTML(m.message)+'</td></tr>'));
  const inventory=await apiRequest("/api/books");
  $("admin-books-table").innerHTML=tableHTML(["Book","Author / Category","Copies","Actions"],inventory.map(b=>'<tr><td>'+escapeHTML(b.title)+'<br>ISBN: '+escapeHTML(b.isbn||"-")+'</td><td>'+escapeHTML(b.author||"-")+'<br>'+escapeHTML(b.category||"-")+'</td><td>'+b.total_copies+' total / '+b.available_copies+' available</td><td><button class="table-action" data-book-edit="'+b.id+'">Edit</button> <button class="table-action" data-book-delete="'+b.id+'">Delete</button></td></tr>'));

  const [authors,categories]=await Promise.all([apiRequest("/api/admin/authors"),apiRequest("/api/admin/categories")]);
  $("author-list").innerHTML=authors.map(a=>'<div class="table-row-lite">'+escapeHTML(a.name)+' <button type="button" class="table-action" data-author-delete="'+a.id+'">Remove</button></div>').join("");
  $("category-list").innerHTML=categories.map(c=>'<div class="table-row-lite">'+escapeHTML(c.name)+' <button type="button" class="table-action" data-category-delete="'+c.id+'">Remove</button></div>').join("");

}
async function refreshRoleDashboard(){
  if(!apiUser)return;
  try{
    if(apiUser.role==="student"){
      await loadStudentDashboard();await loadNotifications();
      const p=await apiRequest("/api/my/profile");
      $("profile-name").value=p.name||"";$("profile-phone").value=p.phone||"";$("profile-course").value=p.course||"";
    }
    if(apiUser.role==="admin"){
      await loadAdminDashboard();await loadAdminExtras();await loadNotifications();
    }
  }catch(error){toast(error.message)}
}
$("profile-form").addEventListener("submit",async e=>{
  e.preventDefault();
  try{await apiRequest("/api/me",{method:"PUT",body:JSON.stringify({name:$("profile-name").value,phone:$("profile-phone").value,course:$("profile-course").value})});toast("Profile updated.");}
  catch(error){toast(error.message)}
});
$("password-form").addEventListener("submit",async e=>{
  e.preventDefault();
  try{await apiRequest("/api/change-password",{method:"POST",body:JSON.stringify({current_password:$("current-password").value,new_password:$("new-password").value})});e.target.reset();toast("Password changed.");}
  catch(error){toast(error.message)}
});
$("forgot-form").addEventListener("submit",async e=>{
  e.preventDefault();
  try{await apiRequest("/api/forgot-password",{method:"POST",body:JSON.stringify({email:$("forgot-email").value})});toast("If the account exists, reset instructions will be sent once email is configured.");}
  catch(error){toast(error.message)}
});
$("feedback-form").addEventListener("submit",async e=>{
  e.preventDefault();
  try{await apiRequest("/api/feedback",{method:"POST",body:JSON.stringify({rating:Number($("feedback-rating").value),message:$("feedback-message").value})});e.target.reset();toast("Feedback submitted.");}
  catch(error){toast(error.message)}
});
$("contact-form").addEventListener("submit",async e=>{
  e.preventDefault();
  try{await apiRequest("/api/contact",{method:"POST",body:JSON.stringify({name:$("contact-name").value,email:$("contact-email").value,subject:$("contact-subject").value,message:$("contact-message").value})});e.target.reset();toast("Message sent to the library.");}
  catch(error){toast(error.message)}
});
$("author-form").addEventListener("submit",async e=>{
  e.preventDefault();
  try{await apiRequest("/api/admin/authors",{method:"POST",body:JSON.stringify({name:$("author-name").value})});e.target.reset();toast("Author added.");}
  catch(error){toast(error.message)}
});
$("category-form").addEventListener("submit",async e=>{
  e.preventDefault();
  try{await apiRequest("/api/admin/categories",{method:"POST",body:JSON.stringify({name:$("category-name").value})});e.target.reset();toast("Category added.");}
  catch(error){toast(error.message)}
});
$("admin-management").addEventListener("click",async e=>{
  const student=e.target.closest("[data-student-user]");
  const fine=e.target.closest("[data-fine-pay]");
  const reservation=e.target.closest("[data-reservation]");
  try{
    if(student){await apiRequest("/api/admin/students/"+student.dataset.studentUser+"/status",{method:"PATCH",body:JSON.stringify({is_active:student.dataset.active==="true"})});await loadAdminExtras();toast("Student status updated.");}
    if(fine){await apiRequest("/api/admin/fines/"+fine.dataset.finePay+"/pay",{method:"POST"});await loadAdminExtras();await loadAdminDashboard();toast("Fine marked as paid.");}
    if(reservation){await apiRequest("/api/admin/reservations/"+reservation.dataset.reservation,{method:"PATCH",body:JSON.stringify({status:reservation.dataset.resStatus})});await loadAdminExtras();toast("Reservation updated.");}
  }catch(error){toast(error.message)}
});
$("notification-list").addEventListener("click",async e=>{
  const button=e.target.closest("[data-notification-read]");if(!button)return;
  try{await apiRequest("/api/notifications/"+button.dataset.notificationRead+"/read",{method:"PATCH"});await loadNotifications();}
  catch(error){toast(error.message)}
});
function downloadCSV(filename,rows){
  if(!rows.length){toast("No report data to download.");return}
  const keys=Object.keys(rows[0]);
  const csv=[keys.join(","),...rows.map(row=>keys.map(k=>'"'+String(row[k]??"").replace(/"/g,'""')+'"').join(","))].join("\n");
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"}));
  const a=document.createElement("a");a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);
}
$("download-students-report").addEventListener("click",async()=>{
  try{downloadCSV("pageturn-students.csv",await apiRequest("/api/admin/reports/students"))}catch(error){toast(error.message)}
});
$("download-fines-report").addEventListener("click",async()=>{
  try{downloadCSV("pageturn-fines.csv",await apiRequest("/api/admin/fines"))}catch(error){toast(error.message)}
});

$("admin-books-table").addEventListener("click",async e=>{
  const edit=e.target.closest("[data-book-edit]");const del=e.target.closest("[data-book-delete]");
  try{
    if(del){
      if(!confirm("Delete this book record?"))return;
      await apiRequest("/api/books/"+del.dataset.bookDelete,{method:"DELETE"});
      await loadServerBooks();await loadAdminExtras();toast("Book deleted.");
    }
    if(edit){
      const book=books.find(b=>String(b.id)===edit.dataset.bookEdit);
      if(!book)return;
      const title=prompt("Book title:",book.title);if(title===null)return;
      const author=prompt("Author:",book.author);if(author===null)return;
      const category=prompt("Category:",book.category);if(category===null)return;
      const copies=prompt("Total copies:",book.copies);if(copies===null)return;
      const isbn=prompt("ISBN:",book.isbn||"");if(isbn===null)return;
      const image_url=prompt("Cover image URL:",book.image_url||"");if(image_url===null)return;
      await apiRequest("/api/books/"+book.id,{method:"PUT",body:JSON.stringify({title,author,category,total_copies:Number(copies),isbn,image_url})});
      await loadServerBooks();await loadAdminExtras();toast("Book details updated.");
    }
  }catch(error){toast(error.message)}
});

$("reset-form").addEventListener("submit",async e=>{
  e.preventDefault();
  try{
    await apiRequest("/api/password-reset/complete",{method:"POST",body:JSON.stringify({token:$("reset-token").value.trim(),new_password:$("reset-new-password").value})});
    e.target.reset();history.replaceState(null,"",location.pathname+"#account");toast("Password reset complete. Please log in.");
  }catch(error){toast(error.message)}
});
const resetToken=new URLSearchParams(location.search).get("reset_token");
if(resetToken){$("reset-token").value=resetToken;$("student-services").scrollIntoView({behavior:"smooth"});}

$("admin-management").addEventListener("click",async e=>{
  const author=e.target.closest("[data-author-delete]");const category=e.target.closest("[data-category-delete]");
  try{
    if(author){await apiRequest("/api/admin/authors/"+author.dataset.authorDelete,{method:"DELETE"});await loadAdminExtras();toast("Author removed.");}
    if(category){await apiRequest("/api/admin/categories/"+category.dataset.categoryDelete,{method:"DELETE"});await loadAdminExtras();toast("Category removed.");}
  }catch(error){toast(error.message)}
});
$("download-overdue-report").addEventListener("click",async()=>{
  try{downloadCSV("pageturn-overdue-books.csv",await apiRequest("/api/admin/overdue"))}catch(error){toast(error.message)}
});
