import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "競艇データ予想",
    short_name: "競艇予想",
    description: "公開データに基づく競艇(ボートレース)の統計的予想・的中率トラッキング",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2563eb",
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png" },
    ],
  };
}
