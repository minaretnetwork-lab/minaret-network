import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Delete your Minaret Network account",
  description: "How to delete your Minaret Network website account and request deletion of associated personal data.",
};

export default function DeleteAccountPage() {
  return (
    <main className="bg-[#fbfaf6] dark:bg-gray-950 py-12 sm:py-16">
      <article className="mx-auto max-w-2xl px-4 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-500">Privacy and account controls</p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-slate-950 dark:text-white">Delete your Minaret Network account</h1>
        <p className="mt-4 text-sm leading-7 text-slate-700 dark:text-slate-300">
          The Minaret Network iOS and Android apps can be used without an account. If you created a website account, including through the Add a business link in an app, you can request its deletion and deletion of associated personal data without reinstalling the app.
        </p>

        <section aria-labelledby="delete-steps" className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-5 sm:p-6">
          <h2 id="delete-steps" className="font-serif text-xl font-semibold text-slate-950 dark:text-white">Delete your website account</h2>
          <ol className="mt-4 list-decimal pl-5 space-y-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
            <li>Open My Profile and sign in to your Minaret Network website account if prompted.</li>
            <li>Scroll to the <strong>Delete account</strong> section.</li>
            <li>Type <strong>DELETE</strong> in the confirmation field and select <strong>Delete my account</strong>.</li>
          </ol>
          <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-300">
            This is permanent account deletion, not a pause or deactivation. The website deletion process removes the account record, associated professional listings, service requests, recommendations, and related conversations and messages. You will be signed out.
          </p>
          <Link href="/dashboard/profile" className="mt-5 inline-flex items-center justify-center rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
            Open My Profile to delete account
          </Link>
        </section>

        <section aria-labelledby="delete-support" className="mt-8 space-y-3">
          <h2 id="delete-support" className="font-serif text-xl font-semibold text-slate-950 dark:text-white">Request deletion by email</h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
            If you cannot sign in, would like help deleting your account, or wish to request deletion of other associated personal data (such as uploaded files), email our Privacy Officer at <a className="text-emerald-700 dark:text-emerald-400 underline underline-offset-2" href="mailto:salam@minaretnetwork.ca?subject=Minaret%20Network%20account%20deletion">salam@minaretnetwork.ca</a>. Include the email address associated with your account and explain that you wish to delete the account and its associated personal data. We may need to verify your identity before processing the request. Never send your password.
          </p>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
            Some records may need to be retained for legitimate security, fraud-prevention or legal obligations, such as required payment records. Please see our <Link href="/privacy#s10" className="text-emerald-700 dark:text-emerald-400 underline underline-offset-2">data retention policy</Link> for details and contact the Privacy Officer with any questions about records relating to your account.
          </p>
        </section>

        <section aria-labelledby="native-data" className="mt-8 space-y-3">
          <h2 id="native-data" className="font-serif text-xl font-semibold text-slate-950 dark:text-white">Native app preferences</h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
            If you only browsed the native app, there is no Minaret app account to delete. You can restore hidden listings in the app menu and revoke location permission in device settings. For access, correction or deletion requests about any personal data we control, use the contact above. Read the <Link href="/privacy#native-apps" className="text-emerald-700 dark:text-emerald-400 underline underline-offset-2">mobile app privacy supplement</Link> for more information.
          </p>
        </section>
      </article>
    </main>
  );
}
