// Keep the citation control usable even when a third-party script is unavailable.
document.querySelectorAll("button.bibtex").forEach((button) => {
  const citation = document.getElementById(button.getAttribute("aria-controls"));
  button.addEventListener("click", () => {
    button.closest("[data-topics]").querySelector(".abstract.hidden.open")?.classList.remove("open");
    citation.hidden = !citation.hidden;
    button.setAttribute("aria-expanded", String(!citation.hidden));
  });
});

$(document).ready(function () {
  // Leave author names visible without JavaScript, including for search engines.
  document.querySelectorAll("button.more-authors").forEach((button) => {
    const names = document.getElementById(button.getAttribute("aria-controls"));
    const label = button.textContent.trim();
    names.hidden = true;
    button.hidden = false;
    button.addEventListener("click", () => {
      names.hidden = !names.hidden;
      button.setAttribute("aria-expanded", String(!names.hidden));
      button.textContent = names.hidden ? label : "Show fewer authors";
    });
  });

  $("a.abstract").click(function () {
    const paper = this.closest("[data-topics]");
    paper.querySelector("button.bibtex[aria-expanded='true']")?.click();
    $(paper).find(".abstract.hidden").toggleClass("open");
  });
  $("a").removeClass("waves-effect waves-light");

  // bootstrap-toc
  if ($("#toc-sidebar").length) {
    // remove related publications years from the TOC
    $(".publications h2").each(function () {
      $(this).attr("data-toc-skip", "");
    });
    var navSelector = "#toc-sidebar";
    var $myNav = $(navSelector);
    Toc.init($myNav);
    $("body").scrollspy({
      target: navSelector,
    });
  }

  // add css to jupyter notebooks
  const cssLink = document.createElement("link");
  cssLink.href = "../css/jupyter.css";
  cssLink.rel = "stylesheet";
  cssLink.type = "text/css";

  let theme = localStorage.getItem("theme");
  if (theme == null || theme == "null") {
    const userPref = window.matchMedia;
    if (userPref && userPref("(prefers-color-scheme: dark)").matches) {
      theme = "dark";
    }
  }

  $(".jupyter-notebook-iframe-container iframe").each(function () {
    $(this).contents().find("head").append(cssLink);

    if (theme == "dark") {
      $(this).bind("load", function () {
        $(this).contents().find("body").attr({
          "data-jp-theme-light": "false",
          "data-jp-theme-name": "JupyterLab Dark",
        });
      });
    }
  });
});
