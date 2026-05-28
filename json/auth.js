/**
 * ============================================================
 * StudyNotes - auth.js (FULL CLEAN VERSION)
 * ============================================================
 */

$(document).ready(function () {

  /* ============================================================
     LOGIN
  ============================================================ */

  $("#loginForm").on("submit", function (e) {

    e.preventDefault();

    const username =
      $("#username").val().trim();

    const password =
      $("#password").val().trim();

    if (!username || !password) {

      Utils.showToast(
        "Vui lòng nhập đầy đủ tài khoản và mật khẩu",
        "warning"
      );

      return;

    }

    // Demo account
    if (
      username === "admin" &&
      password === "123456"
    ) {

      const userData = {
        username: username,
        role: "admin",
        loginAt: new Date().toISOString()
      };

      localStorage.setItem(
        "userSession",
        JSON.stringify(userData)
      );

      Utils.showToast(
        "Đăng nhập thành công!",
        "success"
      );

      setTimeout(() => {

        window.location.href =
          "admin.html";

      }, 1200);

    } else {

      Utils.showToast(
        "Sai tài khoản hoặc mật khẩu",
        "danger"
      );

    }

  });

  /* ============================================================
     ENTER KEY LOGIN
  ============================================================ */

  $("#username, #password").on(
    "keypress",
    function (e) {

      if (e.key === "Enter") {

        $("#loginForm").submit();

      }

    }
  );

});

/* ============================================================
   CHECK ADMIN AUTH
============================================================ */

window.checkAdminAuth = function () {

  try {

    const session = JSON.parse(
      localStorage.getItem("userSession")
    );

    if (
      !session ||
      session.role !== "admin"
    ) {

      Utils.showToast(
        "Bạn không có quyền truy cập",
        "danger"
      );

      setTimeout(() => {

        window.location.href =
          "login.html";

      }, 1200);

      return false;

    }

    return true;

  } catch (err) {

    console.error(err);

    localStorage.removeItem(
      "userSession"
    );

    window.location.href =
      "login.html";

    return false;

  }

};

/* ============================================================
   LOGOUT
============================================================ */

window.logout = function () {

  Utils.showToast(
    "Đăng xuất thành công",
    "info"
  );

  localStorage.removeItem(
    "userSession"
  );

  setTimeout(() => {

    window.location.href =
      "index.html";

  }, 800);

};

/* ============================================================
   GET CURRENT USER
============================================================ */

window.getCurrentUser = function () {

  try {

    return JSON.parse(
      localStorage.getItem("userSession")
    );

  } catch {

    return null;

  }

};

/* ============================================================
   CHECK LOGIN
============================================================ */

window.isLoggedIn = function () {

  return !!localStorage.getItem(
    "userSession"
  );

};