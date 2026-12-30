// Gem et ufærdigt link → en tom adresse er tilladt, så du kan fortsætte senere.
// Skriver du en adresse, tjekker vi formatet. Vi undersøger ikke, om siden findes.
export function isValidDestinationUrl(value) {
  const url = value.trim();
  if (!url) return true;
  if (/[\s\\]/.test(url)) return false;
  if (/^(\/(?!\/)|#)/.test(url)) return true;
  return /^https?:\/\/[^/?#]/i.test(url) && URL.canParse(url);
}
