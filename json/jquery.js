/**
 * ============================================================
 * StudyNotes - Main.js (FULL CLEAN VERSION)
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

  Utils.applyTheme(Utils.getTheme());
  updateThemeIcon();

  Utils.initScrollToTop();
  Utils.initFadeUp();

  bindEvents();

  loadInitialData();

  document.getElementById("darkToggle")?.addEventListener("click", () => {
    Utils.toggleTheme();
    updateThemeIcon();
  });

});

/* ============================================================
   LOAD DATA
============================================================ */

async function loadInitialData() {

  Els.grid().innerHTML = Utils.createSkeletonCards(6);

  try {

    const [docs, subjects] = await Promise.all([
      StudyAPI.getAllDocuments(),
      StudyAPI.getAllSubjects()
    ]);

    State.allDocuments = docs || [];
    State.allSubjects = subjects || [];

    populateSubjects();

    updateStats();

    applyFiltersAndRender();

  } catch (err) {

    console.error(err);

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

/* ============================================================
   STATS
============================================================ */

function updateStats() {

  const docs = State.allDocuments;

  const totalDownloads = docs.reduce(
    (s, d) => s + (d.downloads || 0),
    0
  );

  const uniqueSubjects =
    new Set(docs.map(d => d.subject)).size;

  Utils.animateCounter(
    Els.statDocs(),
    docs.length
  );

  Utils.animateCounter(
    Els.statDownloads(),
    totalDownloads
  );

  Utils.animateCounter(
    Els.statSubjects(),
    uniqueSubjects
  );

  Utils.animateCounter(
    Els.statUsers(),
    docs.length * 10
  );

}

/* ============================================================
   SUBJECT DROPDOWN
============================================================ */

function populateSubjects() {

  const select = Els.filterSubject();

  if (!select) return;

  select.innerHTML = `
    <option value="">Tất cả</option>
  `;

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

  Els.filterSearch()?.addEventListener(
    "input",
    Utils.debounce(e => {

      State.filters.search =
        e.target.value.trim().toLowerCase();

      resetAndRender();

    }, 300)
  );

  Els.heroSearch()?.addEventListener(
    "input",
    Utils.debounce(e => {

      State.filters.search =
        e.target.value.trim().toLowerCase();

      resetAndRender();

    }, 300)
  );

  Els.navSearch()?.addEventListener(
    "input",
    Utils.debounce(e => {

      State.filters.search =
        e.target.value.trim().toLowerCase();

      resetAndRender();

    }, 300)
  );

  document.getElementById("heroSearchBtn")
    ?.addEventListener("click", () => {

      State.filters.search =
        Els.heroSearch()?.value
          .trim()
          .toLowerCase() || "";

      resetAndRender();

      document.getElementById("docGrid")
        ?.scrollIntoView({
          behavior: "smooth"
        });

    });

  Els.filterSubject()?.addEventListener(
    "change",
    e => {

      State.filters.subject = e.target.value;

      resetAndRender();

    }
  );

  Els.filterYear()?.addEventListener(
    "change",
    e => {

      State.filters.year = e.target.value;

      resetAndRender();

    }
  );

  Els.filterSort()?.addEventListener(
    "change",
    e => {

      State.filters.sort = e.target.value;

      resetAndRender();

    }
  );

  Els.loadMoreBtn()
    ?.addEventListener(
      "click",
      loadMoreCards
    );

}

/* ============================================================
   FILTERS
============================================================ */

function applyFilters(docs) {

  let result = [...docs];

  const {
    search,
    subject,
    year,
    sort
  } = State.filters;

  if (search) {

    result = result.filter(doc => {

      return (
        (doc.title || "")
          .toLowerCase()
          .includes(search)

        ||

        (doc.subject || "")
          .toLowerCase()
          .includes(search)

        ||

        (doc.description || "")
          .toLowerCase()
          .includes(search)
      );

    });

  }

  if (subject) {

    result = result.filter(
      doc => doc.subject === subject
    );

  }

  if (year) {

    result = result.filter(
      doc =>
        String(doc.year) === String(year)
    );

  }

  switch (sort) {

    case "views":

      result.sort(
        (a, b) =>
          (b.views || 0) -
          (a.views || 0)
      );

      break;

    case "downloads":

      result.sort(
        (a, b) =>
          (b.downloads || 0) -
          (a.downloads || 0)
      );

      break;

    case "oldest":

      result.sort(
        (a, b) =>
          new Date(a.createdAt) -
          new Date(b.createdAt)
      );

      break;

    default:

      result.sort(
        (a, b) =>
          new Date(b.createdAt) -
          new Date(a.createdAt)
      );

  }

  return result;

}

function resetAndRender() {

  State.currentCount = 0;

  applyFiltersAndRender();

}

function applyFiltersAndRender() {

  State.displayed =
    applyFilters(State.allDocuments);

  renderCards();

}

/* ============================================================
   RENDER
============================================================ */

function renderCards() {

  const grid = Els.grid();

  if (!grid) return;

  const docs =
    State.displayed.slice(
      0,
      State.pageSize
    );

  State.currentCount = docs.length;

  if (docs.length === 0) {

    grid.innerHTML = `
      <div class="col-12">
        <div class="empty-state">
          <div class="empty-icon">🔍</div>
          <h3>Không tìm thấy tài liệu</h3>
        </div>
      </div>
    `;

    updateCount();

    return;

  }

  grid.innerHTML =
    docs.map(createCard).join("");

  bindCardEvents();

  Utils.initLazyLoad();

  Utils.initFadeUp();

  updateCount();

  toggleLoadMore();

}

function loadMoreCards() {

  const next =
    State.displayed.slice(
      State.currentCount,
      State.currentCount + State.pageSize
    );

  next.forEach(doc => {

    const wrapper =
      document.createElement("div");

    wrapper.innerHTML = createCard(doc);

    Els.grid()
      ?.appendChild(wrapper.firstElementChild);

  });

  State.currentCount += next.length;

  bindCardEvents();

  Utils.initFadeUp();

  Utils.initLazyLoad();

  toggleLoadMore();

}

function toggleLoadMore() {

  const remain =
    State.displayed.length -
    State.currentCount;

  if (remain > 0) {

    Els.loadMoreWrap()
      ?.classList.remove("d-none");

    Els.loadMoreBtn().innerHTML =
      `
      <i class="fas fa-plus me-2"></i>
      Xem thêm (${remain})
      `;

  } else {

    Els.loadMoreWrap()
      ?.classList.add("d-none");

  }

}

function updateCount() {

  if (!Els.docCount()) return;

  Els.docCount().textContent =
    `${State.displayed.length} tài liệu`;

}

/* ============================================================
   CARD
============================================================ */

function createCard(doc) {

  const fav =
    Utils.isFavorite(doc.id);

  return `
    <div class="col-lg-4 col-md-6 mb-4">

      <div
        class="doc-card fade-up"
        data-id="${doc.id}"
      >

        <div class="card-thumbnail">

          ${
            doc.thumbnail
              ? `
                <img
                  src="${Utils.escapeHtml(doc.thumbnail)}"
                  alt="${Utils.escapeHtml(doc.title)}"
                >
              `
              : `
                <div class="thumb-placeholder">
                  📄
                </div>
              `
          }

          <button
            class="fav-btn ${fav ? "active" : ""}"
            data-id="${doc.id}"
          >
            <i class="${
              fav ? "fas" : "far"
            } fa-heart"></i>
          </button>

        </div>

        <div class="card-body">

          <div class="card-subject">

            ${Utils.getSubjectIcon(doc.subject)}

            ${Utils.escapeHtml(
              doc.subject || "Khác"
            )}

          </div>

          <h3 class="card-title">

            ${Utils.escapeHtml(doc.title)}

          </h3>

          <p class="card-desc">

            ${Utils.escapeHtml(
              Utils.truncate(
                doc.description || "",
                90
              )
            )}

          </p>

          <div class="card-meta">

            <span>
              <i class="fas fa-eye"></i>
              ${Utils.formatNumber(
                doc.views || 0
              )}
            </span>

            <span>
              <i class="fas fa-download"></i>
              ${Utils.formatNumber(
                doc.downloads || 0
              )}
            </span>

            <span>
              <i class="fas fa-calendar"></i>
              ${doc.year || "N/A"}
            </span>

          </div>

          <div class="card-actions">

            <button
              class="btn btn-view btn-detail"
              data-id="${doc.id}"
            >
              Chi tiết
            </button>

            <a
              href="${
                Utils.escapeHtml(
                  doc.downloadUrl || "#"
                )
              }"
              target="_blank"
              class="btn btn-download"
            >
              Tải
            </a>

          </div>

        </div>

      </div>

    </div>
  `;
}

/* ============================================================
   CARD EVENTS
============================================================ */

function bindCardEvents() {

  document
    .querySelectorAll(".btn-detail")
    .forEach(btn => {

      btn.onclick = e => {

        e.stopPropagation();

        openDetailModal(
          btn.dataset.id
        );

      };

    });

  document
    .querySelectorAll(".fav-btn")
    .forEach(btn => {

      btn.onclick = e => {

        e.stopPropagation();

        const added =
          Utils.toggleFavorite(
            btn.dataset.id
          );

        btn.classList.toggle(
          "active"
        );

        btn.innerHTML = `
          <i class="${
            added ? "fas" : "far"
          } fa-heart"></i>
        `;

        Utils.showToast(
          added
            ? "Đã thêm yêu thích"
            : "Đã bỏ yêu thích",
          "success"
        );

      };

    });

  document
    .querySelectorAll(".doc-card")
    .forEach(card => {

      card.onclick = () => {

        openDetailModal(
          card.dataset.id
        );

      };

    });

}

/* ============================================================
   MODAL
============================================================ */

function openDetailModal(id) {

  const doc =
    State.allDocuments.find(
      d => String(d.id) === String(id)
    );

  if (!doc) return;

  const modal =
    document.getElementById(
      "detailModalContent"
    );

  modal.innerHTML = `
    <div class="modal-header detail-modal-header">

      <h4 class="modal-title">

        ${Utils.escapeHtml(doc.title)}

      </h4>

      <button
        type="button"
        class="btn-close btn-close-white"
        data-bs-dismiss="modal"
      ></button>

    </div>

    <div class="modal-body p-4">

      ${
        doc.thumbnail
          ? `
            <img
              src="${Utils.escapeHtml(doc.thumbnail)}"
              class="img-fluid rounded mb-4"
            >
          `
          : ""
      }

      <p>

        ${Utils.escapeHtml(
          doc.description || ""
        )}

      </p>

      <ul class="detail-info-list">

        <li>
          <span>Môn học</span>
          <span>
            ${Utils.escapeHtml(
              doc.subject || "N/A"
            )}
          </span>
        </li>

        <li>
          <span>Năm học</span>
          <span>
            ${Utils.escapeHtml(
              String(doc.year || "N/A")
            )}
          </span>
        </li>

        <li>
          <span>Lượt xem</span>
          <span>
            ${Utils.formatNumber(
              doc.views || 0
            )}
          </span>
        </li>

        <li>
          <span>Lượt tải</span>
          <span>
            ${Utils.formatNumber(
              doc.downloads || 0
            )}
          </span>
        </li>

        <li>
          <span>Ngày tạo</span>
          <span>
            ${Utils.formatDate(
              doc.createdAt
            )}
          </span>
        </li>

      </ul>

      <div class="mt-4 d-grid">

        <a
          href="${
            Utils.escapeHtml(
              doc.downloadUrl || "#"
            )
          }"
          target="_blank"
          class="btn btn-primary-gradient"
        >
          <i class="fas fa-download me-2"></i>
          Tải tài liệu
        </a>

      </div>

    </div>
  `;

  const bsModal =
    bootstrap.Modal.getOrCreateInstance(
      document.getElementById(
        "detailModal"
      )
    );

  bsModal.show();

}

/* ============================================================
   THEME
============================================================ */

function updateThemeIcon() {

  const btn =
    document.getElementById(
      "darkToggle"
    );

  if (!btn) return;

  const dark =
    Utils.getTheme() === "dark";

  btn.innerHTML = dark
    ? '<i class="fas fa-sun"></i>'
    : '<i class="fas fa-moon"></i>';

}