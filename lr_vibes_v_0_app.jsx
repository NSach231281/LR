import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/**
 * LR Vibes V0 Prototype
 * Fix applied: removed lucide-react dependency because hosted icon modules can fail to load from CDN.
 * Icons are now local, inline emoji-based components with the same simple rendering contract.
 */

const Icon = ({ symbol, className = "", label = "" }) => (
  <span className={`inline-flex items-center justify-center leading-none ${className}`} aria-label={label} role="img">
    {symbol}
  </span>
);

const Icons = {
  CalendarDays: (props) => <Icon symbol="📅" label="calendar" {...props} />,
  Camera: (props) => <Icon symbol="📸" label="camera" {...props} />,
  Heart: (props) => <Icon symbol="❤️" label="heart" {...props} />,
  Home: (props) => <Icon symbol="🏠" label="home" {...props} />,
  MapPin: (props) => <Icon symbol="📍" label="location" {...props} />,
  Share2: (props) => <Icon symbol="↗️" label="share" {...props} />,
  ShieldCheck: (props) => <Icon symbol="✅" label="verified" {...props} />,
  Ticket: (props) => <Icon symbol="🎟️" label="ticket" {...props} />,
  Users: (props) => <Icon symbol="👥" label="users" {...props} />,
  Wallet: (props) => <Icon symbol="💳" label="wallet" {...props} />,
  Sparkles: (props) => <Icon symbol="✨" label="sparkles" {...props} />,
  UserPlus: (props) => <Icon symbol="🤝" label="invite" {...props} />,
  QrCode: (props) => <Icon symbol="▣" label="qr code" {...props} />,
  Settings: (props) => <Icon symbol="⚙️" label="settings" {...props} />,
  PlusCircle: (props) => <Icon symbol="＋" label="plus" {...props} />,
  Filter: (props) => <Icon symbol="🔎" label="filter" {...props} />,
  CheckCircle2: (props) => <Icon symbol="✓" label="check" {...props} />,
};

const EVENTS = [
  {
    id: 1,
    title: "Friday Jam Night",
    time: "Today · 8:00 PM",
    audience: "Solo · Couples · Friends",
    vibe: ["Music", "High Energy", "Meet People"],
    price: 999,
    seats: 23,
    image: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: 2,
    title: "Kids Creative Morning",
    time: "Tomorrow · 10:00 AM",
    audience: "Families · Kids",
    vibe: ["Kids", "Creative", "Family"],
    price: 300,
    seats: 18,
    image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: 3,
    title: "Wellness + Chai Circle",
    time: "Sunday · 7:00 AM",
    audience: "Adults · Seniors",
    vibe: ["Wellness", "Calm", "Community"],
    price: 50,
    seats: 31,
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: 4,
    title: "Board Games Social",
    time: "Wednesday · 6:30 PM",
    audience: "Students · Working Folks",
    vibe: ["Games", "Easy Social", "Repeat"],
    price: 300,
    seats: 40,
    image: "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?q=80&w=1200&auto=format&fit=crop",
  },
];

const MOMENTS = [
  {
    id: 1,
    user: "Shruthi",
    type: "Family Circle",
    caption: "This felt like meeting old friends in a new city.",
    event: "Slow Sunday",
    likes: 42,
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: 2,
    user: "Anusha",
    type: "Music Circle",
    caption: "The jam night energy was unreal. More real-life, less scrolling.",
    event: "Friday Jam Night",
    likes: 77,
    image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: 3,
    user: "Siva",
    type: "Game Circle",
    caption: "Board games make strangers become teams in 10 minutes.",
    event: "Board Games Social",
    likes: 35,
    image: "https://images.unsplash.com/photo-1606503153255-59d8b8b82176?q=80&w=1200&auto=format&fit=crop",
  },
];

const CIRCLES = [
  { name: "Families with young kids", members: 128, match: "High", tags: ["Kids", "Weekend", "Safe"] },
  { name: "New to Bangalore", members: 94, match: "High", tags: ["Solo", "City", "Friends"] },
  { name: "Music & jamming tribe", members: 211, match: "Medium", tags: ["Music", "Friday", "Jam"] },
  { name: "Senior wellness circle", members: 52, match: "Medium", tags: ["Morning", "Wellness", "Calm"] },
];

const CAMPAIGNS = [
  { name: "Friday Jam Instagram Push", spend: 5000, bookings: 34, revenue: 32500, source: "Instagram" },
  { name: "WhatsApp Family Sunday", spend: 1200, bookings: 21, revenue: 12600, source: "WhatsApp" },
  { name: "Neighbourhood Wellness Trial", spend: 800, bookings: 38, revenue: 7600, source: "Referral" },
];

function getFilteredEvents(events, filter) {
  if (filter === "All") return events;
  return events.filter((event) => event.vibe.includes(filter) || event.audience.includes(filter));
}

function getCampaignMetrics(campaigns) {
  const totalRevenue = campaigns.reduce((sum, campaign) => sum + campaign.revenue, 0);
  const totalSpend = campaigns.reduce((sum, campaign) => sum + campaign.spend, 0);
  const totalBookings = campaigns.reduce((sum, campaign) => sum + campaign.bookings, 0);
  const roas = totalSpend > 0 ? Number((totalRevenue / totalSpend).toFixed(1)) : 0;
  return { totalRevenue, totalSpend, totalBookings, roas };
}

// Lightweight runtime checks to catch obvious data/model regressions in preview builds.
function runModelChecks() {
  console.assert(getFilteredEvents(EVENTS, "All").length === EVENTS.length, "All filter should return every event");
  console.assert(getFilteredEvents(EVENTS, "Music").some((event) => event.title === "Friday Jam Night"), "Music filter should include Friday Jam Night");
  const metrics = getCampaignMetrics(CAMPAIGNS);
  console.assert(metrics.totalRevenue === 52700, "Campaign revenue total should be 52,700");
  console.assert(metrics.totalSpend === 7000, "Campaign spend total should be 7,000");
  console.assert(metrics.totalBookings === 93, "Campaign bookings total should be 93");
  console.assert(metrics.roas === 7.5, "Campaign ROAS should be 7.5x");
}
runModelChecks();

function Pill({ children }) {
  return <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">{children}</span>;
}

function SectionTitle({ eyebrow, title, subtitle }) {
  return (
    <div className="mb-5">
      <div className="mb-1 text-xs font-bold uppercase tracking-[0.22em] text-orange-600">{eyebrow}</div>
      <h2 className="text-2xl font-bold tracking-tight text-slate-950">{title}</h2>
      {subtitle ? <p className="mt-1 max-w-2xl text-sm text-slate-500">{subtitle}</p> : null}
    </div>
  );
}

function EventCard({ event }) {
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }}>
      <Card className="overflow-hidden rounded-2xl border-slate-200 shadow-sm">
        <div className="relative h-40 overflow-hidden bg-slate-100">
          <img src={event.image} alt={event.title} className="h-full w-full object-cover" />
          <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 backdrop-blur">{event.time}</div>
          <div className="absolute bottom-3 right-3 rounded-full bg-slate-950/85 px-3 py-1 text-xs font-semibold text-white">₹{event.price}</div>
        </div>
        <CardContent className="p-4">
          <div className="mb-2 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-950">{event.title}</h3>
              <div className="mt-1 flex items-center gap-1 text-xs text-slate-500"><Icons.Users className="h-4 w-4" />{event.audience}</div>
            </div>
            <div className="rounded-xl bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">{event.seats} left</div>
          </div>
          <div className="mb-4 flex flex-wrap gap-2">{event.vibe.map((vibe) => <Pill key={vibe}>{vibe}</Pill>)}</div>
          <div className="flex gap-2">
            <Button className="flex-1 rounded-xl bg-orange-600 hover:bg-orange-700"><Icons.Ticket className="mr-2 h-4 w-4" />Book</Button>
            <Button variant="outline" className="rounded-xl"><Icons.Share2 className="h-4 w-4" /></Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function MomentCard({ moment }) {
  return (
    <Card className="overflow-hidden rounded-2xl border-slate-200 shadow-sm">
      <div className="h-44 overflow-hidden bg-slate-100"><img src={moment.image} alt={`${moment.user} moment`} className="h-full w-full object-cover" /></div>
      <CardContent className="p-4">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <div className="font-bold text-slate-950">{moment.user}</div>
            <div className="text-xs text-slate-500">{moment.type} · {moment.event}</div>
          </div>
          <Icons.ShieldCheck className="h-5 w-5 text-emerald-600" />
        </div>
        <p className="text-sm text-slate-600">{moment.caption}</p>
        <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
          <div className="flex items-center gap-1"><Icons.Heart className="h-4 w-4" /> {moment.likes}</div>
          <Button variant="ghost" size="sm" className="rounded-xl"><Icons.Share2 className="mr-2 h-4 w-4" />Share</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function AdminView() {
  const { totalRevenue, totalSpend, totalBookings, roas } = getCampaignMetrics(CAMPAIGNS);

  return (
    <div className="space-y-6">
      <SectionTitle eyebrow="Admin cockpit" title="Events, bookings and campaign control" subtitle="This is the internal operating layer that later becomes a separate performance marketing product." />
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="rounded-2xl"><CardContent className="p-5"><div className="text-sm text-slate-500">Tracked Revenue</div><div className="mt-1 text-2xl font-bold">₹{totalRevenue.toLocaleString()}</div></CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="p-5"><div className="text-sm text-slate-500">Tracked Spend</div><div className="mt-1 text-2xl font-bold">₹{totalSpend.toLocaleString()}</div></CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="p-5"><div className="text-sm text-slate-500">Campaign ROAS</div><div className="mt-1 text-2xl font-bold">{roas}x</div></CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="p-5"><div className="text-sm text-slate-500">Bookings</div><div className="mt-1 text-2xl font-bold">{totalBookings}</div></CardContent></Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-2xl border-orange-100 bg-orange-50/40">
          <CardContent className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold text-slate-950">Create Event</h3>
              <Icons.PlusCircle className="h-5 w-5 text-orange-600" />
            </div>
            <div className="grid gap-3">
              <div className="rounded-xl bg-white p-3 text-sm text-slate-600">Title: Friday Jam Night</div>
              <div className="rounded-xl bg-white p-3 text-sm text-slate-600">Audience: Solo · Couples · Friends</div>
              <div className="rounded-xl bg-white p-3 text-sm text-slate-600">Ticket: Single ₹999 · Couple ₹1799 · Group ₹3499</div>
              <Button className="rounded-xl bg-orange-600 hover:bg-orange-700">Publish Event</Button>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold text-slate-950">Campaign Attribution</h3>
              <Icons.Settings className="h-5 w-5 text-slate-500" />
            </div>
            <div className="space-y-3">
              {CAMPAIGNS.map((campaign) => (
                <div key={campaign.name} className="rounded-xl border border-slate-100 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-slate-900">{campaign.name}</div>
                      <div className="text-xs text-slate-500">{campaign.source} · Spend ₹{campaign.spend.toLocaleString()}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-emerald-700">₹{campaign.revenue.toLocaleString()}</div>
                      <div className="text-xs text-slate-500">{campaign.bookings} bookings</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function LRVibesV0App() {
  const [tab, setTab] = useState("home");
  const [filter, setFilter] = useState("All");

  const filteredEvents = useMemo(() => getFilteredEvents(EVENTS, filter), [filter]);

  const tabs = [
    ["home", Icons.Home, "Home"],
    ["events", Icons.CalendarDays, "Events"],
    ["moments", Icons.Camera, "Moments"],
    ["circles", Icons.Users, "Circles"],
    ["admin", Icons.Wallet, "Admin"],
  ];

  return (
    <div className="min-h-screen bg-[#FFF8F2] text-slate-950">
      <header className="sticky top-0 z-20 border-b border-orange-100 bg-[#FFF8F2]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-600 text-lg font-black text-white shadow-sm">LR</div>
            <div>
              <div className="text-xl font-black tracking-tight">LR Vibes</div>
              <div className="text-xs text-slate-500">Come out live. Live your life.</div>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-orange-100 bg-white px-4 py-2 text-sm text-slate-500 md:flex">
            <Icons.MapPin className="h-4 w-4 text-orange-600" /> JP Nagar, Bangalore
          </div>
          <Button className="rounded-xl bg-slate-950 hover:bg-slate-800"><Icons.QrCode className="mr-2 h-4 w-4" />My Pass</Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 pb-28">
        {tab === "home" && (
          <div className="space-y-8">
            <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-3xl bg-slate-950 p-6 text-white md:p-10">
              <div className="grid gap-8 md:grid-cols-2 md:items-center">
                <div>
                  <div className="mb-3 inline-flex items-center rounded-full bg-orange-500/15 px-3 py-1 text-sm font-medium text-orange-200"><Icons.Sparkles className="mr-2 h-4 w-4" />Tonight’s vibe: Music + safe social energy</div>
                  <h1 className="max-w-xl text-4xl font-black tracking-tight md:text-6xl">Find your people, plans and moments.</h1>
                  <p className="mt-4 max-w-lg text-slate-300">A verified closed community for real-world events, family circles, jamming nights, wellness mornings and city-level living.</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button className="rounded-xl bg-orange-600 hover:bg-orange-700"><Icons.Ticket className="mr-2 h-4 w-4" />Book Tonight</Button>
                    <Button variant="secondary" className="rounded-xl"><Icons.UserPlus className="mr-2 h-4 w-4" />Invite Friends</Button>
                  </div>
                </div>
                <div className="rounded-3xl bg-white/10 p-4 backdrop-blur">
                  <EventCard event={EVENTS[0]} />
                </div>
              </div>
            </motion.section>

            <section>
              <SectionTitle eyebrow="Daily habit loop" title="Community moments from real events" subtitle="Not endless scrolling. Every post is anchored to a real gathering, event or circle." />
              <div className="grid gap-5 md:grid-cols-3">{MOMENTS.map((moment) => <MomentCard key={moment.id} moment={moment} />)}</div>
            </section>

            <section>
              <SectionTitle eyebrow="Bring your network" title="Plans for you, your kids, parents and friends" />
              <div className="grid gap-4 md:grid-cols-4">
                {[
                  ["For Kids", "Creative mornings, games, parent-child circles"],
                  ["For Parents", "Wellness, music, safe social evenings"],
                  ["For Friends", "Jamming, comedy, games, premium nights"],
                  ["For Seniors", "Morning wellness, chai circles, calm communities"],
                ].map(([title, description]) => (
                  <Card key={title} className="rounded-2xl border-orange-100 bg-white">
                    <CardContent className="p-5">
                      <Icons.CheckCircle2 className="mb-4 h-6 w-6 text-orange-600" />
                      <h3 className="font-bold">{title}</h3>
                      <p className="mt-1 text-sm text-slate-500">{description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </div>
        )}

        {tab === "events" && (
          <div>
            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionTitle eyebrow="Discover" title="What’s happening at The Living Root" subtitle="Events are filtered by vibe, audience type and social intent." />
              <div className="flex flex-wrap gap-2">
                {["All", "Music", "Kids", "Wellness", "Games"].map((item) => (
                  <Button key={item} onClick={() => setFilter(item)} variant={filter === item ? "default" : "outline"} className={`rounded-xl ${filter === item ? "bg-orange-600 hover:bg-orange-700" : ""}`}><Icons.Filter className="mr-2 h-4 w-4" />{item}</Button>
                ))}
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">{filteredEvents.map((event) => <EventCard key={event.id} event={event} />)}</div>
          </div>
        )}

        {tab === "moments" && (
          <div>
            <div className="mb-6 flex items-end justify-between gap-4">
              <SectionTitle eyebrow="Moments" title="Mini-Insta, but only for real-life experiences" subtitle="Every moment must be tagged to an event, venue or structured community circle." />
              <Button className="rounded-xl bg-orange-600 hover:bg-orange-700"><Icons.Camera className="mr-2 h-4 w-4" />Share Moment</Button>
            </div>
            <div className="grid gap-5 md:grid-cols-3">{MOMENTS.concat(MOMENTS).map((moment, index) => <MomentCard key={`${moment.id}-${index}`} moment={moment} />)}</div>
          </div>
        )}

        {tab === "circles" && (
          <div>
            <SectionTitle eyebrow="Verified circles" title="Find people like you through events, not random DMs" subtitle="Closed verified community. Connections happen through structured groups and events only." />
            <div className="grid gap-5 md:grid-cols-2">
              {CIRCLES.map((circle) => (
                <Card key={circle.name} className="rounded-2xl border-slate-200 shadow-sm">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold">{circle.name}</h3>
                        <div className="mt-1 text-sm text-slate-500">{circle.members} verified members · Match: {circle.match}</div>
                      </div>
                      <Icons.ShieldCheck className="h-6 w-6 text-emerald-600" />
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">{circle.tags.map((tag) => <Pill key={tag}>{tag}</Pill>)}</div>
                    <div className="mt-5 flex gap-2">
                      <Button className="rounded-xl bg-orange-600 hover:bg-orange-700"><Icons.Users className="mr-2 h-4 w-4" />Join via Event</Button>
                      <Button variant="outline" className="rounded-xl"><Icons.Share2 className="mr-2 h-4 w-4" />Share</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {tab === "admin" && <AdminView />}
      </main>

      <nav className="fixed bottom-4 left-1/2 z-30 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 rounded-3xl border border-orange-100 bg-white/95 p-2 shadow-2xl backdrop-blur-xl">
        <div className="grid grid-cols-5 gap-1">
          {tabs.map(([key, TabIcon, label]) => (
            <button key={key} onClick={() => setTab(key)} className={`flex flex-col items-center justify-center rounded-2xl px-2 py-2 text-xs font-semibold transition ${tab === key ? "bg-orange-600 text-white" : "text-slate-500 hover:bg-orange-50 hover:text-orange-700"}`}>
              <TabIcon className="mb-1 h-5 w-5" />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
