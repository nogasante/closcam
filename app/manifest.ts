import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CloScam",
    short_name: "CloScam",
    description:
      "A game that trains you to spot mobile money scams. Ten levels of fake scams, nothing real is sent.",
    start_url: "/",
    display: "standalone",
    background_color: "#f2f6f5",
    theme_color: "#0f5257",
    lang: "en",
  };
}
