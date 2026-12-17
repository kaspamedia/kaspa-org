import MarketingPageShell from "@/app/components/MarketingPageShell";
import RoadmapList from "@/app/roadmap/RoadmapList";
import roadmap from "@/data/roadmap.json";
import { getRouteMessages } from "@/i18n/messages";
import {
  createLocalizedPageAdapter,
  type LocalizedPageProps,
} from "@/i18n/page-route";

const routeId = "roadmap";
const pageRoute = createLocalizedPageAdapter(routeId);

export const dynamicParams = false;

export function generateStaticParams() {
  return pageRoute.generateStaticParams();
}

export function generateMetadata(props: LocalizedPageProps) {
  return pageRoute.generateMetadata(props);
}

export default async function RoadmapRoute({ params }: LocalizedPageProps) {
  const { locale } = await pageRoute.resolve(params);
  const { page } = getRouteMessages(locale, routeId);

  return (
    <MarketingPageShell>
      <div className="mx-auto max-w-[900px] px-6 pt-28 pb-24 lg:pt-36">
        <header className="mb-8 md:mb-10">
          <h1 className="text-primary text-[clamp(2rem,4.6vw,2.875rem)] leading-[1.08] font-normal tracking-[-0.045em]">
            {page.heading}
          </h1>
          <p className="text-secondary mt-4 max-w-[560px] text-[16px] leading-relaxed md:text-[17px]">
            {page.intro}
          </p>
        </header>
        {locale !== roadmap.contentLanguage ? (
          <p className="text-secondary mb-4 text-sm">{page.languageNote}</p>
        ) : null}
        <RoadmapList
          contentLanguage={roadmap.contentLanguage}
          copy={page}
          entries={roadmap.entries}
        />
      </div>
    </MarketingPageShell>
  );
}
