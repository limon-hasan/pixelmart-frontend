export default function PrivacyPolicyPage() {
  return (
    <div className="bg-paper text-ink">
      <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-vermilion">
          Legal · Updated December 2026
        </p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">
          Privacy Policy
        </h1>

        <div className="mt-8 space-y-6 rounded-sm border border-rule bg-surface p-6 text-sm leading-relaxed text-ink-muted sm:p-8">
          <section>
            <h2 className="font-display text-lg font-bold text-ink">
              1. Information We Collect
            </h2>
            <p className="mt-1.5">
              We collect account registration details (name, email, profile
              photo), seller store details when you apply to sell, and order
              transaction metadata required to fulfill digital downloads.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-ink">
              2. Payments &amp; Sensitive Data
            </h2>
            <p className="mt-1.5">
              All card payments are processed directly by Stripe. PixelMart
              never stores raw credit card numbers or sensitive banking
              credentials on our servers.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-ink">
              3. Private Asset Delivery &amp; Security
            </h2>
            <p className="mt-1.5">
              Uploaded digital assets are stored in private cloud storage and
              delivered exclusively via short-lived signed URLs to verified
              buyers after payment confirmation.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-ink">
              4. Contact
            </h2>
            <p className="mt-1.5">
              For account deletion or privacy requests, email{" "}
              <span className="font-mono text-ink">support@pixelmart.dev</span>.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
