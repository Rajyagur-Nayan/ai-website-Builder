import { SidebarProvider } from "@/components/ui/sidebar";

export default function WorkSopaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <main className="flex flex-1 flex-col ">{children}</main>
    </SidebarProvider>
  );
}
