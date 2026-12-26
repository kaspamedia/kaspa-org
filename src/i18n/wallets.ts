import spanishWalletSummariesSource from "../../messages/es/wallets.json" with { type: "json" };
import frenchWalletSummariesSource from "../../messages/fr/wallets.json" with { type: "json" };
import chineseWalletSummariesSource from "../../messages/zh-CN/wallets.json" with { type: "json" };
import russianWalletSummariesSource from "../../messages/ru/wallets.json" with { type: "json" };
import germanWalletSummariesSource from "../../messages/de/wallets.json" with { type: "json" };
import indonesianWalletSummariesSource from "../../messages/id-ID/wallets.json" with { type: "json" };
import brazilianPortugueseWalletSummariesSource from "../../messages/pt-BR/wallets.json" with { type: "json" };
import japaneseWalletSummariesSource from "../../messages/ja/wallets.json" with { type: "json" };
import koreanWalletSummariesSource from "../../messages/ko/wallets.json" with { type: "json" };

import type { KaspaWallet } from "../app/hodl/wallet-finder/types.ts";
import { kaspaWallets, type WalletId } from "../data/wallets.ts";
import type { Locale } from "./locale-registry.ts";

type WalletCopy = {
  summary: string;
  compatibilityNote?: string;
  advisoryHeading?: string;
  advisoryNote?: string;
  advisoryLinkLabel?: string;
};
type WalletCatalog = Readonly<Record<WalletId, WalletCopy>>;

const walletCatalogs = {
  es: spanishWalletSummariesSource,
  fr: frenchWalletSummariesSource,
  "zh-CN": chineseWalletSummariesSource,
  ru: russianWalletSummariesSource,
  de: germanWalletSummariesSource,
  "id-ID": indonesianWalletSummariesSource,
  "pt-BR": brazilianPortugueseWalletSummariesSource,
  ja: japaneseWalletSummariesSource,
  ko: koreanWalletSummariesSource,
} satisfies Record<Exclude<Locale, "en">, WalletCatalog>;

// Catalogs contain only the copy. Both links stay in the canonical record.
export function getWalletCopy(wallet: KaspaWallet): WalletCopy {
  const { summary, compatibility, securityAdvisory } = wallet;
  return {
    summary,
    ...(compatibility ? { compatibilityNote: compatibility.note } : {}),
    ...(securityAdvisory
      ? {
          advisoryHeading: securityAdvisory.heading,
          advisoryNote: securityAdvisory.note,
          advisoryLinkLabel: securityAdvisory.linkLabel,
        }
      : {}),
  };
}

export function localizeWalletCatalog(
  locale: Locale,
  catalog: Readonly<Record<string, unknown>>,
): KaspaWallet[] {
  const walletIds = kaspaWallets.map((wallet) => wallet.id).sort();
  const catalogIds = Object.keys(catalog).sort();
  if (JSON.stringify(catalogIds) !== JSON.stringify(walletIds)) {
    throw new Error(`Wallet copy for ${locale} must exactly match wallet IDs`);
  }

  return kaspaWallets.map((wallet) => {
    const copy = catalog[wallet.id];
    if (typeof copy !== "object" || copy === null || Array.isArray(copy)) {
      throw new Error(
        `Wallet copy for ${wallet.id}:${locale} must be an object`,
      );
    }
    const expectedKeys = Object.keys(getWalletCopy(wallet)).sort();
    if (
      JSON.stringify(Object.keys(copy).sort()) !== JSON.stringify(expectedKeys)
    ) {
      throw new Error(
        `Wallet copy for ${wallet.id}:${locale} must contain exactly ${expectedKeys.join(", ")}`,
      );
    }

    const text = (key: keyof WalletCopy) => {
      const value = (copy as Record<string, unknown>)[key];
      if (typeof value !== "string" || !value.trim()) {
        throw new Error(
          `Wallet ${key} for ${wallet.id}:${locale} must be a non-empty string`,
        );
      }
      return value;
    };

    const localized = { ...wallet, summary: text("summary") };
    if (wallet.compatibility) {
      localized.compatibility = {
        ...wallet.compatibility,
        note: text("compatibilityNote"),
      };
    }
    if (wallet.securityAdvisory) {
      localized.securityAdvisory = {
        link: wallet.securityAdvisory.link,
        heading: text("advisoryHeading"),
        note: text("advisoryNote"),
        linkLabel: text("advisoryLinkLabel"),
      };
    }
    return localized;
  });
}

export function getLocalizedWallets(locale: Locale): KaspaWallet[] {
  if (locale === "en") return kaspaWallets.map((wallet) => ({ ...wallet }));
  return localizeWalletCatalog(locale, walletCatalogs[locale]);
}
