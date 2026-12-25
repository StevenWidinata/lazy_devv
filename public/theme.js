// Apply the saved or system theme before first paint, so there is no flash.
(function () {
  var theme;
  try {
    theme = JSON.parse(localStorage.getItem("theme"));
  } catch (e) {}
  if (theme !== "dark" && theme !== "light") {
    theme = matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  }
  var root = document.documentElement;
  root.classList.remove("theme-dark", "theme-light");
  root.classList.add("theme-" + theme);
  document
    .querySelector('meta[name="theme-color"]')
    .setAttribute("content", theme === "dark" ? "#141415" : "#fafafa");
})();
