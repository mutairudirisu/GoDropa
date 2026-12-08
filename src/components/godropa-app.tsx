"use client";

import {
  ArrowLeft,
  ChevronRight,
  Grip,
  Info,
  MapPin,
  Navigation,
  Plus,
  Search,
  UserRound,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  BottomTabBar,
  OrdersScreen,
  OverviewScreen,
  ProfileScreen,
  TrackScreen,
  type AppTab,
} from "@/components/home-dashboard";

const LeafletMap = dynamic(
  () => import("@/components/leaflet-map").then((module) => module.LeafletMap),
  { ssr: false },
);

type Screen = "home" | "details" | "route";

function MapCanvas({
  compact = false,
  onInteractionChange,
}: {
  compact?: boolean;
  onInteractionChange?: (interacting: boolean) => void;
}) {
  return (
    <div className="isolate relative h-full w-full overflow-hidden">
      <LeafletMap compact={compact} onInteractionChange={onInteractionChange} />
    </div>
  );
}

function TopStatus({ onBack }: { onBack: () => void }) {
  return (
    <div className="absolute left-0 top-0 z-20 flex w-full items-center justify-between px-4 pt-3">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#302820] shadow-[0_4px_14px_rgba(48,40,32,.12)]"
      >
        <ArrowLeft size={28} strokeWidth={2.2} />
      </button>
      <div className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#302820] shadow-sm">GODROPA</div>
    </div>
  );
}

function HomeScreen({
  onDetails,
  onExit,
  onRoute,
}: {
  onDetails: () => void;
  onExit: () => void;
  onRoute: () => void;
}) {
  const [sheetHeight, setSheetHeight] = useState(258);
  const [isDragging, setIsDragging] = useState(false);
  const [isMapInteracting, setIsMapInteracting] = useState(false);
  const sheetRef = useRef<HTMLElement>(null);
  const sheetAnimation = useRef<Animation | null>(null);
  const previousMapInteraction = useRef(false);
  const dragStart = useRef<{ y: number; height: number } | null>(null);
  const moved = useRef(false);

  const getMaxSheetHeight = () =>
    typeof window === "undefined" ? 560 : Math.min(window.innerHeight * 0.72, 560);

  const snapSheet = (expanded: boolean) => {
    setSheetHeight(expanded ? getMaxSheetHeight() : 258);
  };

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet || previousMapInteraction.current === isMapInteracting) return;

    const currentTransform = window.getComputedStyle(sheet).transform;
    sheetAnimation.current?.cancel();
    sheetAnimation.current = sheet.animate(
      [
        { transform: currentTransform },
        {
          transform: isMapInteracting
            ? `translateY(${sheetHeight + 24}px)`
            : "translateY(0)",
        },
      ],
      {
        duration: 300,
        easing: "cubic-bezier(.2,.8,.2,1)",
        fill: "forwards",
      },
    );
    previousMapInteraction.current = isMapInteracting;
  }, [isMapInteracting, sheetHeight]);

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    dragStart.current = { y: event.clientY, height: sheetHeight };
    moved.current = false;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragStart.current) return;
    const delta = dragStart.current.y - event.clientY;
    if (Math.abs(delta) > 5) moved.current = true;
    setSheetHeight(
      Math.max(258, Math.min(getMaxSheetHeight(), dragStart.current.height + delta)),
    );
  };

  const handlePointerUp = () => {
    if (!dragStart.current) return;
    const expanded = sheetHeight > (258 + getMaxSheetHeight()) / 2;
    if (!moved.current) {
      snapSheet(sheetHeight <= 258);
    } else {
      snapSheet(expanded);
    }
    dragStart.current = null;
    setIsDragging(false);
  };

  return (
    <main className="relative h-[100dvh] min-h-[680px] overflow-hidden bg-white">
      <section className="absolute inset-0">
        <MapCanvas onInteractionChange={setIsMapInteracting} />
        <TopStatus onBack={onExit} />
        <div className="pointer-events-none absolute left-1/2 top-[35%] z-10 w-[calc(100%-40px)] max-w-[340px] -translate-x-1/2 rounded-[16px] border border-black/5 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(48,40,32,.18)]">
          <p className="mb-1 text-[13px] font-semibold text-[#302820]/55">Pickup point</p>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[16px] font-bold leading-snug text-[#17140f]">
              Nnamdi Azikiwe Express Way 3003-3005
            </p>
            <ChevronRight className="shrink-0" size={22} strokeWidth={2.5} />
          </div>
        </div>
        <button
          type="button"
          aria-label="Center map on current location"
          className="absolute right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-[0_6px_18px_rgba(48,40,32,.18)]"
          style={{ bottom: sheetHeight + 18 }}
        >
          <Navigation size={25} className="fill-[#302820]" />
        </button>
      </section>

      <section
        ref={sheetRef}
        className="sheet-shadow absolute inset-x-0 bottom-0 z-10 rounded-t-[24px] bg-white px-5 pb-4 pt-1.5"
        style={{
          height: sheetHeight,
          transform: "translateY(0)",
          pointerEvents: isMapInteracting ? "none" : "auto",
          transition: isDragging ? "none" : "height 260ms cubic-bezier(.2,.8,.2,1)",
        }}
      >
        <button
          type="button"
          aria-label="Drag to expand or collapse delivery options"
          aria-expanded={sheetHeight > 258}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp") snapSheet(true);
            if (event.key === "ArrowDown") snapSheet(false);
            if (event.key === "Enter" || event.key === " ") snapSheet(sheetHeight <= 258);
          }}
          className="mx-auto flex h-5 w-16 touch-none items-center justify-center"
        >
          <span className="h-1 w-10 rounded-full bg-[#302820]/30" />
        </button>
        <h1 className="mb-2 mt-1 text-[19px] font-extrabold tracking-tight">Courier delivery</h1>

        <button type="button" className="mb-2 flex h-10 w-full items-center gap-3 rounded-xl px-2 text-left">
          <span className="h-3.5 w-3.5 rounded-full border-[4px] border-[#078754] bg-white" />
          <span className="flex-1 truncate text-[14px] font-semibold leading-tight">Nnamdi Azikiwe Express Way 3003-3005</span>
        </button>

        <div className="flex h-[46px] w-full items-center gap-2 rounded-xl bg-[#f1f0ec] px-4">
          <Search size={19} />
          <input
            type="text"
            aria-label="Delivery destination"
            placeholder="To"
            readOnly
            onFocus={onRoute}
            className="h-full min-w-0 flex-1 cursor-text bg-transparent text-[14px] font-semibold outline-none placeholder:text-[#302820]/60"
          />
          <button type="button" onClick={onRoute} className="flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[#302820]/65">
            Add stops <Plus size={20} className="text-[#302820]/70" />
          </button>
        </div>

        <button
          type="button"
          onClick={onDetails}
          className="absolute bottom-4 left-5 right-5 h-[54px] rounded-[14px] bg-[#ff5a00] text-[16px] font-extrabold text-white shadow-[0_8px_20px_rgba(255,90,0,.16)] transition-transform active:scale-[.98]"
        >
          Enter details
        </button>
      </section>
    </main>
  );
}

function Field({
  label,
  value,
  placeholder,
  onChange,
  textarea = false,
  error,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  textarea?: boolean;
  error?: boolean;
}) {
  return (
    <div>
      {textarea ? (
        <textarea
          value={value}
          maxLength={200}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={`h-[116px] w-full resize-none rounded-2xl border bg-[#f1f0ec] px-4 py-4 text-[16px] font-semibold outline-none placeholder:text-[#302820]/55 ${
            error ? "border-[#ff2f55] ring-2 ring-[#ff2f55]/10" : "border-transparent"
          }`}
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={`h-[72px] w-full rounded-2xl border bg-[#f1f0ec] px-4 text-[16px] font-semibold outline-none placeholder:text-[#302820]/55 ${
            error ? "border-[#ff2f55] ring-2 ring-[#ff2f55]/10" : "border-transparent"
          }`}
        />
      )}
      {error && <p className="mt-2 text-[17px] font-bold text-[#ff2f55]">{label}</p>}
    </div>
  );
}

function AddressField({
  label,
  value,
  onClick,
}: {
  label: string;
  value: string;
  onClick?: () => void;
}) {
  const content = (
    <>
      <span className="block text-[13px] font-semibold text-[#302820]/55">{label}</span>
      <span className="mt-0.5 block text-[16px] font-semibold leading-snug text-[#17140f]">{value}</span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="block min-h-[64px] w-full rounded-2xl bg-[#f1f0ec] px-4 py-3 text-left"
      >
        {content}
      </button>
    );
  }

  return <div className="min-h-[64px] rounded-2xl bg-[#f1f0ec] px-4 py-3">{content}</div>;
}

function NigeriaFlag() {
  return (
    <span aria-label="Nigeria" className="mr-3 flex h-5 w-8 overflow-hidden rounded-[2px]">
      <span className="flex-1 bg-[#078754]" />
      <span className="flex-1 bg-white" />
      <span className="flex-1 bg-[#078754]" />
    </span>
  );
}

function DetailsScreen({
  onBack,
  onRoute,
  destinations,
}: {
  onBack: () => void;
  onRoute: () => void;
  destinations: string[];
}) {
  const [sender, setSender] = useState("+234 810 761 3948");
  const [recipient, setRecipient] = useState("");
  const [description, setDescription] = useState("");
  const [pickupDetails, setPickupDetails] = useState("");
  const [deliveryDetails, setDeliveryDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [deliveryType, setDeliveryType] = useState<"building" | "door">("door");
  const [sheetFraction, setSheetFraction] = useState(0.82);
  const [visibleHeight, setVisibleHeight] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef<{ y: number; height: number } | null>(null);
  const moved = useRef(false);

  const viewportHeight = () =>
    visibleHeight ?? 768;
  const snapHeight = (fraction: number) => {
    setSheetFraction(fraction);
  };

  useEffect(() => {
    const visualViewport = window.visualViewport;
    const updateViewportHeight = () => {
      setVisibleHeight(visualViewport?.height ?? window.innerHeight);
    };

    const initialFrame = window.requestAnimationFrame(updateViewportHeight);
    visualViewport?.addEventListener("resize", updateViewportHeight);
    window.addEventListener("resize", updateViewportHeight);
    return () => {
      window.cancelAnimationFrame(initialFrame);
      visualViewport?.removeEventListener("resize", updateViewportHeight);
      window.removeEventListener("resize", updateViewportHeight);
    };
  }, []);

  const handleSheetPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    const height = event.currentTarget.parentElement?.getBoundingClientRect().height ?? viewportHeight() * 0.82;
    dragStart.current = { y: event.clientY, height };
    moved.current = false;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const handleSheetPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragStart.current) return;
    const delta = dragStart.current.y - event.clientY;
    if (Math.abs(delta) > 5) moved.current = true;
    const height = Math.max(
      viewportHeight() * 0.52,
      Math.min(viewportHeight() * 0.88, dragStart.current.height + delta),
    );
    dragStart.current.height = height;
    setSheetFraction(height / viewportHeight());
  };
  const handleSheetPointerUp = () => {
    if (!dragStart.current) return;
    const height = dragStart.current.height;
    if (!moved.current) {
      snapHeight(sheetFraction >= 0.72 ? 0.52 : 0.82);
    } else {
      const snapPoints = [0.52, 0.82, 0.88];
      const nearest = snapPoints.reduce((best, point) =>
        Math.abs(point - height / viewportHeight()) < Math.abs(best - height / viewportHeight())
          ? point
          : best,
      );
      snapHeight(nearest);
    }
    dragStart.current = null;
    setIsDragging(false);
  };

  return (
    <main
      className="relative min-h-0 overflow-hidden bg-[#f7f7f7]"
      style={{ height: `${viewportHeight()}px` }}
    >
      <section className="isolate absolute inset-0">
        <MapCanvas compact />
        <TopStatus onBack={onBack} />
      </section>

      <section
        className="sheet-shadow absolute inset-x-0 bottom-0 z-30 flex flex-col overflow-hidden rounded-t-[28px] bg-white"
        style={{
          height: `${viewportHeight() * sheetFraction}px`,
          transition: isDragging ? "none" : "height 260ms cubic-bezier(.2,.8,.2,1)",
        }}
      >
        <button
          type="button"
          aria-label="Drag to resize order details"
          aria-expanded={sheetFraction > 0.72}
          onPointerDown={handleSheetPointerDown}
          onPointerMove={handleSheetPointerMove}
          onPointerUp={handleSheetPointerUp}
          onPointerCancel={handleSheetPointerUp}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp") snapHeight(0.88);
            if (event.key === "ArrowDown") snapHeight(0.52);
            if (event.key === "Enter" || event.key === " ") {
              snapHeight(sheetFraction > 0.72 ? 0.52 : 0.82);
            }
          }}
          className="mx-auto flex h-8 w-16 shrink-0 touch-none items-center justify-center"
        >
          <span className="h-1 w-12 rounded-full bg-[#302820]/30" />
        </button>

        <div
          className="flex-1 overflow-y-auto px-4 pb-4"
          onFocusCapture={(event) => {
            const target = event.target;
            if (
              window.matchMedia("(max-width: 767px)").matches &&
              (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)
            ) {
              window.setTimeout(() => {
                target.scrollIntoView({ block: "center", behavior: "smooth" });
              }, 180);
            }
          }}
        >
          <h1 className="mb-4 text-[23px] font-extrabold tracking-tight text-[#17140f]">Order details</h1>

          <div className="mb-5 flex h-[48px] rounded-[15px] bg-[#f1f0ec] p-0.5">
            <button
              type="button"
              onClick={() => setDeliveryType("building")}
              className={`flex-1 rounded-[13px] text-[15px] font-extrabold transition-colors ${
                deliveryType === "building" ? "bg-[#302820] text-white" : "text-[#302820]"
              }`}
            >
              To building
            </button>
            <button
              type="button"
              onClick={() => setDeliveryType("door")}
              className={`flex-1 rounded-[13px] text-[15px] font-extrabold transition-colors ${
                deliveryType === "door" ? "bg-[#302820] text-white" : "text-[#302820]"
              }`}
            >
              To door
            </button>
          </div>

          <h2 className="mb-2 text-[20px] font-extrabold text-[#17140f]">Where to pick up</h2>
          <div className="space-y-2.5">
            <AddressField label="Street, building" value="Nnamdi Azikiwe Express Way 3003-3005" />
            <Field label="" value={pickupDetails} placeholder="Address details" onChange={setPickupDetails} />
            <div className="flex min-h-[70px] items-center rounded-2xl bg-[#f1f0ec] px-4">
              <NigeriaFlag />
              <span className="mr-2 text-[13px] font-bold text-[#17140f]">▼</span>
              <label className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-[#302820]/55">Sender phone number</span>
                <input
                  type="tel"
                  value={sender}
                  onChange={(event) => setSender(event.target.value)}
                  className="mt-0.5 w-full bg-transparent text-[16px] font-semibold text-[#17140f] outline-none"
                />
              </label>
              <UserRound size={24} className="ml-2 shrink-0 text-[#17140f]" />
            </div>
          </div>

          <h2 className="mb-2 mt-5 text-[20px] font-extrabold text-[#17140f]">Where to deliver</h2>
          <div className="space-y-2.5">
            <AddressField
              label="Street, building"
              value={destinations.length
                ? destinations.map((destination) => `${destination} (Abuja)`).join(", ")
                : "Choose destination"}
              onClick={onRoute}
            />
            <Field label="" value={deliveryDetails} placeholder="Address details" onChange={setDeliveryDetails} />
            <div className={`flex min-h-[70px] items-center rounded-2xl bg-[#f1f0ec] px-4 ${submitted && !recipient ? "ring-2 ring-[#ff2f55]" : ""}`}>
              <NigeriaFlag />
              <span className="mr-2 text-[13px] font-bold text-[#17140f]">▼</span>
              <label className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-[#302820]/55">Recipient phone number</span>
                <input
                  type="tel"
                  value={recipient}
                  onChange={(event) => setRecipient(event.target.value)}
                  placeholder="+234"
                  className="mt-0.5 w-full bg-transparent text-[16px] font-semibold text-[#17140f] outline-none placeholder:text-[#17140f]"
                />
              </label>
              <UserRound size={24} className="ml-2 shrink-0 text-[#17140f]" />
            </div>
            {submitted && !recipient && <p className="text-[13px] font-bold text-[#ff2f55]">Enter phone number</p>}
          </div>

          <button type="button" onClick={onRoute} className="mx-auto mt-3 flex h-11 items-center gap-3 rounded-full text-[16px] font-bold text-[#17140f]">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#302820] text-white"><Plus size={20} /></span>
            Add stops
          </button>

          <h2 className="mb-2 mt-4 flex items-center gap-2 text-[20px] font-extrabold text-[#17140f]">
            What to deliver <Info size={18} />
          </h2>
          <Field
            label="Add description"
            value={description}
            placeholder="Describe the parcel (value must be under NGN50,000)"
            onChange={setDescription}
            textarea
            error={submitted && !description}
          />
          <div className="mt-1 text-right text-[12px] font-semibold text-[#302820]/50">{description.length}/200</div>
        </div>

        <footer className="shrink-0 bg-white px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgba(48,40,32,.08)]">
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            className="h-[58px] w-full rounded-[16px] bg-[#ff5a00] text-[18px] font-extrabold text-white"
          >
            <span className="block">Offer your price</span>
            <span className="block text-[13px] font-bold">from NGN2,000</span>
          </button>
        </footer>
      </section>
    </main>
  );
}

function RouteScreen({
  initialStops,
  onClose,
  onSave,
}: {
  initialStops: string[];
  onClose: () => void;
  onSave: (stops: string[]) => void;
}) {
  const [selectedStops, setSelectedStops] = useState(initialStops);
  const [destinations, setDestinations] = useState([""]);
  const [tab, setTab] = useState<"suggested" | "saved">("suggested");

  const updateDestination = (index: number, value: string) => {
    setDestinations((current) =>
      current.map((destination, itemIndex) => itemIndex === index ? value : destination),
    );
  };

  const removeDestination = (index: number) => {
    setDestinations((current) =>
      current.length === 1
        ? [""]
        : current.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  const addStop = () => {
    const entered = destinations.map((item) => item.trim()).filter(Boolean);
    if (entered.length) {
      setSelectedStops((current) => [...current, ...entered]);
      setDestinations([""]);
    } else {
      setDestinations((current) => [...current, ""]);
    }
  };

  const saveRoute = () => {
    onSave([...selectedStops, ...destinations.map((item) => item.trim()).filter(Boolean)]);
    onClose();
  };

  return (
    <main className="relative h-[100dvh] overflow-hidden bg-[#e8eceb]">
      <div className="absolute inset-0 isolate">
        <MapCanvas />
      </div>
      <div className="absolute inset-0 z-10 bg-black/55" />

      <section className="absolute inset-x-0 bottom-0 z-30 flex h-[94dvh] flex-col overflow-hidden rounded-t-[28px] bg-white">
        <header className="relative flex h-[76px] shrink-0 items-center justify-center px-5">
          <h1 className="text-[21px] font-bold tracking-[-.04em] text-[#17140f]">Enter your route</h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close route editor"
            className="absolute right-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#f1f0ec]"
          >
            <X size={27} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <div className="mb-2 flex h-[72px] items-center rounded-2xl bg-[#f1f0ec] px-4">
            <MapPin size={24} className="mr-4 shrink-0 text-[#302820]" />
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-[#302820]/55">From</p>
              <p className="truncate text-[16px] font-semibold text-[#17140f]">Nnamdi Azikiwe Express Way 3003-3005</p>
            </div>
          </div>

          {selectedStops.map((stop, index) => (
            <div key={`selected-${index}`} className="mb-2 flex items-center gap-2">
              <div className="flex h-[72px] min-w-0 flex-1 items-center rounded-2xl bg-[#f1f0ec] px-4">
                <span className="mr-4 flex h-8 w-6 shrink-0 items-center justify-center text-[18px] font-extrabold">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-[#302820]/55">To</p>
                  <p className="truncate text-[16px] font-semibold text-[#17140f]">{stop}</p>
                </div>
                <Grip size={22} className="ml-2 shrink-0 text-[#302820]/45" />
              </div>
              <button
                type="button"
                aria-label={`Remove stop ${index + 1}`}
                onClick={() => setSelectedStops((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                className="flex h-10 w-8 shrink-0 items-center justify-center text-[#302820]/55"
              >
                <X size={24} />
              </button>
            </div>
          ))}

          {destinations.map((destination, index) => (
            <div key={`destination-${index}`} className="mb-2 flex items-center gap-2">
              <div className="flex h-[72px] min-w-0 flex-1 items-center rounded-2xl border-2 border-[#302820] bg-[#f8f8f7] px-4">
                <Search size={26} className="mr-4 shrink-0" />
                <label className="flex min-w-0 flex-1 flex-col justify-center">
                  <span className="text-[14px] font-semibold text-[#302820]/55">To</span>
                  <input
                    value={destination}
                    onChange={(event) => updateDestination(index, event.target.value)}
                    aria-label={`Destination ${selectedStops.length + index + 1}`}
                    placeholder=""
                    className="min-w-0 bg-transparent text-[16px] font-semibold text-[#17140f] outline-none placeholder:text-[#17140f]"
                  />
                </label>
                <button
                  type="button"
                  aria-label={`Choose destination ${selectedStops.length + index + 1} on map`}
                  className="ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf1fa]"
                >
                  <MapPin size={25} className="fill-[#4b82ff] text-[#4b82ff]" />
                </button>
              </div>
              <button
                type="button"
                aria-label={`Remove destination field ${index + 1}`}
                onClick={() => removeDestination(index)}
                className="flex h-10 w-8 shrink-0 items-center justify-center text-[#302820]/55"
              >
                <X size={24} />
              </button>
            </div>
          ))}

          <button type="button" onClick={addStop} className="flex h-12 items-center gap-3 px-1 text-[17px] font-bold text-[#17140f]">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#302820] text-white"><Plus size={22} /></span>
            Add stop
          </button>

          <button type="button" className="mt-1 flex h-11 items-center gap-3 px-1 text-[16px] font-bold text-[#4b72ee]">
            <MapPin size={25} />
            Choose on map
          </button>

          <div className="flex gap-3">
            <button type="button" onClick={() => setTab("suggested")} className={`h-10 rounded-full px-5 text-[14px] font-bold ${tab === "suggested" ? "bg-[#302820] text-white" : "bg-[#f1f0ec] text-[#17140f]"}`}>
              Suggested
            </button>
            <button type="button" onClick={() => setTab("saved")} className={`h-10 rounded-full px-5 text-[14px] font-bold ${tab === "saved" ? "bg-[#302820] text-white" : "bg-[#f1f0ec] text-[#17140f]"}`}>
              Saved
            </button>
          </div>
        </div>

        <footer className="flex shrink-0 justify-end bg-white px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
          <button type="button" onClick={saveRoute} className="h-[58px] min-w-[120px] rounded-[16px] bg-[#ff5a00] px-7 text-[18px] font-extrabold text-white">
            Save
          </button>
        </footer>
      </section>
    </main>
  );
}

export function GoDropaApp() {
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [screen, setScreen] = useState<Screen>("home");
  const [routeReturnScreen, setRouteReturnScreen] = useState<"home" | "details">("details");
  const [routeDestinations, setRouteDestinations] = useState(["Wuse 2"]);

  return (
    <div className="phone-shell relative mx-auto h-[100dvh] w-full max-w-[480px] overflow-hidden bg-white md:my-4 md:min-h-[calc(100vh-32px)] md:rounded-[28px]">
      {activeTab === "home" && (
        <OverviewScreen
          onSend={() => {
            setScreen("home");
            setActiveTab("send");
          }}
          onTrack={() => setActiveTab("track")}
        />
      )}
      {activeTab === "orders" && <OrdersScreen />}
      {activeTab === "track" && <TrackScreen />}
      {activeTab === "profile" && <ProfileScreen />}
      {activeTab === "send" && screen === "home" && (
        <HomeScreen
          onDetails={() => setScreen("details")}
          onExit={() => setActiveTab("home")}
          onRoute={() => {
            setRouteReturnScreen("home");
            setScreen("route");
          }}
        />
      )}
      {activeTab === "send" && (screen === "details" || screen === "route") && (
        <div className={screen === "details" ? "absolute inset-0" : "hidden"}>
          <DetailsScreen
            onBack={() => setScreen("home")}
            onRoute={() => {
              setRouteReturnScreen("details");
              setScreen("route");
            }}
            destinations={routeDestinations}
          />
        </div>
      )}
      {activeTab === "send" && screen === "route" && (
        <RouteScreen
          initialStops={routeDestinations}
          onClose={() => setScreen(routeReturnScreen)}
          onSave={setRouteDestinations}
        />
      )}
      {activeTab !== "send" && (
        <BottomTabBar
          activeTab={activeTab}
          onChange={(tab) => {
            setActiveTab(tab);
            if (tab === "send") setScreen("home");
          }}
        />
      )}
    </div>
  );
}
