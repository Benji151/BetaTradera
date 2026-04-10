

export const buildHeader = () => {
  const header = document.getElementById("header");
  const headerContainer = document.createElement("div");
  headerContainer.className = "header-container";
  header?.appendChild(headerContainer);

  const headerLogo = document.createElement("div");
  headerLogo.className = "header-logo";
   headerLogo.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 24 24">
  <path d="M1 21l1-1 6-6 2 2-6 6-1 1H1zm13.7-13.3l-2.4 2.4-2-2 2.4-2.4c.4-.4 1-.4 1.4 0l.6.6c.4.4.4 1 0 1.4zM15 5l4 4-2 2-4-4 2-2z"/>
</svg>`;


  const headerTitle = document.createElement("span");
  headerTitle.className = "header-title";
  headerTitle.textContent = "BETATRADERA";

  headerContainer.append(headerLogo, headerTitle);

  return header;
};