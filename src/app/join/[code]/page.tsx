import type { Metadata } from "next";
import Phone from "@/screens/Phone";
import html from "@/screens/home.markup";
import "../../tracker.css";

// The address holds her one-time code, so it must not leak to other sites or search engines.
export const metadata: Metadata = { robots: { index: false }, referrer: "no-referrer" };

export default function Join() {
  return <Phone html={html} screens="home" />;
}
