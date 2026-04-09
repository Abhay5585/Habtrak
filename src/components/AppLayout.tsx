import { Outlet } from "react-router-dom";
import BottomTabs from "@/components/BottomTabs";
import DesktopSidebar from "@/components/DesktopSidebar";

export default function AppLayout() {
  return (
    <div className="min-h-screen flex w-full bg-background">
      <DesktopSidebar />
      <main className="flex-1 max-w-3xl mx-auto w-full">
        <Outlet />
      </main>
      <BottomTabs />
    </div>
  );
}
