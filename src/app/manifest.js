import { RESTAURANT_NAME } from "@/lib/brand";

// Lets staff install the back office on the iPad home screen ("Add to Home
// Screen"): opens full screen, straight to the counter. Guests keep using the
// table QR in the browser.
export default function manifest() {
  return {
    name: RESTAURANT_NAME,
    short_name: RESTAURANT_NAME,
    description: `${RESTAURANT_NAME} counter, orders and sales`,
    start_url: "/admin/order",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
