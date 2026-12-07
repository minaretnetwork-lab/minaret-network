"use client";

import { Phone, Mail, Globe, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { incrementContactClick } from "@/lib/actions/sponsored";

interface Props {
  professionalId: string;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  websiteLabel?: string | null;
  whatsappHref?: string | null;
  isLoggedIn: boolean;
  existingConversationId?: string | null;
}

function track(professionalId: string, type: "phone" | "email" | "whatsapp") {
  const key = `contact_click_${professionalId}_${type}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {}
  incrementContactClick(professionalId, type).catch(() => {});
}

export function ContactLinks({
  professionalId,
  phone,
  email,
  website,
  websiteLabel,
  whatsappHref,
  isLoggedIn,
  existingConversationId,
}: Props) {
  return (
    <>
      <div className="mt-5 space-y-2">
        {phone && (
          <a
            href={`tel:${phone}`}
            onClick={() => track(professionalId, "phone")}
            className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-green-700 w-full justify-center"
          >
            <Phone className="h-4 w-4 flex-shrink-0" />
            {phone}
          </a>
        )}
        {email && (
          <a
            href={`mailto:${email}`}
            onClick={() => track(professionalId, "email")}
            className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-green-700 w-full justify-center break-all"
          >
            <Mail className="h-4 w-4 flex-shrink-0" />
            {email}
          </a>
        )}
        {website && (
          <a href={website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-green-700 w-full justify-center">
            <Globe className="h-4 w-4 flex-shrink-0" />
            {websiteLabel ?? website}
          </a>
        )}
      </div>

      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track(professionalId, "whatsapp")}
          className="mt-4 flex"
        >
          <Button className="w-full bg-green-500 hover:bg-green-600 text-white gap-2">
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </Button>
        </a>
      )}

      {isLoggedIn && existingConversationId && (
        <Link href={`/dashboard/messages/${existingConversationId}`} className="mt-2 flex">
          <Button variant="outline" className="w-full gap-2 border-emerald-300 text-emerald-700 hover:bg-emerald-50">
            <MessageCircle className="h-4 w-4" />
            Continue chat
          </Button>
        </Link>
      )}
    </>
  );
}
