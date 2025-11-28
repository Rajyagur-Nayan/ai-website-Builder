"use client"; // Required for state and click handlers

import { useState } from "react";
import {
  ArrowUp,
  Image as ImageIcon,
  LayoutDashboard,
  ClipboardPenLine,
  Sparkles,
  User,
  Loader2Icon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

// 1. Define the suggestion items
const suggestions = [
  {
    icon: LayoutDashboard,
    text: "A dashboard for an e-commerce analytics platform.",
  },
  {
    icon: ClipboardPenLine,
    text: "A modern newsletter signup form with a gradient background.",
  },
  {
    icon: Sparkles,
    text: "A website hero section for a new AI SaaS product.",
  },
  {
    icon: User,
    text: "A clean, minimalist user profile card component.",
  },
];

export function DesignGenerator() {
  // 2. Add state to control the textarea's value
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  // 3. Handler for suggestion buttons
  const handleSuggestionClick = (suggestionText: string) => {
    setPrompt(suggestionText);
  };

  // Check if the prompt is empty (for disabling the button)
  const isPromptEmpty = prompt.trim() === "";
  const router = useRouter();

  const gunrateFrameId = () => {
    const id = Math.floor(Math.random() * 10000);
    return id;
  };

  const CreateNewProject = async () => {
    setLoading(true);
    const projectId = uuidv4();
    const frameId = gunrateFrameId();
    const chatMessage = [
      {
        role: "user",
        content: prompt,
      },
    ];

    try {
      const res = await axios.post("/api/projects", {
        projectId: projectId,
        frameId: frameId,
        messages: chatMessage,
      });
      toast.success("New project created successfully!");
      console.log("New project created:", res.data);
      router.push(`/playground/${projectId}/?frameId=${frameId}`);
      setLoading(false);
    } catch (error) {
      console.log(error);
      toast.error("Failed to create a new project.");
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 container mx-auto flex flex-col items-center justify-center px-4 py-16 md:py-24">
      {/* 1. Heading Section (Unchanged) */}
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
          What should we Design?
        </h1>
        <p className="text-lg text-muted-foreground">
          Generate, Edit and Explore design with AI, Export code as well
        </p>
      </div>

      {/* 2. Text Area Section (Updated) */}
      <div className="w-full max-w-2xl mx-auto mt-10">
        <div className="relative">
          <Textarea
            placeholder="Describe your page design"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full h-[150px] resize-none text-base
                       p-4 pl-12 pr-12" // <-- The change is here
          />
          {/* Image Icon Button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-3 bottom-3 text-muted-foreground"
            aria-label="Upload image"
          >
            <ImageIcon className="h-5 w-5" />
          </Button>

          {/* Submit/Sign-In Button (with all logic) */}
          <div className="absolute right-3 bottom-3">
            {/* SHOWS ONLY IF USER IS LOGGED OUT */}
            <SignedOut>
              <SignInButton mode="modal" forceRedirectUrl={"/work-space"}>
                <Button
                  size="icon"
                  aria-label="Sign in to generate"
                  disabled={isPromptEmpty} // <-- Disabled logic
                >
                  <ArrowUp className="h-5 w-5" />
                </Button>
              </SignInButton>
            </SignedOut>

            {/* SHOWS ONLY IF USER IS LOGGED IN */}
            <SignedIn>
              <Button
                size="icon"
                aria-label="Generate design"
                disabled={isPromptEmpty || loading} // <-- Disabled logic
                onClick={CreateNewProject}
              >
                {loading ? (
                  <Loader2Icon className="animate-spin" />
                ) : (
                  <ArrowUp className="h-5 w-5" />
                )}
              </Button>
            </SignedIn>
          </div>
        </div>
      </div>

      {/* 3. Suggestion Buttons Section (Updated) */}
      <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
        {suggestions.map((suggestion) => (
          <Button
            key={suggestion.text}
            variant="outline"
            onClick={() => handleSuggestionClick(suggestion.text)} // <-- Click handler
          >
            <suggestion.icon className="h-4 w-4 mr-2" />
            {/* Show shorter text on the button itself */}
            {suggestion.text.split(" ")[0]}
          </Button>
        ))}
      </div>
    </main>
  );
}
