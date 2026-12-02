const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const STORE = "seatflow_lpu_v1";
const today = new Date();
const dateFmt = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
const iso = (offset=0) => { const d=new Date(); d.setDate(d.getDate()+offset); return d.toISOString().slice(0,10); };
const sample = {
 students:[
  ["Aarav Sharma","12214567","B.Tech CSE",4,"CS301"],["Ananya Verma","12214568","B.Tech CSE",4,"CS301"],["Rohan Mehta","12214569","B.Tech CSE",4,"CS302"],["Isha Kapoor","12214570","B.Tech CSE",4,"CS302"],["Kabir Singh","12214571","B.Tech CSE",4,"CS301"],["Meera Nair","12214572","B.Tech CSE",4,"CS303"],["Vivaan Gupta","12214573","B.Tech CSE",4,"CS303"],["Diya Malhotra","12214574","B.Tech CSE",4,"CS302"],["Arjun Patel","12214575","B.Tech ECE",4,"EC201"],["Sara Khan","12214576","B.Tech ECE",4,"EC201"],["Aditya Rao","12214577","B.Tech ECE",4,"EC202"],["Myra Joshi","12214578","B.Tech ECE",4,"EC202"],["Reyansh Das","12214579","B.Tech ECE",4,"EC201"],["Aanya Bose","12214580","B.Tech ECE",4,"EC203"],["Dhruv Jain","12214581","B.Tech CSE",4,"CS301"],["Kiara Shah","12214582","B.Tech CSE",4,"CS302"],["Atharv Mishra","12214583","B.Tech CSE",4,"CS303"],["Anvi Reddy","12214584","B.Tech ECE",4,"EC203"],["Krish Sethi","12214585","B.Tech ECE",4,"EC202"],["Navya Iyer","12214586","B.Tech CSE",4,"CS301"],["Yash Thakur","12214587","B.Tech CSE",4,"CS302"],["Aditi Bansal","12214588","B.Tech ECE",4,"EC201"],["Samar Khanna","12214589","B.Tech ECE",4,"EC202"],["Pari Chawla","12214590","B.Tech CSE",4,"CS303"]
 ].map((a,i)=>({id:i+1,name:a[0],registrationId:a[1],programme:a[2],semester:a[3],subject:a[4],email:a[0].toLowerCase().replace(" ",".")+"@lpu.in"})),
 exams:[
  {id:1,code:"CA-401",name:"Data Structures & Algorithms",subject:"CS301",date:iso(2),time:"09:00 AM – 12:00 PM",duration:"3 hours",group:"B.Tech CSE"},
  {id:2,code:"CA-402",name:"Database Management Systems",subject:"CS302",date:iso(3),time:"02:00 PM – 05:00 PM",duration:"3 hours",group:"B.Tech CSE"},
  {id:3,code:"CA-403",name:"Electronic Devices",subject:"EC201",date:iso(5),time:"09:00 AM – 12:00 PM",duration:"3 hours",group:"B.Tech ECE"}
 ],
 rooms:[
  {id:1,name:"Block 34 · Room 201",code:"B34-201",rows:5,cols:6,type:"Lecture hall"},
  {id:2,name:"Block 34 · Room 202",code:"B34-202",rows:4,cols:6,type:"Lecture hall"},
  {id:3,name:"Block 25 · Lab 01",code:"B25-L01",rows:4,cols:5,type:"Computer lab"}
 ],
 allocations:[]
};
let db = loadDB(), latestAllocation = null, currentModal = null;
function loadDB(){try{return JSON.parse(localStorage.getItem(STORE))||structuredClone(sample)}catch{return structuredClone(sample)}}
function saveDB(){localStorage.setItem(STORE,JSON.stringify(db));renderAll()}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function csvEscape(v){return `"${String(v??"").replace(/"/g,'""')}"`}
function downloadCSV(filename,rows){if(!rows.length){toast("No records available to export.");return}const csv=rows.map(r=>r.map(csvEscape).join(",")).join("\n");const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8;"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;a.click();URL.revokeObjectURL(a.href)}
function nav(view){$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));$$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+view));$("#crumbCurrent").textContent=view.charAt(0).toUpperCase()+view.slice(1);$("#sidebar").classList.remove("open");if(view==="allocation")populateAllocationOptions();window.scrollTo({top:0,behavior:"smooth"})}
$$(".nav-item").forEach(b=>b.addEventListener("click",()=>nav(b.dataset.view)));$$("[data-go]").forEach(b=>b.addEventListener("click",()=>nav(b.dataset.go)));$("#mobileMenu").onclick=()=>$("#sidebar").classList.toggle("open");
$("#todayLabel").textContent=today.toLocaleDateString("en-IN",{weekday:"short",day:"2-digit",month:"short"});
function renderAll(){renderOverview();renderStudents();renderExams();renderRooms();$("#studentNavCount").textContent=db.students.length;populateAllocationOptions()}
function renderOverview(){
 $("#statStudents").textContent=db.students.length.toLocaleString("en-IN");$("#statExams").textContent=db.exams.length;$("#statCapacity").textContent=db.rooms.reduce((n,r)=>n+r.rows*r.cols,0);$("#statAllocated").textContent=db.allocations.reduce((n,a)=>n+a.assignments.length,0);
 $("#heroSeatGrid").innerHTML=Array.from({length:24},()=>'<i class="seat-dot"></i>').join("");
 $("#upcomingList").innerHTML=db.exams.slice().sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4).map(e=>`<div class="upcoming-item"><div class="date-block"><b>${new Date(e.date+"T00:00:00").getDate()}</b><small>${new Date(e.date+"T00:00:00").toLocaleDateString("en-IN",{month:"short"}).toUpperCase()}</small></div><div class="upcoming-info"><b>${esc(e.name)}</b><small>${esc(e.code)} · ${esc(e.time)}</small></div><span class="status-pill">Scheduled</span></div>`).join("")||'<p class="muted">No exams added yet. Create an examination session to get started.</p>';
}
function renderStudents(){
 const q=($("#studentSearch")?.value||"").toLowerCase();const list=db.students.filter(s=>[s.name,s.registrationId,s.programme,s.subject].join(" ").toLowerCase().includes(q));
 $("#studentsTable").innerHTML=list.map(s=>`<tr><td><span class="student-name">${esc(s.name)}</span><span class="student-sub">${esc(s.email||"")}</span></td><td>${esc(s.registrationId)}</td><td>${esc(s.programme)}</td><td>Semester ${esc(s.semester)}</td><td><span class="room-type">${esc(s.subject)}</span></td><td><span class="status-active">● Active</span></td><td><button class="row-action" title="Delete student" data-delete-student="${s.id}">×</button></td></tr>`).join("")||'<tr><td colspan="7">No matching student records found.</td></tr>';
 $("#studentCountLabel").textContent=`${list.length} records`;$("#studentFoot").textContent=`Showing ${list.length} of ${db.students.length} students`;
 $$("[data-delete-student]").forEach(b=>b.onclick=()=>{if(confirm("Delete this student record?")){db.students=db.students.filter(s=>s.id!==Number(b.dataset.deleteStudent));saveDB();toast("Student record deleted.")}});
}
$("#studentSearch").addEventListener("input",renderStudents);
function renderExams(){
 $("#examCards").innerHTML=db.exams.map(e=>`<article class="exam-card"><div class="exam-code">${esc(e.code)} · EXAM SESSION</div><h3>${esc(e.name)}</h3><p>${esc(e.group)} · Subject code ${esc(e.subject)}</p><div class="exam-meta"><span>◷ ${esc(e.time)}</span><span>◫ ${esc(e.duration)}</span></div><div class="exam-meta"><span>▣ ${dateFmt(e.date)}</span></div><button class="delete-link" data-delete-exam="${e.id}">Remove ×</button></article>`).join("")||'<p class="muted">No exam sessions configured. Add an examination to begin.</p>';
 $$("[data-delete-exam]").forEach(b=>b.onclick=()=>{if(confirm("Remove this examination session?")){db.exams=db.exams.filter(e=>e.id!==Number(b.dataset.deleteExam));saveDB();toast("Examination removed.")}});
}
function renderRooms(){
 const cap=db.rooms.reduce((n,r)=>n+r.rows*r.cols,0);$("#roomSummary").innerHTML=`<div><b>${db.rooms.length}</b><span>Configured rooms</span></div><div><b>${cap}</b><span>Total seat capacity</span></div><div><b>${db.rooms.reduce((n,r)=>n+r.rows,0)}</b><span>Total seat rows</span></div>`;
 $("#roomGrid").innerHTML=db.rooms.map(r=>`<article class="room-card"><div class="room-card-head"><h3>${esc(r.name)}</h3><span class="room-type">${esc(r.type)}</span></div><p>${esc(r.code)} · ${r.rows} rows × ${r.cols} columns</p><div class="room-visual">${Array.from({length:Math.min(r.rows,4)},()=>`<div class="mini-row">${Array.from({length:Math.min(r.cols,8)},()=>'<i class="mini-seat"></i>').join("")}</div>`).join("")}</div><div class="room-bottom"><span>SEAT CAPACITY</span><b>${r.rows*r.cols} seats</b></div><button class="delete-link" data-delete-room="${r.id}">Remove ×</button></article>`).join("")||'<p class="muted">No rooms configured. Add a room to create capacity.</p>';
 $$("[data-delete-room]").forEach(b=>b.onclick=()=>{if(confirm("Remove this room?")){db.rooms=db.rooms.filter(r=>r.id!==Number(b.dataset.deleteRoom));saveDB();toast("Room removed.")}});
}
function populateAllocationOptions(){
 const ex=$("#allocationExam"),grp=$("#allocationGroup"),room=$("#allocationRoom");if(!ex)return;
 const old=ex.value;ex.innerHTML=db.exams.map(e=>`<option value="${e.id}">${esc(e.code)} — ${esc(e.name)}</option>`).join("")||'<option value="">No exams available</option>';if(db.exams.some(e=>String(e.id)===old))ex.value=old;
 const groups=[...new Set(db.students.map(s=>s.subject))];grp.innerHTML='<option value="all">All students</option>'+groups.map(g=>`<option value="${esc(g)}">${esc(g)}</option>`).join("");
 room.innerHTML='<option value="all">All available rooms</option>'+db.rooms.map(r=>`<option value="${r.id}">${esc(r.name)} (${r.rows*r.cols})</option>`).join("");
}
function openModal(type){
 currentModal=type;const fields=$("#modalFields");$("#modalEyebrow").textContent=type==="student"?"CANDIDATE DIRECTORY":type==="exam"?"EXAM CALENDAR":"VENUE CONFIGURATION";$("#modalTitle").textContent=type==="student"?"Add student":type==="exam"?"Add examination":"Add exam room";
 const field=(label,name,placeholder,type="text",full=false,required=true)=>`<label class="field-label ${full?"full":""}">${label}<input name="${name}" type="${type}" placeholder="${placeholder}" ${required?"required":""}></label>`;
 if(type==="student")fields.innerHTML=field("Full name","name","e.g. Aanya Sharma")+field("Registration ID","registrationId","e.g. 12214591")+field("Programme","programme","e.g. B.Tech CSE")+field("Semester","semester","e.g. 4","number")+field("Subject group / code","subject","e.g. CS301")+field("Email (optional)","email","student@lpu.in","email",false,false);
 if(type==="exam")fields.innerHTML=field("Exam code","code","e.g. CA-404")+field("Subject code","subject","e.g. CS304")+field("Examination name","name","e.g. Operating Systems", "text",true)+field("Programme / group","group","e.g. B.Tech CSE")+field("Exam date","date", "", "date")+field("Time","time","09:00 AM – 12:00 PM")+field("Duration","duration","3 hours");
 if(type==="room")fields.innerHTML=field("Room name","name","e.g. Block 34 · Room 203","text",true)+field("Room code","code","e.g. B34-203")+field("Rows","rows","5","number")+field("Columns","cols","6","number")+`<label class="field-label">Room type<select name="type"><option>Lecture hall</option><option>Computer lab</option><option>Classroom</option><option>Auditorium</option></select></label>`;
 $("#modalBackdrop").classList.add("show");
}
$("#addStudentBtn").onclick=()=>openModal("student");$("#addExamBtn").onclick=()=>openModal("exam");$("#addRoomBtn").onclick=()=>openModal("room");
function closeModal(){$("#modalBackdrop").classList.remove("show");$("#recordForm").reset()}
$("#modalClose").onclick=$("#modalCancel").onclick=closeModal;$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});
$("#recordForm").onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target).entries());
 if(currentModal==="student"){if(db.students.some(s=>s.registrationId===d.registrationId)){toast("That registration ID already exists.");return}db.students.push({...d,id:Date.now(),semester:Number(d.semester)})}
 if(currentModal==="exam")db.exams.push({...d,id:Date.now()});
 if(currentModal==="room"){const rows=Number(d.rows),cols=Number(d.cols);if(rows<1||cols<1||rows>20||cols>20){toast("Rows and columns must be between 1 and 20.");return}db.rooms.push({...d,id:Date.now(),rows,cols})}
 closeModal();saveDB();toast("Record saved successfully.");
};
function parseCSV(text){const lines=text.replace(/^\uFEFF/,"").split(/\r?\n/).filter(Boolean);const parseLine=line=>{let out=[],cur="",q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&line[i+1]==='"'){cur+='"';i++}else if(c==='"')q=!q;else if(c===","&&!q){out.push(cur.trim());cur=""}else cur+=c}out.push(cur.trim());return out};const headers=parseLine(lines.shift()).map(x=>x.toLowerCase().replace(/[\s_-]/g,""));return lines.map(line=>{const vals=parseLine(line),o={};headers.forEach((h,i)=>o[h]=vals[i]||"");return o})}
$("#studentImport").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const rows=parseCSV(await file.text());let added=0;rows.forEach(r=>{const id=r.registrationid||r.regid||r.id;if(!id||db.students.some(s=>s.registrationId===id))return;db.students.push({id:Date.now()+Math.random(),name:r.name||r.studentname||"Unnamed",registrationId:id,programme:r.programme||r.course||"Not specified",semester:Number(r.semester||1),subject:r.subject||r.subjectcode||"GENERAL",email:r.email||""});added++});saveDB();toast(`${added} student record(s) imported.`)}catch{toast("Could not read CSV. Check the file format.")}e.target.value=""};
$("#downloadStudents").onclick=()=>exportStudents();function exportStudents(){downloadCSV("seatflow-students.csv",[["Name","Registration ID","Programme","Semester","Subject","Email"],...db.students.map(s=>[s.name,s.registrationId,s.programme,s.semester,s.subject,s.email])])}
function generateAllocation(){
 const exam=db.exams.find(e=>String(e.id)===$("#allocationExam").value);if(!exam){toast("Add an examination session first.");return}let candidates=db.students.filter(s=>$("#allocationGroup").value==="all"||s.subject===$("#allocationGroup").value);
 if(!candidates.length){toast("No students match the selected candidate group.");return}
 let rooms=$("#allocationRoom").value==="all"?[...db.rooms]:db.rooms.filter(r=>String(r.id)===$("#allocationRoom").value);
 if(!rooms.length){toast("Configure at least one exam room.");return}
 const capacity=rooms.reduce((n,r)=>n+r.rows*r.cols,0);if(capacity<candidates.length){toast(`Insufficient capacity: ${candidates.length} candidates, ${capacity} seats.`);return}
 const mix=$("#mixSubjects").checked,skip=$("#skipSeats").checked;
 if(mix){const groups={};candidates.forEach(s=>(groups[s.subject]??=[]).push(s));let interleaved=[];while(Object.values(groups).some(a=>a.length)){for(const key of Object.keys(groups)){if(groups[key].length)interleaved.push(groups[key].shift())}}candidates=interleaved}else candidates.sort((a,b)=>a.registrationId.localeCompare(b.registrationId));
 const assignments=[];let cursor=0;
 for(const room of rooms){const seats=[];for(let r=0;r<room.rows;r++)for(let c=0;c<room.cols;c++)seats.push({row:r+1,col:c+1,student:null});let index=0;
  while(cursor<candidates.length&&index<seats.length){seats[index].student=candidates[cursor++];index+=skip?2:1}
  // Fill any remaining candidates in unused seats if buffer gaps leave too little space.
  if(cursor<candidates.length){for(let i=0;i<seats.length&&cursor<candidates.length;i++)if(!seats[i].student){seats[i].student=candidates[cursor++];}}
  const used=seats.filter(s=>s.student).length;if(used)assignments.push({room,seats,used});
 }
 if(cursor<candidates.length){toast("Not enough usable seats. Add another room or disable buffer seats.");return}
 latestAllocation={id:Date.now(),exam,assignments,createdAt:new Date().toISOString(),candidateCount:candidates.length};db.allocations.unshift(latestAllocation);saveDB();renderAllocation(latestAllocation);toast(`Allocation generated for ${candidates.length} candidates.`);
}
function renderAllocation(a){
 $("#allocationEmpty").classList.add("hidden");$("#allocationResults").classList.remove("hidden");$("#allocationState").textContent="✓ PLAN GENERATED";
 const roomCount=a.assignments.length,capacity=a.assignments.reduce((n,x)=>n+x.room.rows*x.room.cols,0);
 $("#allocationResults").innerHTML=`<div class="allocation-summary"><div><b>${a.candidateCount}</b><span>ASSIGNED</span></div><div><b>${roomCount}</b><span>ROOMS USED</span></div><div><b>${capacity-a.candidateCount}</b><span>UNUSED SEATS</span></div></div>${a.assignments.map((x,ri)=>`<div class="room-result"><div class="room-result-head"><b>${esc(x.room.name)} · ${esc(x.room.code)}</b><span>${x.used} / ${x.room.rows*x.room.cols} ASSIGNED</span></div><div class="seat-map">${Array.from({length:x.room.rows},(_,r)=>`<div class="seat-map-row">${x.seats.filter(s=>s.row===r+1).map(s=>s.student?`<div class="seat-cell ${s.student.subject===a.exam.subject?"group-a":"group-b"}" title="${esc(s.student.name)}">${s.row}-${s.col}<small>${esc(s.student.registrationId.slice(-5))}</small></div>`:`<div class="seat-cell empty">${s.row}-${s.col}<small>EMPTY</small></div>`).join("")}</div>`).join("")}</div></div>`).join("")}<div class="result-actions"><button class="secondary-btn" id="downloadThisPlan">Export CSV ↓</button><button class="primary-btn" id="printThisPlan">Print plan ↗</button></div>`;
 $("#downloadThisPlan").onclick=()=>exportAllocation(a);$("#printThisPlan").onclick=()=>window.print();
}
function exportAllocation(a=latestAllocation||db.allocations[0]){if(!a){toast("Generate a seating plan first.");return}const rows=[["Exam","Exam code","Room","Room code","Row","Column","Seat","Student name","Registration ID","Programme","Subject"],...a.assignments.flatMap(x=>x.seats.filter(s=>s.student).map(s=>[a.exam.name,a.exam.code,x.room.name,x.room.code,s.row,s.col,`${s.row}-${s.col}`,s.student.name,s.student.registrationId,s.student.programme,s.student.subject]))];downloadCSV("seatflow-seating-plan.csv",rows)}
$("#generateBtn").onclick=generateAllocation;$("#exportAllocation").onclick=()=>exportAllocation();$("#exportStudentReport").onclick=exportStudents;
$("#exportRoomReport").onclick=()=>downloadCSV("seatflow-room-capacity.csv",[["Room","Room code","Type","Rows","Columns","Capacity"],...db.rooms.map(r=>[r.name,r.code,r.type,r.rows,r.cols,r.rows*r.cols])]);
$("#exportExamReport").onclick=()=>downloadCSV("seatflow-examination-schedule.csv",[["Exam code","Exam name","Subject","Programme","Date","Time","Duration"],...db.exams.map(e=>[e.code,e.name,e.subject,e.group,e.date,e.time,e.duration])]);
$("#printAllocation").onclick=()=>{if(!latestAllocation&&!db.allocations.length){toast("Generate a seating plan first.");nav("allocation");return}if(!latestAllocation)renderAllocation(db.allocations[0]);nav("allocation");setTimeout(()=>window.print(),350)};
renderAll();
