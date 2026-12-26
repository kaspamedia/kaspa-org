"use client";

import { useTranslations } from "next-intl";
import type { RefObject } from "react";

import ExternalLink from "../../components/ExternalLink";
import { ArrowUpRightIcon } from "../../components/icons";
import { exchanges } from "../content";
import { JourneyStepHeader } from "../ui";

export default function BuySection({
  headingRef,
}: {
  headingRef?: RefObject<HTMLHeadingElement | null>;
}) {
  const t = useTranslations("hodl");

  return (
    <section
      id="buy"
      className="scroll-mt-32 px-6 py-20 md:scroll-mt-40 md:px-12 lg:px-20 lg:py-32"
    >
      <div className="mx-auto max-w-7xl lg:pl-[96px]">
        <JourneyStepHeader
          step={2}
          title={t("buy.heading")}
          description={t("buy.description")}
          headingRef={headingRef}
        />

        <div className="mt-12">
          <div className="grid grid-cols-4 overflow-hidden rounded-[20px] lg:grid-cols-8">
            {exchanges.map((exchange) => (
              <ExternalLink
                key={exchange.name}
                href={exchange.url}
                className="group relative flex aspect-square items-center justify-center transition-opacity hover:opacity-80"
                style={{ background: exchange.bg }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={exchange.logo}
                  alt={exchange.name}
                  loading="lazy"
                  width={exchange.logoWidth}
                  height={exchange.logoHeight}
                  className="h-auto w-[60%] max-w-[120px]"
                />
              </ExternalLink>
            ))}
            <ExternalLink
              href="https://coinmarketcap.com/currencies/kaspa/#Markets"
              className="col-span-2 flex items-center justify-center gap-[0.52em] bg-white px-1 text-center text-[clamp(14px,1.45vw,20px)] font-[550] tracking-[-0.02em] text-[#1a1a1e] transition-opacity hover:opacity-80 [&>svg]:size-[0.76em] [&>svg]:shrink-0"
            >
              {t("buy.moreExchanges")}
              <ArrowUpRightIcon />
            </ExternalLink>
          </div>
        </div>
      </div>
    </section>
  );
}
