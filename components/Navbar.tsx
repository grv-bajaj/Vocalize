import Link from "next/link";
import NavItems from "./NavItems";
import SubscriptionBadge from "./SubscriptionBadge";
import ThemeToggle from "./ThemeToggle";
import { SignInButton, Show, UserButton } from "@clerk/nextjs";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import VocalizeLogo from "./VocalizeLogo";

const Navbar = () => {
  return (
    <header className="navbar">
      <Link href="/" className="navbar-brand" aria-label="Vocalize home">
        <VocalizeLogo width={120} />
      </Link>
      <div className="navbar-content">
        <Suspense fallback={null}>
          <NavItems />
          <div className="navbar-actions">
            <ThemeToggle />
            <Show when="signed-out">
              <SignInButton>
                <button className="btn-signin">
                  <span className="signin-label">Sign In</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </SignInButton>
            </Show>
            <Show when="signed-in">
              <div className="navbar-account">
                <SubscriptionBadge />
                <div className="navbar-user">
                  <UserButton />
                </div>
              </div>
            </Show>
          </div>
        </Suspense>
      </div>
    </header>
  );
};

export default Navbar;
