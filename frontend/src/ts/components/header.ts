

export const buildHeader = () => {
  const header = document.getElementById("header");
  const headerContainer = document.createElement("div");
  headerContainer.className = "header-container";
  header?.appendChild(headerContainer);

  const headerlogocontainer = document.createElement("div");
  headerlogocontainer.className = "header-logo-container";
  const headerLogo = document.createElement("div");
  headerLogo.className = "header-logo";
   headerLogo.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 24 24">
  <path d="M1 21l1-1 6-6 2 2-6 6-1 1H1zm13.7-13.3l-2.4 2.4-2-2 2.4-2.4c.4-.4 1-.4 1.4 0l.6.6c.4.4.4 1 0 1.4zM15 5l4 4-2 2-4-4 2-2z"/>
</svg>`;
  const headerTitle = document.createElement("span");
  headerTitle.className = "header-title";
  headerTitle.textContent = "BETATRADERA";

  const headerBtnContainer = document.createElement("div");
  headerBtnContainer.className = "header-btn-container";

  const loginBtn = document.createElement("button");
  loginBtn.className = "header-btn";
  loginBtn.textContent = "Logga in";
    loginBtn.addEventListener("click", () => {
    window.location.href = "/login.html";
  });
  const registerBtn = document.createElement("button");
  registerBtn.className = "header-btn";
  registerBtn.textContent = "Registrera";
  registerBtn.addEventListener("click", () => {
    window.location.href = "/register.html";
  });


  headerBtnContainer.append(loginBtn, registerBtn);
  headerlogocontainer.append(headerLogo, headerTitle);
  headerContainer.append(headerlogocontainer, headerBtnContainer);

  return header;
};