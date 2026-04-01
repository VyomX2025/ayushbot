"use client";

import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

export default function WhatsAppUI({ messages }) {
  return (
    <div className="glass-card overflow-hidden rounded-2xl border border-emerald-300/25">
      <div className="flex items-center gap-2 bg-gradient-to-r from-emerald-600/80 to-emerald-500/70 px-4 py-3 text-sm font-semibold">
        <MessageCircle className="h-4 w-4" /> WhatsApp Mode
      </div>
      <div className="max-h-72 space-y-2 overflow-y-auto bg-emerald-950/20 p-3">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.2 }}
            className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-md ${msg.role === "user" ? "ml-auto bg-emerald-500/80 text-black" : "bg-white text-black"}`}
          >
            {msg.content}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
