/**
 * Community features (the server scam checker, community reports, the public
 * lookup API and API keys) are kept in the code but switched off by default.
 * Set CLOSCAM_COMMUNITY=on on the server to bring them back.
 */
export function communityOn(): boolean {
  return process.env.CLOSCAM_COMMUNITY === "on";
}

export function hiddenResponse(): Response {
  return Response.json({ error: "Not found" }, { status: 404 });
}
