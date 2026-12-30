import GuideClient from "@/components/ggpoker-guide/GuideClient";
import { GUIDE_CHAPTERS } from "@/lib/ggpoker-guide/data";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  path: "/GGPokerAdmin",
  title: "Ghid de administrare OpenPlayers",
  description:
    "Învață administrarea OpenPlayers (fost DanGG) pas cu pas: 18 capitole despre utilizatori, mese, turnee și backup, cu exemple și exerciții.",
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
