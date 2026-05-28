/**
 * ============================================================
 * StudyNotes - App.js
 * ============================================================
 */

const AppConfig = {
  appName: "StudyNotes",
  version: "1.0.0",
  apiEndpoint: "https://65a7f92094c2c5762da7e532.mockapi.io/api/v1"
};

$(document).ready(function () {

  console.log(`${AppConfig.appName} v${AppConfig.version} đã sẵn sàng.`);

  // Bootstrap Tooltips
  const tooltipTriggerList = [].slice.call(
    document.querySelectorAll('[data-bs-toggle="tooltip"]')
  );

  tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
  });

  // Navbar scroll effect
  $(window).on("scroll", function () {

    if ($(this).scrollTop() > 50) {

      $(".navbar")
        .addClass("shadow-sm bg-white");

    } else {

      $(".navbar")
        .removeClass("shadow-sm bg-white");

    }

  });

});