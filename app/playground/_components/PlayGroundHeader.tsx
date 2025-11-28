import { UserButton } from "@clerk/nextjs";
import { Bot } from "lucide-react";
import React from "react";

const PlayGroundHeader = () => {
  return (
    <div
      className="
        flex 
        w-full 
        items-center 
        justify-between 
        p-4 
        border-b 
        border-border 
        bg-background
        shadow-sm
      "
    >
      <Bot />
      <UserButton />
    </div>
  );
};

export default PlayGroundHeader;
