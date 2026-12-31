export default function TermsPage() {
  return (
    <div className="bg-paper text-ink">
      <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-vermilion">
          Legal · Updated December 2026
        </p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">
          Terms &amp; Conditions
        </h1>

        <div className="mt-8 space-y-6 rounded-sm border border-rule bg-surface p-6 text-sm leading-relaxed text-ink-muted sm:p-8">
          <section>
            <h2 className="font-display text-lg font-bold text-ink">
              1. Marketplace Accounts &amp; Roles
            </h2>
            <p className="mt-1.5">
              New accounts start with the Buyer role. Becoming a Seller requires
              submitting a Seller Application and receiving Admin approval.
              Accounts that violate platform rules may be suspended or blocked.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-ink">
              2. Digital Licensing
            </h2>
            <p className="mt-1.5">
              Purchasing an asset grants a non-exclusive license to use the
              files in personal or commercial projects according to the
              product&apos;s license tier. Reselling or redistributing the raw
              asset as a competing template is prohibited.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-ink">
              3. Seller Commission &amp; Approvals
            </h2>
            <p className="mt-1.5">
              All newly submitted digital products begin in Pending status and
              must pass Admin review. PixelMart retains a 10% platform
              commission on verified paid sales, with 90% credited to the
              Seller&apos;s net earnings.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-ink">
              4. Refund Policy
            </h2>
            <p className="mt-1.5">
              Because digital products are instantly downloadable after
              checkout, refunds are only issued when a file is demonstrably
              corrupted or materially different from its listing description.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
