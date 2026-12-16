import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CloScam",
    short_name: "CloScam",
    description:
      "Scammers rush you. Practise the pause on ten fake mobile money scams. Nothing real is sent.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f0e6",
    theme_color: "#2b45e8",
    lang: "en",
  };
}
