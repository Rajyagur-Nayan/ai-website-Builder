"use client";
import { Header } from "./Header";
import { DesignGenerator } from "./HeroSection";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <DesignGenerator />
    </div>
  );
}
