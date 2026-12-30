import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact us — Patchlet",
  description: "Send the Patchlet team a question, an idea or a problem you found.",
  alternates: { canonical: "/contact/" },
};

export default function Contact() {
  return (
    <main className="legal">
      <Link href="/" className="btn">
        ‹ Back
      </Link>
      <h1>Contact us</h1>
      <p>Have a question, an idea or a problem? Send us a message and we will reply by email.</p>
      <ContactForm />
      <p>
        You can also email us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. See our <Link href="/privacy/">privacy policy</Link> for how we handle what you send.
      </p>
    </main>
  );
}
