"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { Languages, LocateFixed, Mic, Send } from "lucide-react";
import { fetchNearbyPHCs } from "@/lib/maps";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import ResultCard from "@/components/ResultCard";
import PHCCard from "@/components/PHCCard";
import WhatsAppUI from "@/components/WhatsAppUI";

const PHCMap = dynamic(() => import("@/components/PHCMap"), { ssr: false });

const uiText = {
  en: {
    title: "AyushBot",
    subtitle: "Multilingual Rural Health AI Agent",
    placeholder: "Describe symptoms... e.g. fever, cough, chest pain",
    locate: "Get my location",
  },
  hi: {
    title: "आयुषबॉट",
    subtitle: "ग्रामीण स्वास्थ्य AI सहायक",
    placeholder: "लक्षण लिखें... जैसे बुखार, खांसी, दर्द",
    locate: "लोकेशन लें",
  },
};

export default function ChatUI() {
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState("en");
  const [messages, setMessages] = useState([
    { id: "m0", role: "assistant", content: "Namaste! Tell me your symptoms for instant triage." },
  ]);
  const [triage, setTriage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [phcs, setPhcs] = useState([]);
  const [location, setLocation] = useState(null);
  const [useWhatsApp, setUseWhatsApp] = useState(false);
  const [appointments, setAppointments] = useState([]);

  const t = uiText[language];

  const riskGlow = useMemo(() => {
    if (!triage) return "shadow-cyan-500/20";
    if (triage.risk === "Emergency") return "shadow-rose-500/40";
    if (triage.risk === "Medium") return "shadow-amber-500/40";
    return "shadow-emerald-500/40";
  }, [triage]);

  const requestLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setLocation({ lat: 28.6139, lng: 77.209 })
    );
  };

  useEffect(() => {
    requestLocation();
  }, []);

  useEffect(() => {
    if (!location) return;
    fetchNearbyPHCs(location.lat, location.lng).then(setPhcs);
  }, [location]);

  const startVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recog = new SpeechRecognition();
    recog.lang = language === "hi" ? "hi-IN" : "en-IN";
    recog.onresult = (event) => setInput((prev) => `${prev} ${event.results[0][0].transcript}`.trim());
    recog.start();
  };

  const sendForTriage = async () => {
    if (!input.trim()) return;
    const userMessage = { id: crypto.randomUUID(), role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const triageRes = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptoms: input, language }),
      });
      const triageData = await triageRes.json();
      const result = triageData.triage;
      setTriage(result);
      const assistantContent = `${result.risk} risk: ${result.condition}. ${result.action}`;
      const assistantMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: assistantContent,
      };
      setMessages((prev) => [...prev, assistantMessage]);

      if (useWhatsApp) {
        const waRes = await fetch("/api/whatsapp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: input, language }),
        });
        const waData = await waRes.json();
        setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "assistant", content: waData.reply }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: "assistant", content: "Network issue. Showing safe fallback guidance." },
      ]);
    } finally {
      setInput("");
      setLoading(false);
    }
  };

  return (
    <main className="soft-grid mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-6 md:gap-8 md:px-8 md:py-10">
      <motion.section
        className="glass-card rounded-3xl p-6 md:p-8"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{t.title}</h1>
            <p className="mt-1 text-sm leading-relaxed text-white/70 md:text-base">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Button variant="secondary" size="sm" onClick={() => setLanguage((l) => (l === "en" ? "hi" : "en"))}>
              <Languages className="h-4 w-4" /> {language === "en" ? "English" : "हिंदी"}
            </Button>
            <div className="flex items-center gap-2">
              <Switch checked={useWhatsApp} onCheckedChange={setUseWhatsApp} />
              <span>Use WhatsApp Mode</span>
            </div>
          </div>
        </div>
      </motion.section>

      <section className="grid gap-5 md:grid-cols-5">
        <Card className={`md:col-span-3 p-5 shadow-2xl ${riskGlow}`}>
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="text-sm font-medium text-white/80">Health Chat</h2>
            <span className="text-xs text-white/50">Fast response in under 3s</span>
          </div>
          <div className="max-h-[420px] space-y-3 overflow-y-auto rounded-2xl border border-white/10 bg-black/20 p-4">
            <AnimatePresence>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.22 }}
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-6 shadow-md ${msg.role === "user" ? "ml-auto bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950" : "border border-white/15 bg-white/10 text-white"}`}
                >
                  {msg.content}
                </motion.div>
              ))}
            </AnimatePresence>
            {loading && <Skeleton className="h-10 w-48 rounded-2xl" />}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-2">
            <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t.placeholder} />
            <Button size="icon" variant="secondary" onClick={startVoice} aria-label="Voice input">
              <Mic className="h-4 w-4" />
            </Button>
            <Button size="icon" onClick={sendForTriage} aria-label="Send symptoms">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </Card>

        <div className="space-y-5 md:col-span-2">
          {useWhatsApp && <WhatsAppUI messages={messages.slice(-6)} />}
          <ResultCard triage={triage} />
          {!!appointments.length && (
            <Card className="p-4 text-xs leading-relaxed text-white/80">
              Latest booking: {appointments[appointments.length - 1].phc} at {appointments[appointments.length - 1].slot} with {appointments[appointments.length - 1].doctor}
            </Card>
          )}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">Nearby PHCs</h2>
            <Button size="sm" variant="outline" onClick={requestLocation}>
              <LocateFixed className="mr-2 h-4 w-4" /> {t.locate}
            </Button>
          </div>
          <PHCMap userLocation={location} phcs={phcs} />
        </Card>

        <div className="grid gap-3 sm:grid-cols-2">
          {(phcs || []).slice(0, 4).map((phc) => (
            <PHCCard key={phc.id} phc={phc} onBooked={(data) => setAppointments((prev) => [...prev, data])} />
          ))}
        </div>
      </section>
    </main>
  );
}
