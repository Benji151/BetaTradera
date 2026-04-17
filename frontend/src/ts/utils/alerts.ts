import Swal from "sweetalert2";

export const showAlert = (
  icon: "success" | "error" | "warning" | "info",
  title: string,
  text?: string,
) => Swal.fire({ icon, title, text });

export const showAlertHtml = (
  icon: "success" | "error" | "warning" | "info",
  title: string,
  html: string,
) => Swal.fire({ icon, title, html });
