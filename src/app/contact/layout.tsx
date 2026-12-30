import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  path: "/contact",
  title: "Contact Dan Semenescu",
  description:
    "Partnership, press, investment or consulting: write a short, structured message that goes straight to Dan by email or WhatsApp.",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
