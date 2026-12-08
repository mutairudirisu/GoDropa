"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Check,
  ChevronRight,
  CircleUserRound,
  Clock3,
  History,
  House,
  MapPin,
  Package,
  PackageCheck,
  Search,
  WalletCards,
} from "lucide-react";

export type AppTab = "home" | "orders" | "send" | "track" | "profile";

const tabItems: { id: AppTab; label: string; Icon: typeof House }[] = [
  { id: "home", label: "Home", Icon: House },
  { id: "orders", label: "Delivery", Icon: Package },
  { id: "track", label: "Activities", Icon: History },
  { id: "profile", label: "Account", Icon: CircleUserRound },
];

export function BottomTabBar({
  activeTab,
  onChange,
}: {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
}) {
  return (
    <nav
      aria-label="Main navigation"
      className="absolute inset-x-4 bottom-0 z-40 flex h-[44px] items-center justify-around rounded-full border border-[#ededed] bg-white px-1.5 shadow-[0_1px_5px_rgba(0,0,0,0.12)]"
    >
      {tabItems.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-label={label}
          aria-current={activeTab === id ? "page" : undefined}
          onClick={() => onChange(id)}
          className="flex h-full flex-1 items-center justify-center text-[#17140f] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#ff5a00]"
        >
          <span className={`flex h-8 w-16 items-center justify-center rounded-full transition-colors ${activeTab === id ? "bg-[#f0f2f5]" : ""}`}>
            <Icon size={20} strokeWidth={2} />
          </span>
        </button>
      ))}
    </nav>
  );
}

function DashboardHeader() {
  return (
    <header className="flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[#ff5a00] text-white">
          <Package size={22} strokeWidth={2.2} />
        </span>
        <span className="text-[20px] font-extrabold tracking-[-.7px] text-[#302820]">
          GoDropa<span className="text-[#ff5a00]">.</span>
        </span>
      </div>
      <button
        type="button"
        aria-label="Notifications"
        className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#eeeae5] bg-white"
      >
        <Bell size={20} />
        <span className="absolute right-2.5 top-2 h-2 w-2 rounded-full bg-[#ff5a00] ring-2 ring-white" />
      </button>
    </header>
  );
}

function RecentDelivery({ status, title, route, time }: {
  status: "On the way" | "Delivered";
  title: string;
  route: string;
  time: string;
}) {
  const delivered = status === "Delivered";

  return (
    <article className="flex items-center gap-3 rounded-[18px] border border-[#eeeae5] bg-white p-3.5">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] ${delivered ? "bg-[#e8f6ef] text-[#078754]" : "bg-[#fff0e8] text-[#ff5a00]"}`}>
        {delivered ? <PackageCheck size={21} /> : <Package size={21} />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[13px] font-extrabold text-[#302820]">{title}</p>
          <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${delivered ? "bg-[#e8f6ef] text-[#078754]" : "bg-[#fff0e8] text-[#cc4900]"}`}>
            {status}
          </span>
        </div>
        <p className="mt-1 truncate text-[11px] font-medium text-[#302820]/55">{route}</p>
        <p className="mt-1 text-[10px] font-semibold text-[#302820]/40">{time}</p>
      </div>
    </article>
  );
}

export function OverviewScreen({
  onSend,
  onTrack,
}: {
  onSend: () => void;
  onTrack: () => void;
}) {
  return (
    <main className="relative h-full overflow-hidden bg-[#faf9f7]">
      <header
        className="absolute inset-x-0 top-0 bg-[#ffd6b8] px-4 pt-2"
        style={{ height: "max(24dvh, 194px)" }}
      >
        <div className="relative mt-2 flex h-10 items-center justify-between">
          <button type="button" aria-label="Account" className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#302820] text-white">
            <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#8d9b78] via-[#302820] to-[#b56b38] text-[13px] font-extrabold">I</span>
          </button>
          <h1 className="absolute left-1/2 -translate-x-1/2 text-[22px] font-extrabold tracking-[-.8px] text-[#17140f]">
            GoDropa
          </h1>
          <button type="button" aria-label="Notifications" className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#302820]">
            <Bell size={20} />
            <span className="absolute right-[7px] top-[6px] h-1.5 w-1.5 rounded-full bg-[#ff5a00]" />
          </button>
        </div>

        <section className="absolute inset-x-4 bottom-0 h-[103px] rounded-t-[16px] bg-[#ffe8d8] px-3 py-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[10px] font-medium text-[#302820]/65">
              <WalletCards size={18} className="text-[#d84a0b]" />
              Your Dropa Points
            </div>
            <button type="button" className="h-8 rounded-full bg-[#171717] px-5 text-[10px] font-bold text-white">
              Earn Points
            </button>
          </div>
          <p className="mt-1 text-[#17140f]">
            <span className="text-[22px] font-semibold leading-none">10</span>
            <span className="ml-1 text-[10px] font-semibold">pts</span>
          </p>
          <p className="mt-1 text-[9px] font-semibold text-[#302820]/75">= N1.00</p>
        </section>
      </header>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 z-[1] h-7 bg-[#ffd6b8]"
        style={{ top: "max(24dvh, 194px)" }}
      />

      <section
        className="absolute inset-x-0 bottom-[62px] z-10 overflow-y-auto rounded-t-[24px] bg-[#faf9f8] px-4 pt-4"
        style={{ top: "max(24dvh, 194px)" }}
      >
        <h2 className="text-[16px] font-extrabold text-[#24211e]">What can we help with?</h2>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onSend}
            className="relative h-[122px] overflow-hidden rounded-[17px] bg-[#faedf1] px-3 pt-3 text-left"
          >
            <span className="text-[14px] font-bold text-[#302820]">Delivery</span>
            <ArrowUpRight size={18} className="absolute right-3 top-3 text-[#302820]/50" />
            <span aria-hidden="true" className="absolute bottom-[-8px] right-2 text-[58px] leading-none">🛵</span>
          </button>

          <button
            type="button"
            onClick={onSend}
            className="relative h-[122px] overflow-hidden rounded-[17px] bg-[#e9f6f0] px-3 pt-3 text-left"
          >
            <span className="text-[14px] font-bold text-[#302820]">Errands</span>
            <ArrowUpRight size={18} className="absolute right-3 top-3 text-[#302820]/50" />
            <span aria-hidden="true" className="absolute bottom-[-8px] right-1 text-[52px] leading-none">🛍️</span>
            <span aria-hidden="true" className="absolute bottom-[26px] right-[48px] text-[23px] leading-none">🥬🍅</span>
          </button>

          <button
            type="button"
            onClick={onSend}
            className="relative h-[122px] overflow-hidden rounded-[17px] bg-[#f0edfc] px-3 pt-3 text-left"
          >
            <span className="text-[14px] font-bold text-[#302820]">Shop</span>
            <ArrowUpRight size={18} className="absolute right-3 top-3 text-[#302820]/50" />
            <span aria-hidden="true" className="absolute bottom-[-9px] right-2 text-[57px] leading-none">🛍️</span>
            <span aria-hidden="true" className="absolute bottom-2 right-[52px] text-[24px] leading-none">📦</span>
          </button>

          <button
            type="button"
            onClick={onSend}
            className="relative h-[122px] overflow-hidden rounded-[17px] bg-[#fff1e6] px-3 pt-3 text-left"
          >
            <span className="text-[14px] font-bold text-[#302820]">More</span>
            <ArrowUpRight size={18} className="absolute right-3 top-3 text-[#302820]/50" />
            <span className="absolute bottom-0 right-0 flex h-[64px] w-[64px] items-center justify-center rounded-tl-[42px] bg-[#ffe3ca] text-[#eb6d28]">
              <span className="text-[26px] font-bold tracking-[2px]">•••</span>
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onTrack}
          className="mt-12 flex h-[46px] w-full items-center gap-3 rounded-[13px] bg-white px-3 text-left"
        >
          <MapPin size={19} className="shrink-0 text-[#d84a0b]" />
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-extrabold text-[#302820]">Track a package</span>
            <span className="mt-0.5 block truncate text-[9px] font-medium text-[#302820]/50">Follow every step of your delivery</span>
          </span>
          <ChevronRight size={18} className="text-[#302820]/60" />
        </button>
      </section>
    </main>
  );
}

export function OrdersScreen() {
  return (
    <main className="h-full overflow-y-auto bg-[#faf9f7] px-5 pb-28 pt-6">
      <DashboardHeader />
      <h1 className="mt-7 text-[26px] font-extrabold tracking-tight text-[#302820]">Your deliveries</h1>
      <p className="mt-1 text-[13px] font-medium text-[#302820]/55">Keep up with every delivery.</p>
      <div className="mt-6 space-y-3">
        <RecentDelivery status="On the way" title="Parcel to Wuse 2" route="Gwarinpa 3rd Ave → Wuse 2" time="Today · 10:42 AM" />
        <RecentDelivery status="Delivered" title="Documents delivered" route="Jabi → Central Business District" time="Yesterday · 4:18 PM" />
        <RecentDelivery status="Delivered" title="Food order" route="Utako → Maitama" time="Dec 4 · 1:25 PM" />
      </div>
    </main>
  );
}

export function TrackScreen() {
  return (
    <main className="h-full overflow-y-auto bg-[#faf9f7] px-5 pb-28 pt-6">
      <DashboardHeader />
      <h1 className="mt-7 text-[26px] font-extrabold tracking-tight text-[#302820]">Activity</h1>
      <p className="mt-1 text-[13px] font-medium text-[#302820]/55">Updates from your deliveries.</p>
      <div className="mt-6 flex h-14 items-center gap-3 rounded-2xl border border-[#eeeae5] bg-white px-4">
        <Search size={19} className="text-[#302820]/50" />
        <input placeholder="Enter your tracking ID" className="min-w-0 flex-1 bg-transparent text-[13px] font-semibold outline-none placeholder:text-[#302820]/40" />
        <button type="button" className="rounded-xl bg-[#ff5a00] px-3 py-2 text-[11px] font-extrabold text-white">Track</button>
      </div>
      <section className="mt-5 rounded-[22px] bg-[#302820] p-5 text-white">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-white/60">SAMPLE TRACKING</span>
          <span className="rounded-full bg-[#ff5a00] px-2.5 py-1 text-[10px] font-bold">In transit</span>
        </div>
        <h2 className="mt-3 text-[18px] font-extrabold">GD-2048-ABJ</h2>
        <div className="mt-4 space-y-3 text-[12px]">
          <p className="flex items-center gap-2"><Check size={15} className="text-[#ff8c4d]" /> Picked up in Gwarinpa</p>
          <p className="flex items-center gap-2"><Clock3 size={15} className="text-[#ff8c4d]" /> On the way to Wuse 2</p>
        </div>
      </section>
    </main>
  );
}

export function ProfileScreen() {
  return (
    <main className="h-full overflow-y-auto bg-[#faf9f7] px-5 pb-28 pt-6">
      <DashboardHeader />
      <h1 className="mt-7 text-[26px] font-extrabold tracking-tight text-[#302820]">Your profile</h1>
      <section className="mt-5 flex items-center gap-4 rounded-[22px] bg-white p-5">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#fff0e8] text-[#ff5a00]">
          <CircleUserRound size={30} />
        </div>
        <div>
          <p className="text-[16px] font-extrabold text-[#302820]">Idris</p>
          <p className="mt-0.5 text-[12px] font-medium text-[#302820]/55">+234 810 761 3948</p>
        </div>
        <ChevronRight size={18} className="ml-auto text-[#302820]/40" />
      </section>
      <section className="mt-5 space-y-2">
        {[
          { label: "Saved addresses", Icon: MapPin },
          { label: "Payment methods", Icon: WalletCards },
          { label: "Delivery history", Icon: ArrowDownLeft },
        ].map(({ label, Icon }) => (
          <button key={label} type="button" className="flex w-full items-center gap-3 rounded-[17px] bg-white p-4 text-left">
            <Icon size={19} className="text-[#ff5a00]" />
            <span className="flex-1 text-[13px] font-bold text-[#302820]">{label}</span>
            <ChevronRight size={17} className="text-[#302820]/40" />
          </button>
        ))}
      </section>
    </main>
  );
}
