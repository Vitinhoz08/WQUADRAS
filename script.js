const COURTS = [
 {id:1,name:"Catarinense Futsal",type:"Futsal",district:"Guaraituba",city:"Colombo",price:100,description:"Quadra coberta para jogar com os amigos.",image:"https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=900&q=85"},
 {id:2,name:"Cerejeira Sports",type:"Society",district:"São Gabriel",city:"Colombo",price:120,description:"Campo society para partidas e torneios.",image:"https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=900&q=85"},
 {id:3,name:"Craques da Bola",type:"Futsal e Society",district:"Santa Cândida",city:"Colombo",price:80,description:"Uma opção simples para sua próxima partida.",image:"https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=900&q=85"},
 {id:4,name:"Selk Soccer",type:"Society",district:"Santa Terezinha",city:"Colombo",price:110,description:"Espaço society para partidas durante a semana.",image:"https://lh3.googleusercontent.com/gps-cs-s/ANWiy9RMvZSn8BbHH5UkC5882aS1AoXYRvaJ0IAPJjOMbRFDwRJWrogZ5jucsfRqqfwpHRbVFVZc9Kn85f_dJU-5-sF3VSYscGhrbFwCoL2TKLV4HAF2Vd2YYVlBqgdKfStcJ-tO8Lc=s1360-w1360-h1020-rw"},
 {id:5,name:"Verax Quadras",type:"Futsal e Society",district:"Guaraituba",city:"Colombo",price:90,description:"Quadra de futsal para reunir a turma.",image:"https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=900&q=85"},
 {id:6,name:"Rei da Bola",type:"Society",district:"Embu",city:"Colombo",price:100,description:"Campo society de exemplo para testar reservas.",image:"https://lh3.googleusercontent.com/grass-cs/AABkmLcQPa8OqvyN3tw5tFt2Z6VAY-paNRhkDAosJL3yfLptZX4_DSXU4KIX6vnVEaSRTduyLIJI_kXeXx1NPqmVBE1O1V7vWIjhE0NRhMwBjIUsYRgfnBXir95ctVM26KjRpb-BG-_Zpg=s294-w294-h220-n-k-no"},
 {id:7,name:"Arena Top Soccer",type:"Society",district:"Boa Vista",city:"Curitiba",price:75,description:"Campo society de exemplo para testar reservas.",image:"https://lh3.googleusercontent.com/gps-cs-s/ANWiy9Qk4YXKO2HPNl-0OlBjgMKbhP5iZ_rbML4srVIFbuuMkUa5a6JKM4LjWuATAQaqT87HHsu61nMiKNS2bC6O68LvjjmKzjqS5HL1a3d-D_T_Wh00CRkv5WS2Mi_znKMJwhf4pIJyf7iOcEM=s1360-w1360-h1020-rw"}
];
const $=s=>document.querySelector(s);
const read=(key,fallback=[])=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
let currentUser=read("wq_current_user",null),selectedRating=5,activeCourt=null;

function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
function openModal(html){$("#modalContent").innerHTML=html;$("#modalBackdrop").classList.add("show")}
function closeModal(){$("#modalBackdrop").classList.remove("show")}
$("#closeModal").addEventListener("click",closeModal);
$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});

function localDateString(date=new Date()){
 const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,"0"),d=String(date.getDate()).padStart(2,"0");
 return `${y}-${m}-${d}`;
}
function bookingWindow(){
 const today=new Date();today.setHours(0,0,0,0);
 const last=new Date(today);last.setDate(last.getDate()+7);
 return {min:localDateString(today),max:localDateString(last)};
}
function renderCourts(){
 const term=$("#searchInput").value.toLowerCase(),type=$("#typeFilter").value,max=Number($("#priceFilter").value)||Infinity;
 const list=COURTS.filter(c=>(c.name+" "+c.district).toLowerCase().includes(term)&&(!type||c.type===type)&&c.price<=max);
 $("#courtGrid").innerHTML=list.length?list.map(c=>{
  const reviews=read("wq_reviews").filter(r=>r.courtId===c.id),avg=reviews.length?(reviews.reduce((a,b)=>a+b.stars,0)/reviews.length).toFixed(1):"—";
  return `<article class="court-card"><div class="court-photo ${c.type==="Society"?"society":""}" style="background-image:url('${c.image}')"><span class="type-pill">${c.type}</span></div><div class="court-info"><h3>${c.name}</h3><div class="location">${c.district}, ${c.city}</div><div class="rating-line">★ ${avg} <span>(${reviews.length} avaliações)</span></div><p class="location">${c.description}</p><div class="card-bottom"><div class="price">R$ ${c.price}<small> / hora</small></div><button class="btn btn-primary" onclick="showCourt(${c.id})">Ver quadra</button></div></div></article>`;
 }).join(""):`<p class="empty">Nenhuma quadra encontrada. Tente mudar os filtros.</p>`;
}
$("#searchInput").addEventListener("input",renderCourts);$("#typeFilter").addEventListener("change",renderCourts);$("#priceFilter").addEventListener("change",renderCourts);

function dateOptions(){
 const today=new Date();today.setHours(0,0,0,0);const dates=[];
 for(let i=0;i<=7;i++){const d=new Date(today);d.setDate(today.getDate()+i);dates.push(localDateString(d));}
 return dates;
}
function availableTimes(courtId,date){
 const occupied=read("wq_bookings").filter(b=>b.courtId===courtId&&b.date===date).map(b=>b.time);
 return ["08:00","09:00","10:00","14:00","15:00","16:00","18:00","19:00","20:00","21:00"].filter(t=>!occupied.includes(t));
}
function drawTimeSlots(id,date){
 const box=$("#timeSlots"),hidden=$("#selectedTime");if(!box)return;
 const times=availableTimes(id,date);hidden.value="";
 box.innerHTML=times.length?times.map(t=>`<button type="button" class="time-slot" data-time="${t}">${t}</button>`).join(""):'<p class="empty">Não há horários disponíveis para este dia.</p>';
 box.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{box.querySelectorAll("button").forEach(x=>x.classList.remove("selected"));btn.classList.add("selected");hidden.value=btn.dataset.time;}));
}
function showCourt(id){
 activeCourt=COURTS.find(c=>c.id===id);
 const reviews=read("wq_reviews").filter(r=>r.courtId===id),dates=dateOptions();
 const reviewHtml=reviews.length?reviews.map(r=>`<div class="review"><strong>${escapeHtml(r.name)} · ${"★".repeat(r.stars)}</strong><p>${escapeHtml(r.comment)}</p></div>`).join(""):`<p class="empty">Ainda não há avaliações para esta quadra.</p>`;
 openModal(`<span class="eyebrow">${activeCourt.type.toUpperCase()}</span><h2 id="modalTitle">${activeCourt.name}</h2><p class="sub">${activeCourt.description}<br>${activeCourt.district}, ${activeCourt.city}</p><h3>Escolha o dia</h3><p class="sub">Agendamentos disponíveis até ${formatDate(dates[dates.length-1])}.</p><form id="bookingForm"><div class="day-list" id="dayList">${dates.map((d,i)=>{const dt=new Date(d+"T12:00:00");return `<button type="button" class="day-option ${i===0?"selected":""}" data-date="${d}"><small>${["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"][dt.getDay()]}</small><strong>${dt.getDate()}</strong></button>`}).join("")}</div><input type="hidden" name="date" id="selectedDate" value="${dates[0]}"><h3>Horários disponíveis</h3><div class="time-slots" id="timeSlots"></div><input type="hidden" name="time" id="selectedTime" required><div class="field"><label>Seu nome</label><input name="name" value="${currentUser?escapeAttr(currentUser.name):""}" required></div><div class="field"><label>Seu e-mail</label><input name="email" type="email" value="${currentUser?escapeAttr(currentUser.email):""}" required></div><div class="field"><label>Seu telefone com DDD</label><input name="phone" type="tel" placeholder="Ex.: 41999998888" value="${currentUser?escapeAttr(currentUser.phone||""):""}" required></div><button class="btn btn-primary" type="submit" style="width:100%">Confirmar reserva · R$ ${activeCourt.price}</button></form><hr style="border:0;border-top:1px solid var(--line);margin:20px 0"><h3>Avaliações</h3><div>${reviewHtml}</div><button class="btn btn-outline" style="width:100%;margin-top:10px" onclick="reviewForm(${id})">Avaliar esta quadra</button>`);
 drawTimeSlots(id,dates[0]);
 $("#dayList").querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{$("#dayList").querySelectorAll("button").forEach(x=>x.classList.remove("selected"));btn.classList.add("selected");$("#selectedDate").value=btn.dataset.date;drawTimeSlots(id,btn.dataset.date);}));
 $("#bookingForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);if(!f.get("time")){toast("Selecione um horário disponível.");return}bookCourt(id,f)});
}

function bookCourt(id,form){
 const date=form.get("date"),time=form.get("time"),name=form.get("name").trim(),email=form.get("email").trim(),phone=form.get("phone").trim();
 const range=bookingWindow(),chosen=new Date(date+"T12:00:00"),min=new Date(range.min+"T00:00:00"),max=new Date(range.max+"T23:59:59");
 if(!date||chosen<min||chosen>max){toast("Escolha uma data dentro dos próximos sete dias.");return}
 if(!/^[0-9+\s()-]{10,18}$/.test(phone)){toast("Informe um telefone válido com DDD.");return}
 const bookings=read("wq_bookings");
 if(bookings.some(b=>b.courtId===id&&b.date===date&&b.time===time)){toast("Esse horário já está reservado.");return}
 const court=COURTS.find(c=>c.id===id);
 const booking={id:Date.now(),courtId:id,courtName:court.name,date,time,name,email,phone,price:court.price};
 bookings.push(booking);save("wq_bookings",bookings);
 currentUser={name,email,phone};save("wq_current_user",currentUser);
 const users=read("wq_users");const existing=users.find(u=>u.email.toLowerCase()===email.toLowerCase());
 if(existing){existing.name=name;existing.phone=phone}else users.push({name,email,phone,password:""});
 save("wq_users",users);
 closeModal();renderAccount();updateAccountButton();
 toast("Reserva registrada!");
 sendConfirmationEmail(booking);
}
function reviewForm(id){
 selectedRating=5;
 openModal(`<span class="eyebrow">AVALIAÇÃO</span><h2 id="modalTitle">Avaliar ${COURTS.find(c=>c.id===id).name}</h2><p class="sub">Conte como foi sua experiência nessa quadra.</p><form id="reviewForm"><div class="field"><label>Seu nome</label><input name="name" value="${currentUser?escapeAttr(currentUser.name):""}" required></div><div class="field"><label>Nota</label><div class="stars" id="starPicker">${[1,2,3,4,5].map(n=>`<span data-star="${n}">★</span>`).join("")}</div></div><div class="field"><label>Comentário</label><textarea name="comment" maxlength="300" placeholder="Escreva um comentário..." required></textarea></div><button class="btn btn-primary" style="width:100%">Enviar avaliação</button></form>`);
 $("#starPicker").querySelectorAll("span").forEach(s=>s.addEventListener("click",()=>{selectedRating=Number(s.dataset.star);paintStars()}));paintStars();
 $("#reviewForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target),reviews=read("wq_reviews");reviews.push({id:Date.now(),courtId:id,name:f.get("name").trim(),stars:selectedRating,comment:f.get("comment").trim()});save("wq_reviews",reviews);closeModal();renderCourts();toast("Avaliação enviada.");});
}
function paintStars(){$("#starPicker").querySelectorAll("span").forEach(s=>s.style.opacity=Number(s.dataset.star)<=selectedRating?"1":".3")}
function updateAccountButton(){$("#accountBtn").textContent=currentUser?"Minha conta":"Entrar";$("#accountBtn").onclick=()=>currentUser?showProfile():authForm("login")}
function authForm(mode="login"){
 const signup=mode==="signup";
 openModal(`<span class="eyebrow">W QUADRAS</span><h2 id="modalTitle">${signup?"Criar conta":"Entrar na conta"}</h2><p class="sub">${signup?"Cadastre-se para acompanhar suas reservas.":"Entre para consultar suas reservas."}</p><form id="authForm">${signup?`<div class="field"><label>Nome</label><input name="name" required></div>`:""}<div class="field"><label>E-mail</label><input name="email" type="email" required></div><div class="field"><label>Senha</label><input name="password" type="password" minlength="4" required></div><button class="btn btn-primary" style="width:100%">${signup?"Criar conta":"Entrar"}</button></form><div class="switch-text">${signup?"Já tem uma conta?":"Ainda não tem conta?"} <button class="link-btn" id="switchAuth">${signup?"Entrar":"Criar conta"}</button></div>`);
 $("#switchAuth").onclick=()=>authForm(signup?"login":"signup");
 $("#authForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target),users=read("wq_users"),email=f.get("email").trim().toLowerCase();if(signup){if(users.some(u=>u.email===email)){toast("Esse e-mail já está cadastrado.");return}users.push({name:f.get("name").trim(),email,password:f.get("password")});save("wq_users",users);currentUser={name:f.get("name").trim(),email};}else{const u=users.find(u=>u.email===email&&u.password===f.get("password"));if(!u){toast("E-mail ou senha incorretos.");return}currentUser={name:u.name,email:u.email,phone:u.phone||""};}save("wq_current_user",currentUser);closeModal();updateAccountButton();renderAccount();toast("Acesso realizado.");});
}
function showProfile(){openModal(`<span class="eyebrow">MINHA CONTA</span><h2 id="modalTitle">Olá, ${escapeHtml(currentUser.name)}!</h2><p class="sub">${escapeHtml(currentUser.email)}</p><button class="btn btn-primary" style="width:100%" id="goBookings">Ver minhas reservas</button><button class="btn btn-outline" style="width:100%;margin-top:8px" id="logout">Sair da conta</button>`);$("#goBookings").onclick=()=>{closeModal();$("#myBookings").scrollIntoView({behavior:"smooth"})};$("#logout").onclick=()=>{currentUser=null;save("wq_current_user",null);closeModal();updateAccountButton();renderAccount();toast("Você saiu da conta.");}}
function renderAccount(){
 const el=$("#bookingList");if(!currentUser){el.innerHTML='<p class="empty">Entre na sua conta para visualizar suas reservas.</p>';return}
 const list=read("wq_bookings").filter(b=>b.email.toLowerCase()===currentUser.email.toLowerCase()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 if(!list.length){el.innerHTML='<p class="empty">Você ainda não possui reservas.</p>';return}
 el.innerHTML=list.map(b=>`<div class="booking-item"><div><strong>${escapeHtml(b.courtName)}</strong><p>${formatDate(b.date)} às ${b.time} · R$ ${b.price}</p></div><button class="cancel-btn" onclick="confirmCancel(${b.id})">Cancelar reserva</button></div>`).join("");
}
function confirmCancel(id){
 const b=read("wq_bookings").find(x=>x.id===id);if(!b)return;
 openModal(`<span class="eyebrow">CANCELAR RESERVA</span><h2 id="modalTitle">Tem certeza que deseja cancelar?</h2><div class="confirm-box"><strong>${escapeHtml(b.courtName)}</strong><br>${formatDate(b.date)} às ${b.time}</div><p class="sub">Se confirmar, a reserva será removida da sua lista e o horário ficará disponível novamente.</p><div class="form-actions"><button class="btn btn-outline" id="noCancel">Não</button><button class="btn btn-primary" id="yesCancel">Sim, cancelar</button></div>`);
 $("#noCancel").onclick=closeModal;$("#yesCancel").onclick=()=>{save("wq_bookings",read("wq_bookings").filter(x=>x.id!==id));closeModal();renderAccount();toast("Reserva removida.");};
}
function formatDate(date){return date.split("-").reverse().join("/")}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function escapeAttr(s){return escapeHtml(s)}

// EmailJS opcional: configure as três credenciais abaixo para ativar o envio por e-mail.
const EMAILJS_PUBLIC_KEY="SUA_PUBLIC_KEY",EMAILJS_SERVICE_ID="SEU_SERVICE_ID",EMAILJS_TEMPLATE_ID="SEU_TEMPLATE_ID";
function sendConfirmationEmail(b){
 if(!window.emailjs||EMAILJS_PUBLIC_KEY==="SUA_PUBLIC_KEY"){toast("Reserva salva. Configure o EmailJS para enviar o e-mail.");return;}
 emailjs.init({publicKey:EMAILJS_PUBLIC_KEY});
 emailjs.send(EMAILJS_SERVICE_ID,EMAILJS_TEMPLATE_ID,{to_email:b.email,to_name:b.name,court_name:b.courtName,booking_date:formatDate(b.date),booking_time:b.time,booking_price:`R$ ${b.price}`})
 .then(()=>toast("Confirmação também enviada por e-mail."))
 .catch(err=>{console.error("Erro no envio de e-mail:",err);toast("Reserva salva, mas não foi possível enviar o e-mail.");});
}

function applyTheme(theme){document.body.classList.toggle("dark",theme==="dark");$("#themeBtn").textContent=theme==="dark"?"Tema claro":"Tema escuro";save("wq_theme",theme)}
$("#themeBtn").addEventListener("click",()=>applyTheme(document.body.classList.contains("dark")?"light":"dark"));
applyTheme(read("wq_theme","light"));
renderCourts();renderAccount();updateAccountButton();
