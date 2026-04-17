import { showAlert, showAlertHtml } from "../utils/alerts";

const API_BASE = "http://localhost:3000";

function getInputById<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function validateAuctionForm(
  title: string,
  description: string,
  startingPrice: number,
  endsAt: string,
): string[] {
  const errors: string[] = [];
  if (!title) errors.push("Title is required");
  if (!description) errors.push("Description is required");
  if (!startingPrice) errors.push("Starting price is required");
  if (!endsAt) errors.push("End date is required");
  return errors;
}

export function initCreateAuctionHandler() {
  const createAuctionButton = document.getElementById("createAuctionBtn");
  if (!createAuctionButton) return;

  createAuctionButton.addEventListener("click", async (e) => {
    e.preventDefault();

    const loggedInUser = sessionStorage.getItem("me");

    const titleInput = getInputById<HTMLInputElement>("auctionTitle");
    const descriptionInput =
      getInputById<HTMLTextAreaElement>("auctionDescription");
    const priceInput = getInputById<HTMLInputElement>("auctionStartingPrice");
    const endsAtInput = getInputById<HTMLInputElement>("auctionEndsAt");

    if (!titleInput || !descriptionInput || !priceInput || !endsAtInput) return;

    if (!loggedInUser) {
      await showAlert(
        "warning",
        "Not logged in",
        "You must be logged in to create an auction.",
      );
      window.location.href = "/login.html";
      return;
    }

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const startingPrice = Number(priceInput.value);
    const endsAt = endsAtInput.value;

    const errors = validateAuctionForm(
      title,
      description,
      startingPrice,
      endsAt,
    );
    if (errors.length > 0) {
      await showAlertHtml("warning", "Fix the form", errors.join("<br>"));
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/auctions`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, startingPrice, endsAt }),
      });
      const data = await response.json();

      if (!response.ok) {
        await showAlert(
          "error",
          "Create auction failed",
          data.message ?? "Unknown error",
        );
        return;
      }

      await showAlert("success", "Auction created!", `Auction ID: ${data.id}`);
      window.location.href = "/index.html";
    } catch (error) {
      await showAlert("error", "Network error", String(error));
    }
  });
}
