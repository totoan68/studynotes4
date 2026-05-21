var adminDocs = [];

document.addEventListener("DOMContentLoaded", function () {

  loadAdminData();

});

function loadAdminData() {

  getDocuments()

    .then(function (data) {

      adminDocs = data;

      renderAdminTable();

      renderAdminChart();

    });

}

function renderAdminTable() {

  var tbody =
    document.getElementById("tableBody");

  tbody.innerHTML = "";

  adminDocs.forEach(function (doc) {

    var tr = document.createElement("tr");

    tr.setAttribute("data-aos", "fade-up");

    var isApproved =
      doc.status === "Approved";

    var statusBadge =
      isApproved

        ? `<span class="badge bg-success-subtle text-success">
            Approved
          </span>`

        : `<span class="badge bg-warning-subtle text-warning">
            Pending
          </span>`;

    tr.innerHTML = `

    <td>${doc.id}</td>

    <td class="fw-bold">
      ${doc.title}
    </td>

    <td>
      ${doc.subject}
    </td>

    <td>
      ${statusBadge}
    </td>

    <td>
      ${doc.views || 0}
    </td>

    <td class="text-end">

      ${!isApproved ?

      `

      <button
        class="btn btn-success btn-sm"
        onclick="approveDoc('${doc.id}')"
      >

        <i class="fa-solid fa-check"></i>

      </button>

      ` : ""}

      <button
        class="btn btn-danger btn-sm"
        onclick="deleteDoc('${doc.id}')"
      >

        <i class="fa-solid fa-trash"></i>

      </button>

    </td>

    `;

    tbody.appendChild(tr);

  });

}

function approveDoc(id) {

  if (confirm("Duyệt tài liệu này?")) {

    updateDocument(id, {
      status: "Approved"
    })

      .then(function () {

        loadAdminData();

      });

  }

}

function deleteDoc(id) {

  if (confirm("Xóa tài liệu này?")) {

    deleteDocument(id)

      .then(function () {

        loadAdminData();

      });

  }

}

function renderAdminChart() {

  var ctx =
    document.getElementById("adminChart");

  if (!ctx) return;

  var totalApproved =
    adminDocs.filter(function (d) {
      return d.status === "Approved";
    }).length;

  var totalPending =
    adminDocs.filter(function (d) {
      return d.status === "Pending";
    }).length;

  if (window.myChart) {

    window.myChart.destroy();

  }

  window.myChart = new Chart(ctx, {

    type: "bar",

    data: {

      labels: [
        "Tổng tài liệu",
        "Approved",
        "Pending"
      ],

      datasets: [{

        data: [
          adminDocs.length,
          totalApproved,
          totalPending
        ],

        backgroundColor: [
          "rgba(16,185,129,.2)",
          "rgba(59,130,246,.2)",
          "rgba(245,158,11,.2)"
        ],

        borderColor: [
          "#10b981",
          "#3b82f6",
          "#f59e0b"
        ],

        borderWidth: 2,

        borderRadius: 10

      }]

    },

    options: {

      responsive: true,

      maintainAspectRatio: false,

      plugins: {

        legend: {
          display: false
        }

      }

    }

  });

}