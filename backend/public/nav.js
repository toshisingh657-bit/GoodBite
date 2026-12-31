const page = location.pathname.split("/").pop().replace(".html", "") || "index";
document.body.dataset.page = page;
const nav = document.createElement("nav");
for (const [id, label] of [["index","🏠 Home"],["donate","🍱 Donate"],["find","🔍 Find food"],["reviews","⭐ Reviews"],["impact","📊 Impact"],["about","💚 About"]]) {
  const a = document.createElement("a");
  a.href = id + ".html";
  a.textContent = label;
  if (id === page) a.className = "on";
  nav.append(a);
}
document.body.prepend(nav);
const footer = document.createElement("footer");
footer.textContent = "GoodBite 💚 Share food, not waste.";
document.body.append(footer);