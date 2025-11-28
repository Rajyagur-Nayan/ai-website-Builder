// components/Header.tsx

"use client"; // This is CRUCIAL for <SignedIn> and <SignedOut> to work

import Link from "next/link";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  UserButton, // Add UserButton
} from "@clerk/nextjs";
import { Bot } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="py-4 px-6 md:px-12 border-b">
      <div className="container mx-auto flex items-center justify-between">
        {/* Logo and Title */}
        <Link href="/" className="flex items-center gap-2">
          <Bot className="h-6 w-6" />
          <span className="text-xl font-bold">AI Website Generator</span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            href="#"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            Pricing
          </Link>
          <Link
            href="#"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            Contact us
          </Link>
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {/* 1. Only show this "Get Started" button if the user is LOGGED OUT */}
          <SignedOut>
            <SignInButton mode="modal" forceRedirectUrl={"/work-space"}>
              <Button>Get Started</Button>
            </SignInButton>
          </SignedOut>

          {/* 2. If the user is LOGGED IN, show a link to their workspace AND the UserButton */}
          <SignedIn>
            <Button asChild>
              <Link href="/work-space">Go to Workspace</Link>
            </Button>
            <UserButton />
          </SignedIn>

          {/* === END OF FIX === */}
        </div>
      </div>
    </header>
  );
}
