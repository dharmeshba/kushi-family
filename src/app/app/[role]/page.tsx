import Phone from "@/screens/Phone";
import html from "@/screens/home.markup";
import "../../tracker.css";

export const generateStaticParams = () => [{ role: "husband" }, { role: "wife" }];

/** His phone or hers. The same screens; home.js reads the address and asks the server who this is. */
export default function Tracker() {
  return <Phone html={html} screens="home" />;
}
