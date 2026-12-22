/*
 * Design: The Stationery Atelier
 * Newsletter: Email capture with elegant styling.
 * Charcoal background, gold accents, warm invitation.
 *
 * Posts to /api/subscribe, which creates/updates a Shopify customer and
 * subscribes them to email marketing. Success shows only once Shopify confirms
 * the save; on failure the typed email is kept so the visitor can retry.
 */
import { useId } from "react";
import { motion } from "framer-motion";
import { useFetcher } from "react-router";
import { useInView } from "@/hooks/useInView";

export default function Newsletter() {
  const { ref, inView } = useInView({ threshold: 0.2 });
  const fetcher = useFetcher();
  const emailId = useId();
  const data = fetcher.data as { ok: boolean } | undefined;
  const submitting = fetcher.state !== "idle";
  const succeeded = data?.ok === true;
  const failed = data?.ok === false;

  return (
    <section className="py-20 lg:py-24 bg-[#2D2D2D] relative overflow-hidden" ref={ref}>
      {/* Subtle pattern overlay */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23C9A96E' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div className="container relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-xl mx-auto text-center"
        >
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-[#C9A96E] to-transparent mx-auto mb-8" />
          <h2 className="font-serif font-medium text-3xl md:text-4xl text-white mb-4">
            Stay in Touch
          </h2>
          <p className="font-sans font-light text-white/60 mb-2 text-lg">
            Subscribe to receive a{" "}
            <span className="text-[#C9A96E] font-medium">10% off</span> coupon.
          </p>
          <p className="font-sans font-light text-white/40 mb-8 text-sm">
            Thoughtfully curated collections and delightful updates worth opening.
          </p>

          {succeeded ? (
            <p
              role="status"
              className="font-serif text-xl text-[#C9A96E] py-4"
            >
              You&rsquo;re on the list. Welcome to The Winsome Life.
            </p>
          ) : (
            <fetcher.Form
              method="post"
              action="/api/subscribe"
              className="flex flex-col sm:flex-row gap-3"
            >
              {/* Honeypot (hidden from people and screen readers) */}
              <div aria-hidden className="absolute -left-[9999px] w-px h-px overflow-hidden">
                <label>
                  Website
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              <label htmlFor={emailId} className="sr-only">
                Email address
              </label>
              <input
                id={emailId}
                type="email"
                name="email"
                placeholder="Your email address"
                required
                autoComplete="email"
                className="font-sans flex-1 px-5 py-3.5 bg-white/10 border border-[#C9A96E]/30 text-white placeholder:text-white/40 text-sm tracking-wide focus:outline-none focus:border-[#C9A96E] transition-colors duration-300"
              />
              <button
                type="submit"
                disabled={submitting}
                className="font-sans font-medium px-8 py-3.5 bg-[#C9A96E] text-white text-sm tracking-[0.15em] uppercase hover:bg-[#b8964f] transition-colors duration-400 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? "Subscribing…" : "Subscribe"}
              </button>
            </fetcher.Form>
          )}

          {failed ? (
            <p role="alert" className="font-sans text-sm text-[#E8B4A0] mt-4">
              Sorry, we couldn&rsquo;t add you just now. Please try again.
            </p>
          ) : (
            <p className="font-sans text-white/30 text-xs mt-4">
              By subscribing, you agree to receive our emails. Unsubscribe at any time.
            </p>
          )}
        </motion.div>
      </div>
    </section>
  );
}
