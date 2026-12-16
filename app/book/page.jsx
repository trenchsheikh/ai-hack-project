import { redirect } from "next/navigation";

// Keep previously shared /book links working without rendering an intermediate page.
export default function Book() {
  redirect("https://cal.com/sami-tahir-6cdlcy/30min");
}
