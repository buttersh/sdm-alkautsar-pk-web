const SOCIAL_PLATFORMS = [
  { key: "instagram", label: "Instagram", match: /instagram\.com/i },
  { key: "youtube", label: "YouTube", match: /(youtube\.com|youtu\.be)/i },
  { key: "tiktok", label: "TikTok", match: /tiktok\.com/i },
  { key: "facebook", label: "Facebook", match: /(facebook\.com|fb\.com)/i },
  { key: "spotify", label: "Spotify", match: /spotify\.com/i },
  { key: "linktree", label: "Linktree", match: /linktr\.ee/i },
];

export function detectSocialPlatform(url = "") {
  return SOCIAL_PLATFORMS.find((p) => p.match.test(url)) || null;
}

export function splitTautan(items = []) {
  const socialLinks = [];
  const orgLinks = [];

  for (const item of items) {
    const platform = detectSocialPlatform(item.url);
    if (platform) {
      socialLinks.push({ ...item, platform: platform.key, shortLabel: platform.label });
    } else {
      orgLinks.push(item);
    }
  }

  return { socialLinks, orgLinks };
}
