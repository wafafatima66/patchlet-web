import Link from "next/link";

export const metadata = { title: "Privacy policy — Patchlet" };

// Replace CONTACT_EMAIL and the date before you publish to the Play Store.
const CONTACT_EMAIL = "awhs.family@gmail.com";
const UPDATED = "30 December 2026";

export default function Privacy() {
  return (
    <main className="legal">
      <Link href="/" className="btn">
        ‹ Back
      </Link>
      <h1>Privacy policy</h1>
      <p>
        <em>Last updated: {UPDATED}</em>
      </p>
      <p>
        Patchlet (“the app”) is a scrapbook journal. This page explains what information the app uses and why. We keep it short and plain.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <b>Account details:</b> your name and email address, and a password (stored securely by Google Firebase Authentication; we never see your password).
        </li>
        <li>
          <b>Your scrapbook pages:</b> when you are signed in, each page you make is saved to your account as a single picture, so you can see it on your other devices. The photos you add to a page are not uploaded; they stay on the device you used. Your optional profile photo is saved on your account.
        </li>
        <li>
          <b>Streaks and downloads:</b> the dates you made a page and how many, and the date, kind and number of pages each time you save, print or share. They are linked to your account, so you can see them on all your devices and we can see how Patchlet is used.
        </li>
        <li>
          <b>Your nickname:</b> only if you join the leaderboard. See “Leaderboard” below.
        </li>
        <li>
          <b>Messages:</b> what you send us with the contact form, with your app version and kind of phone, and your account if you are signed in.
        </li>
        <li>
          <b>Usage statistics (only if you allow them):</b> in the Android app, if you tap “Allow”, Google Analytics for Firebase records how the app is used: app opens, which tools, layouts and exports are used, your device model, Android version, language and approximate country, and a random app instance ID. See “Usage statistics” below.
        </li>
        <li>
          <b>Advertising data:</b> in the Android app, Google AdMob may use your device’s advertising ID and approximate location. See “Ads” below.
        </li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To sign you in and keep your pages backed up so you can restore them on a new phone.</li>
        <li>To show your streak and send the daily reminder you can switch off in Profile.</li>
        <li>We do not sell your personal information.</li>
      </ul>

      <h2>Where it is stored</h2>
      <p>
        Your pages and photos are kept on your device. When you are signed in, your name, email, profile photo, a picture of each page, your streak and your downloads are also kept on our own server. Your email and password for logging in are handled by Google Firebase Authentication. Journals saved with older versions of the app may also still be in Google Cloud Firestore until we have finished moving them. Only you can open your pages in the app. These servers may be outside your country.
      </p>

      <h2>Leaderboard</h2>
      <p>
        The leaderboard shows the longest streaks. You are only on it if you choose to join, and then other signed-in people see your nickname and your number of days, nothing else. Choose a nickname that doesn’t say who you are. You can leave at any time and disappear from it at once. We may hide nicknames that are rude or show personal details.
      </p>

      <h2>Photos and permissions</h2>
      <p>
        The app asks to read a photo only when you choose one to add to a page or use as your profile picture. It asks permission to show notifications only for streak reminders.
      </p>

      <h2>Usage statistics in the app</h2>
      <p>
        The first time you open the Android app we ask whether you want to share usage statistics. Until you tap “Allow”, nothing is collected. If you allow it, we use Google Analytics for Firebase to count things like how often the app is opened and which tools, page layouts and save options are used, so we can fix what is confusing and build what people use. We never send your name, email address, photos, or anything written on your pages, and these statistics are not linked to your account. They are tied to a random ID that Firebase creates for the app on your phone. We do not read your device’s advertising ID for this. You can switch statistics off or on at any time in <b>Profile → Share usage statistics</b>. Google keeps the statistics for a limited time, up to 14 months.
      </p>

      <h2>Website analytics</h2>
      <p>
        Our website uses Google Analytics to count visits and to see which links bring people to us (for example Instagram or a search). It records things like the page you opened, your approximate location, your device type and the site you came from. It does not collect your name or email address. Analytics cookies are only switched on if you tap “Allow” on the notice; you can say “No thanks” and the site works the same. The Android app has its own, optional setting described above.
      </p>

      <h2>Ads</h2>
      <p>
        The Android app shows ads from Google AdMob: a banner on the home page, and sometimes a full-screen ad after you save a PDF or print. There are no ads in the editor or on this website. AdMob may use your device’s advertising ID, approximate location and how you interact with ads to show, limit and measure them. We never give AdMob your name, email, pages or photos. Where the law requires it, you are asked for consent first, and you can change your answer in <b>Profile → Ad choices</b>. You can also reset or delete your advertising ID in your Android settings. <a href="https://policies.google.com/technologies/partner-sites">How Google uses data from apps that use its services</a>.
      </p>

      <h2>Children</h2>
      <p>The app is not directed to children under 13, and we do not knowingly collect information from them.</p>

      <h2>Deleting your data</h2>
      <p>
        You can delete your account and all saved pages and photos at any time in the app: <b>Profile → Delete my account</b>. Step-by-step instructions are on our <Link href="/delete-account/">delete account page</Link>. You can also email us at {CONTACT_EMAIL} and we will delete it for you.
      </p>

      <h2>Contact</h2>
      <p>
        Questions? Use our <Link href="/contact/">contact form</Link> or email {CONTACT_EMAIL}. The contact form sends us the name, email address and message you type, so that we can answer you. It also sends the kind of device and, in the app, its version, which helps us fix problems. You don’t need an account to use it.
      </p>
    </main>
  );
}
