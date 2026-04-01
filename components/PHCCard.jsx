"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CalendarCheck2, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";

const slots = ["09:00 AM", "10:30 AM", "12:00 PM", "03:00 PM", "05:00 PM"];
const doctors = ["Dr. Sharma", "Dr. Singh", "Dr. Iqbal", "Dr. Verma"];

export default function PHCCard({ phc, onBooked }) {
  const [open, setOpen] = useState(false);
  const [slot, setSlot] = useState(slots[1]);
  const doctor = useMemo(() => doctors[Number(phc.id) % doctors.length], [phc.id]);

  return (
    <>
      <motion.div whileHover={{ y: -5, scale: 1.01 }} transition={{ duration: 0.2 }}>
        <Card className="h-full overflow-hidden">
          <div className="h-0.5 w-full bg-gradient-to-r from-cyan-400/70 via-sky-400/70 to-emerald-400/70" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-cyan-300" /> {phc.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-white/75">
            <p>{phc.distanceKm?.toFixed(2)} km away</p>
            <p>{phc.open || "Status unknown"}</p>
            <Button className="mt-2 w-full" size="sm" onClick={() => setOpen(true)}>
              Book Appointment
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Book at {phc.name}</h3>
            <p className="text-sm text-white/70">Doctor on duty: {doctor}</p>
            <div className="grid grid-cols-2 gap-2">
              {slots.map((t) => (
                <button
                  key={t}
                  onClick={() => setSlot(t)}
                  className={`rounded-lg border px-3 py-2 text-sm ${slot === t ? "border-cyan-300 bg-cyan-500/20" : "border-white/20 bg-white/5"}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <DialogClose asChild>
                <Button variant="secondary" className="flex-1">
                  Cancel
                </Button>
              </DialogClose>
              <Button
                className="flex-1"
                onClick={() => {
                  onBooked({ phc: phc.name, slot, doctor, time: new Date().toISOString() });
                  setOpen(false);
                }}
              >
                <CalendarCheck2 className="h-4 w-4" /> Confirm
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
