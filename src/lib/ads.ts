import { analyticsChoice } from "./analytics";
import { isNative } from "./native";

// Google AdMob, in the Android app only:
//  - a banner at the bottom of the home page, never in the editor or the flipbook
//  - a full-screen ad AFTER a PDF, a book or a print is finished, a few times a day at most
// Debug builds always show Google's test ads. Never tap your own live ads: it can close the AdMob account.
const BANNER = "ca-app-pub-9782646279399292/7734971310";
const FULL_SCREEN = "ca-app-pub-9782646279399292/7037179346";
const TEST_BANNER = "ca-app-pub-3940256099942544/9214589741";
const TEST_FULL_SCREEN = "ca-app-pub-3940256099942544/1033173712";
const PER_DAY = 3;
const GAP_MINUTES = 10;

const testing = () => (window as unknown as { Capacitor?: { DEBUG?: boolean } }).Capacitor?.DEBUG === true;
const plugin = () => import("@capacitor-community/admob");

let ready: Promise<boolean> | null = null;
// Asks for consent where the law needs it (the message is made in AdMob → Privacy & messaging), then starts AdMob.
function start(): Promise<boolean> {
  ready ??= (async () => {
    const { AdMob, AdmobConsentStatus, MaxAdContentRating } = await plugin();
    let info = await AdMob.requestConsentInfo().catch(() => null);
    if (info?.isConsentFormAvailable && info.status === AdmobConsentStatus.REQUIRED) info = await AdMob.showConsentForm().catch(() => info);
    // No answer from Google means no ads. This also happens until the consent message exists in AdMob → Privacy & messaging.
    if (!info?.canRequestAds && !testing()) return false;
    // the app is for ages 13 and up, so only ads suitable for a general audience with parental guidance
    await AdMob.initialize({ maxAdContentRating: MaxAdContentRating.ParentalGuidance });
    return true;
  })().catch(() => false);
  return ready.then((ok) => {
    if (!ok) ready = null; // offline or refused: look again next time
    return ok;
  });
}

const setSpace = (px: number) => document.documentElement.style.setProperty("--ad-space", `${px}px`);
let wanted = false;
let listening = false;

export async function showBanner() {
  // one question at a time: the usage statistics bar sits in the same place
  if (!isNative() || analyticsChoice() === null) return;
  wanted = true;
  if (!(await start()) || !wanted) return;
  const { AdMob, BannerAdPluginEvents, BannerAdPosition, BannerAdSize } = await plugin();
  if (!listening) {
    listening = true;
    await AdMob.addListener(BannerAdPluginEvents.SizeChanged, (s) => setSpace(wanted ? s.height : 0));
    await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => setSpace(0));
  }
  await AdMob.showBanner({ adId: testing() ? TEST_BANNER : BANNER, adSize: BannerAdSize.ADAPTIVE_BANNER, position: BannerAdPosition.BOTTOM_CENTER, margin: 0 }).catch(() => undefined);
  if (!wanted) await hideBanner(); // the person left the page while it was loading
}

export async function hideBanner() {
  wanted = false;
  if (!isNative()) return;
  setSpace(0);
  if (!listening) return;
  await (await plugin()).AdMob.removeBanner().catch(() => undefined);
}

// ---- full-screen ad ----
const SEEN = "patchlet.ads.seen";
const seenToday = (): number[] => {
  try {
    const start = new Date().setHours(0, 0, 0, 0);
    return (JSON.parse(localStorage.getItem(SEEN) ?? "[]") as number[]).filter((t) => t >= start);
  } catch {
    return [];
  }
};
const allowed = () => {
  const s = seenToday();
  return s.length < PER_DAY && Date.now() - (s[s.length - 1] ?? 0) > GAP_MINUTES * 60_000;
};

let loaded = false;
// called when a save starts, so the ad is ready by the time it is finished
export async function prepareAd() {
  if (!isNative() || loaded || analyticsChoice() === null || !allowed() || !(await start())) return;
  const { AdMob } = await plugin();
  loaded = await AdMob.prepareInterstitial({ adId: testing() ? TEST_FULL_SCREEN : FULL_SCREEN }).then(
    () => true,
    () => false,
  );
}

// called when the file is saved. If no ad is ready, nothing happens: a save never waits for an ad.
export async function finishedAd() {
  if (!isNative() || !loaded || !allowed()) return;
  loaded = false;
  try {
    localStorage.setItem(SEEN, JSON.stringify([...seenToday(), Date.now()]));
  } catch {}
  await new Promise((r) => setTimeout(r, 900)); // let them see that it was saved first
  await (await plugin()).AdMob.showInterstitial().catch(() => undefined);
}

// ---- "Ad choices" in Profile, only where the law asks for it ----
export async function adChoicesNeeded(): Promise<boolean> {
  if (!isNative()) return false;
  const { AdMob } = await plugin();
  const info = await AdMob.requestConsentInfo().catch(() => null);
  return info?.privacyOptionsRequirementStatus === ("REQUIRED" as string);
}
export const openAdChoices = async () => (await plugin()).AdMob.showPrivacyOptionsForm().catch(() => undefined);
