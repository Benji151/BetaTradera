import "./style/main.scss";
import { buildHeader } from "./ts/components/header";
buildHeader();
document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const userEmail = (document.getElementById("userEmail") as HTMLInputElement)
    .value;

  const userPassword = (
    document.getElementById("userPassword") as HTMLInputElement
  ).value;

  const response = await fetch("http://localhost:3000/login", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({ email: userEmail, password: userPassword }),
    credentials: "include",
  });

  if (response.status === 200) {
    const data = await response.json();
    sessionStorage.setItem("me", data.name);
    location.href = "/"; // Redirect to homepage
  }
});
