const nav = document.createElement("nav");
for (const [href, label] of [["index.html","🏠 Home"],["donate.html","🍱 Donate"],["find.html","🔍 Find food"],["impact.html","📊 Impact"],["about.html","💚 About"]]) {
  const a = document.createElement("a");
  a.href = href;
  a.textContent = label;
  if (location.pathname.endsWith(href) || (location.pathname === "/" && href === "index.html")) a.className = "on";
  nav.append(a);
}
document.body.prepend(nav);
