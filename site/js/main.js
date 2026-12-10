async function loadPartials() {
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");

  if (header) {
    const res = await fetch("../templates/header.html");
    header.innerHTML = await res.text();
  }

  if (footer) {
    const res = await fetch("../templates/footer.html");
    footer.innerHTML = await res.text();
  }
}

loadPartials();