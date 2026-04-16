import "./style/main.scss";
import { buildHeader } from "./ts/components/header";
buildHeader();

document
  .getElementById("registerForm")
  ?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const userName = (document.getElementById("userName") as HTMLInputElement)
      .value;
    const userEmail = (document.getElementById("userEmail") as HTMLInputElement)
      .value;
    const userPassword = (
      document.getElementById("userPassword") as HTMLInputElement
    ).value;

    const response = await fetch("http://localhost:3000/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        username: userName,
        email: userEmail,
        password: userPassword,
      }),
      credentials: "include",
    });

    if (response.status === 201) {
      location.href = "/login.html"; // redirect till login sidan
    }
  });
