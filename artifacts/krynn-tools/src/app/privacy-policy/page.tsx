
export default function PrivacyPolicy() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="mb-8 text-3xl sm:text-4xl font-extrabold text-[var(--color-foreground)]">Privacy Policy</h1>
      <div className="prose max-w-none text-[var(--color-muted-foreground)] space-y-6 leading-relaxed">
        <p className="text-sm"><strong>Last updated:</strong> July 25, 2026</p>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">1. Overview & Commitment to Privacy</h2>
        <p>
          Krynn Tools (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) operates <a href="https://www.krynntools.online" className="text-[var(--color-primary)] underline">https://www.krynntools.online</a>. We respect your privacy and are committed to protecting the personal data of our visitors. This Privacy Policy details how information is collected, used, disclosed, and safeguarded when you access our free online tools, articles, and services.
        </p>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">2. Client-Side Browser Processing Architecture</h2>
        <p>
          Unlike traditional web services that upload user documents to remote cloud servers for processing, Krynn Tools utilizes modern client-side execution technologies (HTML5 Canvas, JavaScript WebAssembly, and local Web APIs). 
        </p>
        <p>
          When you use our PDF tools, image compressors, code formatters, converters, or calculators, <strong>your files and data never leave your web browser</strong>. All computations take place locally inside your device memory sandbox. We do not transmit, inspect, store, or archive any content you process through our tools.
        </p>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">3. Google AdSense & Third-Party Advertising Disclosures</h2>
        <p>
          We partner with Google AdSense to display advertisements on our website. To ensure transparency, please review the following AdSense disclosures required by Google Publisher Policies:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-sm">
          <li>
            <strong>Third-Party Vendors:</strong> Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to Krynn Tools or other websites across the Internet.
          </li>
          <li>
            <strong>Advertising Cookies:</strong> Google&apos;s use of advertising cookies (such as the DART cookie) enables it and its partners to serve ads to users based on their visit to our site and/or other sites on the Internet.
          </li>
          <li>
            <strong>Opting Out of Personalized Advertising:</strong> Users may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] underline">Google Ads Settings</a>. Alternatively, users can opt out of a third-party vendor&apos;s use of cookies for personalized advertising by visiting <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] underline">www.aboutads.info</a> or <a href="https://optout.networkadvertising.org/" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] underline">Network Advertising Initiative</a>.
          </li>
        </ul>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">4. Log Files & Analytics Data</h2>
        <p>
          Like most standard website servers, Krynn Tools uses log files and privacy-focused analytics tools (such as Google Analytics 4 and Microsoft Clarity) to understand website usage patterns and optimize performance. Information collected includes:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-sm">
          <li>Internet Protocol (IP) addresses (anonymized where applicable)</li>
          <li>Browser type, operating system, and device screen dimensions</li>
          <li>Referring/exit pages and timestamp of page views</li>
          <li>Aggregated usage duration and clicked navigation links</li>
        </ul>
        <p>
          Log files and analytics metrics are not linked to any personally identifiable information.
        </p>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">5. Cookies and Web Beacons</h2>
        <p>
          Cookies are small text files stored on your device by your web browser. We use cookies to remember user preferences (such as dark/light mode preference) and to serve functional website features.
        </p>
        <p>
          You can choose to disable cookies through your individual browser options. Detailed information about cookie management with specific web browsers can be found at the browsers&apos; respective websites or in our <a href="/cookie-policy" className="text-[var(--color-primary)] underline">Cookie Policy</a>.
        </p>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">6. California Consumer Privacy Act (CCPA) Privacy Rights</h2>
        <p>
          Under the CCPA, California consumers have the right to request that a business disclose what personal data it collects, request deletion of personal data, and request that personal data not be sold. Krynn Tools does not sell any personal data of its users.
        </p>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">7. General Data Protection Regulation (GDPR) Rights</h2>
        <p>
          Every user located within the European Economic Area (EEA) is entitled to:
        </p>
        <ul className="list-disc pl-6 space-y-1 text-sm">
          <li><strong>Right of Access:</strong> Request copies of your personal data.</li>
          <li><strong>Right to Rectification:</strong> Request correction of inaccurate information.</li>
          <li><strong>Right to Erasure:</strong> Request erasure of personal data held under certain conditions.</li>
          <li><strong>Right to Object:</strong> Object to processing of your personal data.</li>
        </ul>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">8. Children&apos;s Information</h2>
        <p>
          Another priority is adding protection for children while using the internet. Krynn Tools does not knowingly collect any Personal Identifiable Information from children under the age of 13.
        </p>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">9. Changes to This Privacy Policy</h2>
        <p>
          We may update our Privacy Policy periodically. Any updates will be posted directly on this page with an updated modification date.
        </p>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">10. Contact Us</h2>
        <p>
          If you have questions or require more information about our Privacy Policy, please contact us via email at <a href="mailto:contact@krynntools.online" className="text-[var(--color-primary)] underline">contact@krynntools.online</a> or visit our <a href="/contact" className="text-[var(--color-primary)] underline">Contact Us page</a>.
        </p>
      </div>
    </div>
  );
}

