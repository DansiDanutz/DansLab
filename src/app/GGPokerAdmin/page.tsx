import GuideClient from "@/components/ggpoker-guide/GuideClient";
import { GUIDE_CHAPTERS } from "@/lib/ggpoker-guide/data";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  path: "/GGPokerAdmin",
  title: "GGPokerAdmin: Ghidul complet OpenPlayers",
  description:
    "Învață administrarea OpenPlayers (fost DanGG), pas cu pas: toate cele 18 secțiuni, Marketplace, utilizatori, mese, turnee, backup, exemple și exerciții interactive. Ghid complet în română.",
  locale: "ro_RO",
  social: {
    title: "OpenPlayers, explicat. Ghidul complet de administrare",
    description:
      "De la primul clic la operarea zilnică. Instrucțiuni în română, exemple, căutare și exerciții pentru fiecare secțiune din admin.",
  },
});

export default function GGPokerAdminGuidePage() {
  return <GuideClient chapters={GUIDE_CHAPTERS} />;
}
