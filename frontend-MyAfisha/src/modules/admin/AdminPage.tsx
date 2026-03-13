import { useState } from "react";

import { Breadcrumbs } from "@shared/ui/Breadcrumbs";
import { AdminSidebar } from "./components/AdminSidebar";
import { AdvertiserRequestsTab } from "./components/AdvertiserRequestsTab";
import { BannersTab } from "./components/BannersTab";
import { EventsTab } from "./components/EventsTab";
import { UsersTab } from "./components/UsersTab";
import type { AdminTab } from "./types";

function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("users");

  return (
    <div className='flex min-h-screen bg-background text-foreground'>
      <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className='flex-grow p-4 pt-20 sm:p-6 lg:p-8 overflow-y-auto'>
        <Breadcrumbs items={[{ label: "Афиша", href: "/" }, { label: "Админ-панель" }]} className="mb-6" />
        {activeTab === "users" && <UsersTab />}
        {activeTab === "events" && <EventsTab />}
        {activeTab === "requests" && <AdvertiserRequestsTab />}
        {activeTab === "banners" && <BannersTab />}
      </main>
    </div>
  );
}

export default AdminPage;
