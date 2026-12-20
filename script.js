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
