const BASE_URL = "https://6a06d905c83ba8ad9b3dfab0.mockapi.io/api/v1/documents";

let docs = [];
let editId = null;

/* LOGIN */
function login(){
  if($("#user").val()==="admin" && $("#pass").val()==="123"){
    localStorage.setItem("login","true");
    $("#loginBox").hide();
    $("#adminPanel").show();
  }else{
    alert("Sai tài khoản");
  }
}

function checkLogin(){
  if(localStorage.getItem("login")){
    $("#loginBox").hide();
    $("#adminPanel").show();
  }
}

/* API */
async function getDocs(){
  $("#loading").removeClass("d-none");
  const res = await fetch(BASE_URL);
  docs = await res.json();
  $("#loading").addClass("d-none");
}

/* RENDER */
function render(data = docs){
  $("#list").html(data.map(d=>`
    <div class="col-lg-4 col-md-6 mb-4">
      <div class="card p-3 h-100">

        <span class="badge mb-2">${d.subject}</span>
        <h5>${d.title}</h5>
        <p>📅 ${d.year}</p>
        <p>👁️ ${d.views||0}</p>

        <button onclick="detail('${d.id}')"
         class="btn btn-primary mt-auto">
         🚀 Xem
        </button>

      </div>
    </div>
  `).join(""));
}

/* DETAIL */
async function detail(id){
  let d = docs.find(x=>x.id==id);

  await fetch(BASE_URL+"/"+id,{
    method:"PUT",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({...d,views:(d.views||0)+1})
  });

  $("#modalContent").html(`
    <h4>${d.title}</h4>
    <p>${d.description || ""}</p>
  `);

  new bootstrap.Modal("#detailModal").show();
}

/* SEARCH */
$("#search").on("input", function(){
  let k = $(this).val().toLowerCase();
  render(docs.filter(d=>d.title.toLowerCase().includes(k)));
});

/* FILTER */
function renderSubjects(){
  let s = [...new Set(docs.map(d=>d.subject))];
  $("#filterSubject").html(`<option value="">Tất cả</option>` + s.map(x=>`<option>${x}</option>`));
}

$("#filterSubject").on("change", function(){
  let v = $(this).val();
  if(!v) return render();
  render(docs.filter(d=>d.subject===v));
});

/* ADMIN */
async function loadAdmin(){
  if(!$("#adminList").length) return;

  await getDocs();

  $("#total").text(docs.length);
  $("#views").text(docs.reduce((s,d)=>s+(d.views||0),0));

  $("#adminList").html(docs.map(d=>`
    <tr>
      <td>${d.title}</td>
      <td>${d.subject}</td>
      <td>
        <button onclick="edit('${d.id}')" class="btn btn-warning btn-sm">Sửa</button>
        <button onclick="del('${d.id}')" class="btn btn-danger btn-sm">Xóa</button>
      </td>
    </tr>
  `).join(""));
}

/* EDIT */
function edit(id){
  let d = docs.find(x=>x.id==id);
  $("#title").val(d.title);
  $("#subject").val(d.subject);
  $("#year").val(d.year);
  editId = id;
}

/* SAVE */
$("#btnAdd").click(async ()=>{
  let data = {
    title:$("#title").val(),
    subject:$("#subject").val(),
    year:$("#year").val(),
    views:0
  };

  if(editId){
    await fetch(BASE_URL+"/"+editId,{
      method:"PUT",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(data)
    });
    editId=null;
  }else{
    await fetch(BASE_URL,{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(data)
    });
  }

  loadAdmin();
});

/* DELETE */
async function del(id){
  if(!confirm("Xóa?")) return;
  await fetch(BASE_URL+"/"+id,{method:"DELETE"});
  loadAdmin();
}

/* INIT */
$(document).ready(async ()=>{
  checkLogin();
  await getDocs();
  render();
  renderSubjects();
  loadAdmin();
});