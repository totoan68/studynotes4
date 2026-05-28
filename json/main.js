/**
 * ============================================================
 * StudyNotes - Main.js (FULL VERSION - COMPLETED)
 * ============================================================
 * Trang chủ:
 * - Render documents
 * - Filter / Search / Sort
 * - Detail modal (Tích hợp tự động tăng views)
 * - Favorites 
 * - Dark mode
 * - Infinite Load
 * ============================================================
 */

const State = {
  allDocuments: [],
  allSubjects: [],
  displayed: [],
  currentCount: 0,
  pageSize: 9,

  filters: {
    search: "",
    subject: "",
    year: "",
    sort: "newest"
  }
};

const Els = {
  grid: () => document.getElementById("docGrid"),
  loadMoreBtn: () => document.getElementById("loadMoreBtn"),
  loadMoreWrap: () => document.getElementById("loadMoreWrap"),

  filterSearch: () => document.getElementById("filterSearch"),
  filterSubject: () => document.getElementById("filterSubject"),
  filterYear: () => document.getElementById("filterYear"),
  filterSort: () => document.getElementById("filterSort"),

  heroSearch: () => document.getElementById("heroSearchInput"),
  navSearch: () => document.getElementById("navSearchInput"),

  statDocs: () => document.getElementById("statDocs"),
  statDownloads: () => document.getElementById("statDownloads"),
  statSubjects: () => document.getElementById("statSubjects"),
  statUsers: () => document.getElementById("statUsers"),

  docCount: () => document.getElementById("docCountBadge")
};

document.addEventListener("DOMContentLoaded", () => {
  if (typeof Utils !== "undefined") {
    Utils.applyTheme(Utils.getTheme());
    updateThemeIcon();
    Utils.initScrollToTop();
    Utils.initFadeUp();
  }

  bindEvents();
  loadInitialData();

  document.getElementById("darkToggle")?.addEventListener("click", () => {
    if (typeof Utils !== "undefined") {
      Utils.toggleTheme();
      updateThemeIcon();
    }
  });
});

/* ============================================================
   LOAD DATA
============================================================ */

async function loadInitialData() {
  if (typeof Utils !== "undefined" && Els.grid()) {
    Els.grid().innerHTML = Utils.createSkeletonCards(6);
  }

  try {
    const [docs, subjects] = await Promise.all([
      StudyAPI.getAllDocuments(),
      StudyAPI.getAllSubjects()
    ]);

    // Chỉ hiển thị tài liệu đã được Approved ra trang chủ để chuyên nghiệp
    State.allDocuments = docs ? docs.filter(d => d.status === "Approved") : [];
    State.allSubjects = subjects || [];

    populateSubjects();
    updateStats();
    applyFiltersAndRender();

  } catch (err) {
    console.error(err);
    if (Els.grid()) {
      Els.grid().innerHTML = `
        <div class="col-12">
          <div class="empty-state">
            <div class="empty-icon">😢</div>
            <h3>Không thể tải dữ liệu</h3>
            <p>Kiểm tra API hoặc internet.</p>
          </div>
        </div>
      `;
    }
  }
}

/* ============================================================
   STATS
============================================================ */

function updateStats() {
  const docs = State.allDocuments;
  const totalDownloads = docs.reduce((s, d) => s + (Number(d.downloads) || 0), 0);
  const uniqueSubjects = new Set(docs.map(d => d.subject)).size;

  if (typeof Utils !== "undefined") {
    Utils.animateCounter(Els.statDocs(), docs.length);
    Utils.animateCounter(Els.statDownloads(), totalDownloads);
    Utils.animateCounter(Els.statSubjects(), uniqueSubjects);
    Utils.animateCounter(Els.statUsers(), docs.length * 10);
  }
}

/* ============================================================
   SUBJECT DROPDOWN
============================================================ */

function populateSubjects() {
  const select = Els.filterSubject();
  if (!select) return;

  select.innerHTML = `<option value="">Tất cả môn học</option>`;
  State.allSubjects.forEach(sub => {
    const opt = document.createElement("option");
    opt.value = sub.name;
    opt.textContent = sub.name;
    select.appendChild(opt);
  });
}

/* ============================================================
   EVENTS
============================================================ */

function bindEvents() {
  if (typeof Utils === "undefined") return;

  Els.filterSearch()?.addEventListener("input", Utils.debounce(e => {
    State.filters.search = e.target.value.trim().toLowerCase();
    resetAndRender();
  }, 300));

  Els.heroSearch()?.addEventListener("input", Utils.debounce(e => {
    State.filters.search = e.target.value.trim().toLowerCase();
    resetAndRender();
  }, 300));

  Els.navSearch()?.addEventListener("input", Utils.debounce(e => {
    State.filters.search = e.target.value.trim().toLowerCase();
    resetAndRender();
  }, 300));

  document.getElementById("heroSearchBtn")?.addEventListener("click", () => {
    State.filters.search = Els.heroSearch().value.trim().toLowerCase();
    resetAndRender();
    document.getElementById("docGrid")?.scrollIntoView({ behavior: "smooth" });
  });

  Els.filterSubject()?.addEventListener("change", e => {
    State.filters.subject = e.target.value;
    resetAndRender();
  });

  Els.filterYear()?.addEventListener("change", e => {
    State.filters.year = e.target.value;
    resetAndRender();
  });

  Els.filterSort()?.addEventListener("change", e => {
    State.filters.sort = e.target.value;
    resetAndRender();
  });

  Els.loadMoreBtn()?.addEventListener("click", loadMoreCards);
}

/* ============================================================
   FILTERS LOGIC
============================================================ */

function applyFilters(docs) {
  let result = [...docs];
  const { search, subject, year, sort } = State.filters;

  if (search) {
    result = result.filter(doc => {
      return (
        (doc.title || "").toLowerCase().includes(search) ||
        (doc.subject || "").toLowerCase().includes(search) ||
        (doc.description || "").toLowerCase().includes(search)
      );
    });
  }

  if (subject) {
    result = result.filter(doc => doc.subject === subject);
  }

  if (year) {
    result = result.filter(doc => String(doc.year) === String(year));
  }

  switch (sort) {
    case "views":
      result.sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0));
      break;
    case "downloads":
      result.sort((a, b) => (Number(b.downloads) || 0) - (Number(a.downloads) || 0));
      break;
    case "oldest":
      result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      break;
    default:
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return result;
}

function resetAndRender() {
  State.currentCount = 0;
  applyFiltersAndRender();
}

function applyFiltersAndRender() {
  State.displayed = applyFilters(State.allDocuments);
  renderCards();
}

/* ============================================================
   RENDER CARDS
============================================================ */

function renderCards() {
  const grid = Els.grid();
  if (!grid) return;

  const docs = State.displayed.slice(0, State.pageSize);
  State.currentCount = docs.length;

  if (docs.length === 0) {
    grid.innerHTML = `
      <div class="col-12">
        <div class="empty-state">
          <div class="empty-icon">🔍</div>
          <h3>Không tìm thấy tài liệu phù hợp</h3>
        </div>
      </div>
    `;
    updateCount();
    toggleLoadMore();
    return;
  }

  grid.innerHTML = docs.map(createCard).join("");
  bindCardEvents();

  if (typeof Utils !== "undefined") {
    Utils.initLazyLoad();
  }
  updateCount();
  toggleLoadMore();
}

function loadMoreCards() {
  const next = State.displayed.slice(State.currentCount, State.currentCount + State.pageSize);

  next.forEach(doc => {
    const div = document.createElement("div");
    div.className = "col-lg-4 col-md-6 mb-4";
    div.innerHTML = createCard(doc);
    Els.grid().appendChild(div);
  });

  State.currentCount += next.length;
  bindCardEvents();
  toggleLoadMore();
}

function toggleLoadMore() {
  const remain = State.displayed.length - State.currentCount;
  if (remain > 0) {
    Els.loadMoreWrap()?.classList.remove("d-none");
    Els.loadMoreBtn().innerHTML = `<i class="fas fa-plus me-2"></i>Xem thêm (${remain})`;
  } else {
    Els.loadMoreWrap()?.classList.add("d-none");
  }
}

function updateCount() {
  if (Els.docCount()) {
    Els.docCount().textContent = `${State.displayed.length} tài liệu`;
  }
}

/* ============================================================
   CREATE COMPONENT CARD
============================================================ */

function createCard(doc) {
  if (typeof Utils === "undefined") return "";
  const fav = Utils.isFavorite(doc.id);

  return `
    <div class="col-lg-4 col-md-6 mb-4">
      <div class="doc-card fade-up" data-id="${doc.id}">
        <div class="card-thumbnail">
          ${doc.thumbnail ? `<img src="${doc.thumbnail}" alt="${doc.title}">` : `<div class="thumb-placeholder">📄</div>`}
          <button class="fav-btn ${fav ? "active" : ""}" data-id="${doc.id}">
            <i class="${fav ? "fas" : "far"} fa-heart"></i>
          </button>
        </div>
        <div class="card-body">
          <div class="card-subject">
            ${Utils.getSubjectIcon(doc.subject)}
            ${doc.subject || "Khác"}
          </div>
          <h3 class="card-title">${Utils.escapeHtml(doc.title)}</h3>
          <p class="card-desc">${Utils.truncate(doc.description, 90)}</p>
          <div class="card-meta">
            <span><i class="fas fa-eye"></i> ${Utils.formatNumber(doc.views || 0)}</span>
            <span><i class="fas fa-download"></i> ${Utils.formatNumber(doc.downloads || 0)}</span>
            <span><i class="fas fa-calendar"></i> ${doc.year || "N/A"}</span>
          </div>
          <div class="card-actions">
            <button class="btn btn-view btn-detail" data-id="${doc.id}">Chi tiết</button>
            <button class="btn btn-download custom-dl-btn" data-id="${doc.id}" data-link="${doc.downloadLink || '#'}">Tải</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ============================================================
   CARD INTERACTIONS (Xử lý Click thực tế)
============================================================ */

function bindCardEvents() {
  // Sự kiện nút chi tiết
  document.querySelectorAll(".btn-detail").forEach(btn => {
    btn.onclick = e => {
      e.stopPropagation();
      openDetailModal(btn.dataset.id);
    };
  });

  // Sự kiện nút Tải xuống ngoài danh sách Card
  document.querySelectorAll(".custom-dl-btn").forEach(btn => {
    btn.onclick = e => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const downloadLink = btn.dataset.link;
      handleDownloadAction(id, downloadLink);
    };
  });

  // Sự kiện nút Yêu thích (Bật/Tắt)
  document.querySelectorAll(".fav-btn").forEach(btn => {
    btn.onclick = e => {
      e.stopPropagation();
      if (typeof Utils === "undefined") return;

      const added = Utils.toggleFavorite(btn.dataset.id);
      btn.classList.toggle("active");
      btn.innerHTML = `<i class="${added ? "fas" : "far"} fa-heart"></i>`;

      Utils.showToast(added ? "Đã thêm vào mục yêu thích" : "Đã bỏ mục yêu thích", "success");
    };
  });

  // Nhấn vào vùng bất kỳ của Card để xem chi tiết & tăng view
  document.querySelectorAll(".doc-card").forEach(card => {
    card.onclick = () => {
      openDetailModal(card.dataset.id);
    };
  });
}

/* ============================================================
   MODAL DETAIL & DOWNLOAD ACTION
============================================================ */

async function openDetailModal(id) {
  const doc = State.allDocuments.find(d => String(d.id) === String(id));
  if (!doc) return;

  if (typeof Utils === "undefined") return;

  // Gọi API tăng lượt xem ngầm ngay khi mở Modal
  try {
    const updatedDoc = await StudyAPI.incrementViews(doc.id, doc.views);
    doc.views = updatedDoc.views; // Cập nhật dữ liệu tạm trong State
    updateStats();
  } catch (err) {
    console.error("Lỗi tự động tăng lượt xem:", err);
  }

  const modal = document.getElementById("detailModalContent");
  if (!modal) return;

  modal.innerHTML = `
    <div class="modal-header detail-modal-header">
      <h4 class="modal-title">${Utils.escapeHtml(doc.title)}</h4>
      <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
    </div>
    <div class="modal-body p-4">
      ${doc.thumbnail ? `<img src="${doc.thumbnail}" class="img-fluid rounded mb-4">` : ""}
      <p>${Utils.escapeHtml(doc.description)}</p>
      <ul class="detail-info-list">
        <li><span>Môn học</span><span>${doc.subject}</span></li>
        <li><span>Năm học</span><span>${doc.year}</span></li>
        <li><span>Lượt xem</span><span id="modal-views-count">${Utils.formatNumber(doc.views || 0)}</span></li>
        <li><span>Lượt tải</span><span id="modal-downloads-count">${Utils.formatNumber(doc.downloads || 0)}</span></li>
        <li><span>Ngày tạo</span><span>${Utils.formatDate(doc.createdAt)}</span></li>
      </ul>
      <div class="mt-4 d-grid">
        <button id="modalDownloadBtn" class="btn btn-primary-gradient">
          <i class="fas fa-download me-2"></i> Tải tài liệu ngay
        </button>
      </div>
    </div>
  `;

  // Gán sự kiện click tải file ngay trong Modal
  document.getElementById("modalDownloadBtn").onclick = () => {
    handleDownloadAction(doc.id, doc.downloadLink);
  };

  const bsModal = bootstrap.Modal.getOrCreateInstance(document.getElementById("detailModal"));
  bsModal.show();

  // Khi đóng modal, render lại danh sách card để thấy số Lượt Xem mới nhảy số
  document.getElementById("detailModal").addEventListener('hidden.bs.modal', function () {
    renderCards();
  }, { once: true });
}

// Hàm cốt lõi: Tăng số lượng tải lên server và mở luồng tải file thật về máy
async function handleDownloadAction(id, downloadLink) {
  const doc = State.allDocuments.find(d => String(d.id) === String(id));
  if (!doc) return;

  try {
    // 1. Tăng lượt tải trên máy chủ
    const updatedDoc = await StudyAPI.incrementDownloads(id, doc.downloads);
    doc.downloads = updatedDoc.downloads; // Lưu lại số lượt tải mới vào bộ nhớ tạm
    
    // Cập nhật số liệu hiển thị tức thì trên Modal nếu đang mở
    const modalDlWrap = document.getElementById("modal-downloads-count");
    if (modalDlWrap && typeof Utils !== "undefined") {
      modalDlWrap.textContent = Utils.formatNumber(doc.downloads);
    }
    updateStats();

    // 2. Kích hoạt trình duyệt tải tệp tin thực tế xuống máy người dùng
    if (downloadLink && downloadLink !== "#") {
      const linkTrigger = document.createElement('a');
      linkTrigger.href = downloadLink;
      linkTrigger.setAttribute('download', '');
      linkTrigger.target = '_blank';
      document.body.appendChild(linkTrigger);
      linkTrigger.click();
      document.body.removeChild(linkTrigger);
    }

    if (typeof Utils !== "undefined") {
      Utils.showToast("Đang tiến hành tải xuống tài liệu...", "success");
    }
    
    // Vẽ lại giao diện card chính
    renderCards();

  } catch (err) {
    console.error("Lỗi khi tải tài liệu:", err);
  }
}

/* ============================================================
   THEME ICON
============================================================ */

function updateThemeIcon() {
  const btn = document.getElementById("darkToggle");
  if (!btn || typeof Utils === "undefined") return;

  const dark = Utils.getTheme() === "dark";
  btn.innerHTML = dark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}