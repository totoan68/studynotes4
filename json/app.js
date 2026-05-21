const API_URL =
  "https://6a0eb2321736097c360a5166.mockapi.io/api/v1/documents";

/* =========================
   HIỆN THÔNG BÁO
========================= */

function showToast(message, type = "success") {

  const toast = document.createElement("div");

  toast.className = `custom-toast ${type}`;

  toast.innerHTML = `

    <div class="toast-content">

      <i class="fa-solid ${
        type === "success"
          ? "fa-circle-check"
          : "fa-circle-xmark"
      }"></i>

      <span>${message}</span>

    </div>

  `;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("show");
  }, 100);

  setTimeout(() => {

    toast.classList.remove("show");

    setTimeout(() => {
      toast.remove();
    }, 300);

  }, 2500);

}

/* =========================
   HANDLE RESPONSE
========================= */

function handleResponse(response, errorMessage) {

  if (!response.ok) {

    showToast(errorMessage, "error");

    throw new Error(errorMessage);

  }

  return response.json();

}

/* =========================
   GET DOCUMENTS
========================= */

function getDocuments() {

  return fetch(API_URL)

    .then(function (response) {

      return handleResponse(
        response,
        "Không thể lấy danh sách tài liệu"
      );

    })

    .catch(function (error) {

      console.error("Lỗi:", error);

    });

}

/* =========================
   ADD DOCUMENT
========================= */

function addDocument(data) {

  return fetch(API_URL, {

    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify(data),

  })

    .then(function (response) {

      return handleResponse(
        response,
        "Upload tài liệu thất bại"
      );

    })

    .then(function (data) {

      showToast("Upload tài liệu thành công!");

      return data;

    })

    .catch(function (error) {

      console.error(error);

    });

}

/* =========================
   UPDATE DOCUMENT
========================= */

function updateDocument(id, data) {

  return fetch(`${API_URL}/${id}`, {

    method: "PUT",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify(data),

  })

    .then(function (response) {

      return handleResponse(
        response,
        "Không thể cập nhật tài liệu"
      );

    })

    .then(function (data) {

      showToast("Cập nhật thành công!");

      return data;

    })

    .catch(function (error) {

      console.error(error);

    });

}

/* =========================
   DELETE DOCUMENT
========================= */

function deleteDocument(id) {

  return fetch(`${API_URL}/${id}`, {

    method: "DELETE"

  })

    .then(function (response) {

      return handleResponse(
        response,
        "Không thể xóa tài liệu"
      );

    })

    .then(function (data) {

      showToast("Đã xóa tài liệu!");

      return data;

    })

    .catch(function (error) {

      console.error(error);

    });

}