"use client";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { UserButton } from "@clerk/nextjs";
import { Bot, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export function AppSidebar() {
  const [projectList] = useState([]);
  return (
    <Sidebar>
      <SidebarHeader>
        <div className="container mx-auto flex items-center justify-between">
          {/* Logo and Title */}
          <Link href="/" className="flex items-center gap-2">
            <Bot className="h-6 w-6" />
            <span className="text-xl font-bold">AI Website Builder</span>
          </Link>
        </div>
        <div>
          <Link
            href="/work-space"
            className="flex bg-black p-2 w-55 border rounded-sm text-white items-center  mt-4 ml-2 text-sm font-medium"
          >
            <Plus className="h-4 w-5 ml-3 mr-5" />
            Add New Project
          </Link>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            <h1 className="text-sm">Projects</h1>
          </SidebarGroupLabel>
          {projectList.length === 0 && (
            <div className="text-sm text-muted-foreground p-2">
              No Projects Found
            </div>
          )}
        </SidebarGroup>
        <SidebarGroup />
      </SidebarContent>
      <SidebarFooter className="">
        <div className="border border-gray-300 rounded-xl p-2">
          <div className="ml-3">
            <div className="flex justify-between ">
              <h2 className="text-sm font-bold mb-2">Remainig creadites</h2>
              <p>2</p>
            </div>
            <Progress className="w-full" value={50} max={100} />
            <Button className="mt-3 cursor-pointer">
              <span className="text-sm">Buy More Credits</span>
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <UserButton />
          <h1 className=" text-sm text-gray-900 font-bold ml-2">Settinges</h1>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
