var allDocs = [];
var currentPage = 1;
var limitPerPage = 6;

document.addEventListener("DOMContentLoaded", function () {

  loadClientData();

  document.getElementById("filterSubject")
    .addEventListener("change", function () {
      currentPage = 1;
      renderFilteredDocs();
    });

  document.getElementById("filterYear")
    .addEventListener("change", function () {
      currentPage = 1;
      renderFilteredDocs();
    });

  document.getElementById("searchInput")
    .addEventListener("input", function () {
      currentPage = 1;
      renderFilteredDocs();
    });

  document.getElementById("uploadForm")
    .addEventListener("submit", handleStudentUpload);

});

function loadClientData() {

  getDocuments()

    .then(function (data) {

      allDocs = data;

      renderFilteredDocs();

    });

}

function renderFilteredDocs() {

  var subject =
    document.getElementById("filterSubject").value;

  var year =
    document.getElementById("filterYear").value;

  var keyword =
    document.getElementById("searchInput")
      .value
      .toLowerCase();

  var filtered = allDocs.filter(function (doc) {

    var matchesSubject =
      subject === "all" || doc.subject === subject;

    var matchesYear =
      year === "all" || doc.year === year;

    var matchesKeyword =
      doc.title.toLowerCase().includes(keyword) ||

      (doc.description &&
        doc.description.toLowerCase().includes(keyword));

    return (
      matchesSubject &&
      matchesYear &&
      matchesKeyword &&
      (doc.status === "Approved" || doc.status === undefined)
    );

  });

  document.getElementById("totalCount").innerText =
    "Tìm thấy " + filtered.length + " tài liệu";

  renderPagination(filtered.length);

  var start =
    (currentPage - 1) * limitPerPage;

  var paginatedDocs =
    filtered.slice(start, start + limitPerPage);

  renderDocCards(paginatedDocs);

}

function renderDocCards(docs) {

  var listContainer =
    document.getElementById("documentList");

  listContainer.innerHTML = "";

  if (docs.length === 0) {

    listContainer.innerHTML = `
    
    <div class="col-12 text-center py-5">

      <i class="fa-solid fa-folder-open fa-3x mb-4 text-secondary"></i>

      <h4 class="fw-bold">
        Không tìm thấy tài liệu
      </h4>

    </div>
    
    `;

    return;
  }

  docs.forEach(function (doc) {

    var card = document.createElement("div");

    card.className = "col-md-6 col-lg-4";

    card.setAttribute("data-aos", "zoom-in");

    card.innerHTML = `

    <div class="card h-100">

      <div class="card-body p-4 d-flex flex-column">

        <div class="d-flex justify-content-between align-items-center mb-3">

          <span class="badge bg-success-subtle text-success px-3 py-2">

            ${doc.subject}

          </span>

          <small class="text-muted">

            <i class="fa-solid fa-graduation-cap me-1"></i>

            ${doc.year}

          </small>

        </div>

        <h5 class="card-title fw-bold mb-3">

          ${doc.title}

        </h5>

        <p class="text-secondary flex-grow-1">

          ${doc.description || "Tài liệu học tập chất lượng cao."}

        </p>

        <div class="d-flex justify-content-between align-items-center mt-4">

          <small class="text-muted">

            <i class="fa-regular fa-eye me-1"></i>

            ${doc.views || 0} lượt xem

          </small>

          <div class="d-flex gap-2">

            <button
              class="btn btn-light"
              onclick="toggleFavorite(this)"
            >

              <i class="fa-regular fa-heart text-danger"></i>

            </button>

            <a
              href="${doc.downloadLink}"
              target="_blank"
              class="btn btn-success"
              onclick="handleViewCount('${doc.id}', ${doc.views || 0})"
            >

              <i class="fa-solid fa-download me-2"></i>

              Download

            </a>

          </div>

        </div>

      </div>

    </div>

    `;

    listContainer.appendChild(card);

  });

}

function renderPagination(totalItems) {

  var totalPages =
    Math.ceil(totalItems / limitPerPage);

  var pagContainer =
    document.getElementById("pagination");

  pagContainer.innerHTML = "";

  if (totalPages <= 1) return;

  for (let i = 1; i <= totalPages; i++) {

    var btn = document.createElement("button");

    btn.className =
      "btn " +
      (i === currentPage
        ? "btn-success"
        : "btn-light");

    btn.innerText = i;

    btn.addEventListener("click", function () {

      currentPage = i;

      renderFilteredDocs();

    });

    pagContainer.appendChild(btn);

  }

}

function handleViewCount(id, currentViews) {

  var updatedData = {
    views: currentViews + 1
  };

  updateDocument(id, updatedData)

    .then(function () {

      loadClientData();

    });

}

function toggleFavorite(btn) {

  var icon = btn.querySelector("i");

  if (icon.classList.contains("fa-regular")) {

    icon.classList.replace("fa-regular", "fa-solid");

  } else {

    icon.classList.replace("fa-solid", "fa-regular");

  }

}

function handleStudentUpload(e) {

  e.preventDefault();

  var title =
    document.getElementById("title").value.trim();

  var subject =
    document.getElementById("subject").value.trim();

  var year =
    document.getElementById("year").value.trim();

  var description =
    document.getElementById("description").value.trim();

  var downloadLink =
    document.getElementById("downloadLink").value.trim();

  var newDoc = {

    title: title,

    subject: subject,

    year: year,

    description: description,

    downloadLink: downloadLink,

    status: "Pending",

    views: 0

  };

  addDocument(newDoc)

    .then(function () {

      alert("Upload tài liệu thành công!");

      document.getElementById("uploadForm").reset();

      loadClientData();

    });

}

/* LOADER */

window.addEventListener("load", function () {

  setTimeout(function () {

    document.getElementById("loader-wrapper").style.display = "none";

  }, 700);

});