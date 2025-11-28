import { SidebarTrigger } from "@/components/ui/sidebar";
import { UserButton } from "@clerk/nextjs";
import React from "react";

const AppHeader = () => {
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
      <SidebarTrigger />
      <UserButton />
    </div>
  );
};

export default AppHeader;
