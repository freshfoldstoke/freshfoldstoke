import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy text-white/80">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <p className="text-lg font-bold text-white">
            FreshFold<span className="text-teal">.</span>
          </p>
          <p className="mt-2 max-w-xs text-sm text-white/60">
            Premium laundry &amp; fold, collected and delivered across Stoke.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/60">
            <li>
              <Link href="/services" className="hover:text-teal">
                Services
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-teal">
                Pricing
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="hover:text-teal">
                How It Works
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Company</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/60">
            <li>
              <Link href="/about" className="hover:text-teal">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/commercial" className="hover:text-teal">
                Commercial
              </Link>
            </li>
            <li>
              <Link href="/faqs" className="hover:text-teal">
                FAQs
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Contact</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/60">
            <li>
              <Link href="/contact" className="hover:text-teal">
                Get in touch
              </Link>
            </li>
            <li>Stoke-on-Trent, UK</li>
            <li>Mon–Sat, 7am–7pm</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        © FreshFold Stoke. All rights reserved.
      </div>
    </footer>
  );
}
