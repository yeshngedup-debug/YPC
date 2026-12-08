import { useEffect, type ReactNode } from "react";
import { useRouter } from "../lib/router";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Toast } from "./Toast";

export function Layout({ children }: { children: ReactNode }) {
  const { path } = useRouter();

  // Scroll to top on a genuine page change (hash links are handled by navigate).
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [path]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <Toast />
    </>
  );
}
