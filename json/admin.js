/**
 * ============================================================
 * StudyNotes - admin.js (COMPLETED & ADDED GRAPH ANALYTICS)
 * ============================================================
 */

document.addEventListener("DOMContentLoaded", function () {
  // 1. Kiểm tra liên kết an toàn thư viện API
  if (!window.StudyAPI) {
      alert("Lỗi: Không tìm thấy thư viện StudyAPI. Vui lòng kiểm tra lại thứ tự nhúng script!");
      return;
  }

  // Quản lý dữ liệu State của Admin
  const AdminState = {
      documents: [],
      subjects: []
  };

  // Đối tượng lưu trữ Instance của Chart tránh trùng lặp đè canvas
  let myChartInstance = null;

  initAdmin();

  function initAdmin() {
      loadAdminData();
      setupEventListeners();
      setupSidebarNavigation(); // Chạy bộ lắng nghe đổi tab giao diện chuẩn CSS
  }

  // Tải dữ liệu bất đồng bộ chống crash (Sử dụng Settled đề phòng MockAPI thiếu Endpoint)
  function loadAdminData() {
      Promise.allSettled([
          window.StudyAPI.getAllDocuments(),
          window.StudyAPI.getAllSubjects()
      ])
      .then(([docsResult, subsResult]) => {
          AdminState.documents = docsResult.status === "fulfilled" ? docsResult.value : [];
          AdminState.subjects = subsResult.status === "fulfilled" ? subsResult.value : [];
          
          // Thực hiện hiển thị ra màn hình
          renderStats();
          renderDocumentTable(AdminState.documents);
          renderAnalyticsChart(); 
      });
  }

  // Hiển thị số liệu Dashboard lên thẻ đầu trang
  function renderStats() {
      const docs = AdminState.documents;
      const totalDocs = docs.length;
      const pendingDocs = docs.filter(d => d.status === "Pending" || !d.status).length;
      const approvedDocs = docs.filter(d => d.status === "Approved").length;
      const totalViews = docs.reduce((sum, d) => sum + (Number(d.views) || 0), 0);

      if(document.getElementById("adminStatTotal")) document.getElementById("adminStatTotal").textContent = totalDocs;
      if(document.getElementById("adminStatPending")) document.getElementById("adminStatPending").textContent = pendingDocs;
      if(document.getElementById("adminStatApproved")) document.getElementById("adminStatApproved").textContent = approvedDocs;
      if(document.getElementById("adminStatViews")) document.getElementById("adminStatViews").textContent = totalViews;
  }

  // Kết xuất dữ liệu đổ vào bảng HTML
  function renderDocumentTable(docList) {
      const tbody = document.getElementById("docTableBody");
      if (!tbody) return;

      if (!docList || docList.length === 0) {
          tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">Hệ thống trống hoặc chưa lấy được dữ liệu từ API.</td></tr>`;
          return;
      }

      let html = "";
      docList.forEach(doc => {
          const subjectName = getSubjectNameById(doc.subjectId);
          let statusBadge = doc.status === "Approved" 
              ? `<span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">Đã duyệt</span>`
              : `<span class="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1">Chờ duyệt</span>`;

          html += `
              <tr style="vertical-align: middle;">
                  <td align="center"><strong>#${doc.id}</strong></td>
                  <td>
                      <div class="fw-bold text-dark">${doc.title || "Tài liệu không tên"}</div>
                      <small class="text-muted" style="font-size: 11px;">Tác giả: ${doc.author || "Ẩn danh"}</small>
                  </td>
                  <td align="center"><span class="text-secondary fw-medium">${subjectName}</span></td>
                  <td align="center"><i class="far fa-eye me-1 text-muted"></i> ${doc.views || 0}</td>
                  <td align="center"><i class="fas fa-download me-1 text-muted"></i> ${doc.downloads || 0}</td>
                  <td align="center">${statusBadge}</td>
                  <td align="center">
                      <div class="d-flex justify-content-center gap-2">
                          ${doc.status !== "Approved" ? 
                              `<button class="btn btn-sm btn-outline-success btn-approve" data-id="${doc.id}" title="Phê duyệt">
                                  <i class="fas fa-check"></i>
                               </button>` : ''
                          }
                          <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${doc.id}" title="Xóa bỏ">
                              <i class="fas fa-trash-alt"></i>
                          </button>
                      </div>
                  </td>
              </tr>
          `;
      });
      tbody.innerHTML = html;
  }

  function getSubjectNameById(subjectId) {
      if(!AdminState.subjects || AdminState.subjects.length === 0) return "Chưa phân loại";
      const sub = AdminState.subjects.find(s => String(s.id) === String(subjectId));
      return sub ? sub.name : "Chưa phân loại";
  }

  // ============================================================
  // LOGIC VẼ ĐỒ THỊ BIỂU ĐỒ (CHART.JS) TRONG MỤC THỐNG KÊ
  // ============================================================
  function renderAnalyticsChart() {
      const canvas = document.getElementById("viewsChart");
      if (!canvas) return;

      const docs = AdminState.documents;
      if (docs.length === 0) return;
      
      // Lấy danh sách tối đa 6 tài liệu đầu tiên làm mẫu để biểu đồ cột thoáng, đẹp mắt
      const sampleDocs = docs.slice(0, 6);
      
      // Cắt ngắn tên tài liệu nếu quá dài để không gãy nhãn đồ thị
      const labels = sampleDocs.map(d => d.title.length > 18 ? d.title.substring(0, 18) + "..." : d.title);
      const viewsData = sampleDocs.map(d => Number(d.views) || 0);
      const downloadsData = sampleDocs.map(d => Number(d.downloads) || 0);

      // Giải phóng bộ nhớ biểu đồ cũ nếu có
      if (myChartInstance) {
          myChartInstance.destroy();
      }

      const ctx = canvas.getContext("2d");
      myChartInstance = new Chart(ctx, {
          type: "bar", // Vẽ biểu đồ hình cột đứng trực quan
          data: {
              labels: labels,
              datasets: [
                  {
                      label: "Lượt xem (Views)",
                      data: viewsData,
                      backgroundColor: "rgba(54, 162, 235, 0.7)", // Màu xanh lam nhẹ
                      borderColor: "rgba(54, 162, 235, 1)",
                      borderWidth: 1,
                      borderRadius: 6 // Bo góc nhẹ đầu cột cho chuyên nghiệp
                  },
                  {
                      label: "Lượt tải (Downloads)",
                      data: downloadsData,
                      backgroundColor: "rgba(40, 167, 69, 0.7)", // Màu xanh lá nhẹ
                      borderColor: "rgba(40, 167, 69, 1)",
                      borderWidth: 1,
                      borderRadius: 6
                  }
              ]
          },
          options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                  legend: {
                      position: 'top',
                      labels: { font: { family: 'sans-serif', size: 12 } }
                  }
              },
              scales: {
                  x: { grid: { display: false } }, // Ẩn đường kẻ dọc dọc để đồ thị thoáng sạch
                  y: { beginAtZero: true }
              }
          }
      });
  }

  // Điều khiển đổi tab hiển thị phân vùng nội dung chuẩn xác theo Class cấu trúc
  function setupSidebarNavigation() {
      const sidebarLinks = document.querySelectorAll(".admin-sidebar .sidebar-nav .nav-link");
      const sections = document.querySelectorAll(".admin-main-content .admin-section");

      sidebarLinks.forEach(link => {
          link.addEventListener("click", function(e) {
              const targetSectionId = this.getAttribute("data-section");
              if (targetSectionId) {
                  e.preventDefault();
                  
                  // Xóa trạng thái active cũ trên menu
                  sidebarLinks.forEach(l => l.classList.remove("active"));
                  this.classList.add("active");

                  // Ẩn tất cả phân vùng cũ và kích hoạt phân vùng đích được chọn
                  sections.forEach(sec => sec.classList.remove("active-section"));
                  const activeSection = document.getElementById("section-" + targetSectionId);
                  if (activeSection) {
                      activeSection.classList.add("active-section");
                      
                      // Nếu bấm sang mục Thống kê (analytics), kích hoạt vẽ lại biểu đồ cho mượt mà
                      if(targetSectionId === "analytics") {
                          renderAnalyticsChart();
                      }
                  }
              }
          });
      });
  }

  // Thiết lập bộ sự kiện xử lý Duyệt / Xóa / Thêm học liệu
  function setupEventListeners() {
      const tbody = document.getElementById("docTableBody");
      
      if (tbody) {
          tbody.addEventListener("click", function (e) {
              const approveBtn = e.target.closest(".btn-approve");
              if (approveBtn) {
                  const id = approveBtn.dataset.id;
                  if (confirm(`Bạn có chắc chắn phê duyệt tài liệu #${id}?`)) {
                      window.StudyAPI.updateDocumentStatus(id, "Approved")
                          .then(() => {
                              alert("Phê duyệt tài liệu thành công!");
                              loadAdminData();
                          })
                          .catch(err => alert("Lỗi phê duyệt!"));
                  }
              }
          });

          tbody.addEventListener("click", function (e) {
              const deleteBtn = e.target.closest(".btn-delete");
              if (deleteBtn) {
                  const id = deleteBtn.dataset.id;
                  if (confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn tài liệu #${id}?`)) {
                      window.StudyAPI.deleteDocument(id)
                          .then(() => {
                              alert("Xóa tài liệu khỏi hệ thống thành công!");
                              loadAdminData();
                          })
                          .catch(err => alert("Lỗi khi xóa!"));
                  }
              }
          });
      }

      const addDocBtn = document.getElementById("addDocBtn");
      if (addDocBtn) {
          addDocBtn.addEventListener("click", function () {
              const sampleDocTitle = prompt("Nhập tên học liệu mới muốn bổ sung:");
              if (!sampleDocTitle || !sampleDocTitle.trim()) return;

              const newDoc = {
                  title: sampleDocTitle.trim(),
                  author: "Hệ thống Admin",
                  subjectId: AdminState.subjects.length > 0 ? AdminState.subjects[0].id : "1",
                  views: Math.floor(Math.random() * 100) + 10, // Tạo ngẫu nhiên số lượt xem để test biểu đồ cột
                  downloads: Math.floor(Math.random() * 50) + 5,
                  status: "Pending",
                  createdAt: new Date().toISOString()
              };

              window.StudyAPI.createDocument(newDoc)
                  .then(() => {
                      alert("Tạo học liệu mẫu thành công!");
                      loadAdminData();
                  })
                  .catch(err => alert("Lỗi thêm tài liệu!"));
          });
      }
  }
});