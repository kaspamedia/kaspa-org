import { load, type CheerioAPI } from "cheerio";
import TurndownService from "turndown";
import hodl from "../messages/en/hodl.json" with { type: "json" };
import { initialFilters } from "../src/app/hodl/wallet-finder/constants.ts";
import {
  WALLET_CRITERIA_IDS,
  WALLET_DISPLAY_RATINGS,
  type WalletDisplayRating,
} from "../src/app/hodl/wallet-finder/taxonomy.ts";
import { createWalletFinderModel } from "../src/app/hodl/wallet-finder/walletModel.ts";
import { kaspaWallets } from "../src/data/wallets.ts";

// Tooltips are mounted only on interaction. Use the unfiltered finder's own
// ratings and English copy before the general export removes its buttons.
function prepareWalletList($: CheerioAPI) {
  const list = $("main [data-wallet-list]").removeAttr("hidden");
  if (!list.length) return;
  list.children(":not(.grid)").remove();
  list.find("img").remove();

  const { criteria, ratings, operatingSystems, transparencySurfaces } =
    hodl.walletFinder;
  const guide = $("<ul>");
  for (const id of WALLET_CRITERIA_IDS) {
    const explanations: Partial<Record<WalletDisplayRating, string>> =
      ratings.explanations[id];
    for (const rating of WALLET_DISPLAY_RATINGS) {
      const text = explanations[rating];
      if (text)
        guide.append(
          $("<li>").text(`${criteria[id].label} — ${ratings[rating]}. ${text}`),
        );
    }
  }
  list.before(
    $("<h3>").text("How to read wallet ratings"),
    $("<p>").text(`${ratings.mixed} — ${ratings.mixedExplanation}`),
    guide,
    $("<h3>").text("Wallet comparisons"),
  );

  const { matches } = createWalletFinderModel(kaspaWallets, initialFilters);
  const cards = list.children(".grid").children();
  if (cards.length !== matches.length)
    throw new Error("Incomplete wallet list");
  cards.each((index, element) => {
    const card = $(element);
    const { wallet, presentation } = matches[index];
    const controls = card.children(".grid");
    if (
      card.find("h4").text().trim() !== wallet.title ||
      controls.length !== 1
    ) {
      throw new Error(`Cannot match rating controls for ${wallet.title}`);
    }
    const checks = $("<ul>");
    for (const id of WALLET_CRITERIA_IDS) {
      const label = criteria[id].label;
      const rating = ratings[presentation.ratings[id]];
      const item = $("<li>").text(`${label} — ${rating}`);
      const breakdown = $("<ul>");
      for (const group of presentation.breakdowns[id]) {
        const platforms = group.platforms.map((os) => {
          const name = operatingSystems[os];
          if (id !== "transparency") return name;
          return os === "hardware"
            ? transparencySurfaces.firmware
            : transparencySurfaces.application.replace("{platform}", name);
        });
        breakdown.append(
          $("<li>").text(`${platforms.join(", ")} — ${ratings[group.rating]}`),
        );
      }
      if (breakdown.children().length) item.append(breakdown);
      checks.append(item);
    }
    controls.replaceWith(checks);
    if (wallet.compatibility) {
      const { note, link } = wallet.compatibility;
      checks.after($("<p>").append($("<a>").attr("href", link).text(note)));
    }
  });
}

export function extractPage(html: string, url: string) {
  const $ = load(html);
  if ($('meta[name="robots"]').attr("content")?.includes("noindex")) {
    throw new Error(`Cannot publish noindex page: ${url}`);
  }
  const title = $("title").text().trim();
  const description = $('meta[name="description"]').attr("content")?.trim();
  const main = $("main");
  if (!title || !description || main.length !== 1) {
    throw new Error(`Expected title, description and one main element: ${url}`);
  }
  prepareWalletList($);
  main
    .find(
      "script, style, svg, canvas, iframe, nav, header, aside, [role=navigation], select, input, textarea, [hidden], [aria-hidden=true], .animate-flicker-in",
    )
    .remove();
  // Copy buttons can contain documentation. Keep their code, not the controls.
  main.find("button").each((_, element) => {
    const button = $(element);
    const code = button.find("code");
    if (code.length) {
      button.replaceWith($("<pre>").append(code));
    } else {
      button.remove();
    }
  });
  main.find("a[href]").each((_, element) => {
    const link = $(element);
    const target = new URL(link.attr("href")!, url);
    if (!["https:", "http:", "mailto:"].includes(target.protocol)) {
      link.replaceWith(link.text());
    } else {
      link.attr("href", target.href);
    }
  });
  // Keep image labels (for example, exchange names) without image payloads.
  main.find("img").each((_, element) => {
    const image = $(element);
    image.replaceWith($("<span>").text(image.attr("alt") ?? ""));
  });
  main.find("source, video, audio").remove();
  // The roadmap has desktop and mobile copies of its floating navigation.
  main.find("#page-next .page-sections-scope").remove();
  // Separate adjacent labels that rely on CSS gaps in the browser.
  main
    .find("#page-next, [data-wallet-list]")
    .find(".flex > span, .flex > a")
    .after(" ");
  const markdown = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
  })
    .turndown(main.html() ?? "")
    .replace(/[ \t]+$/gm, "");
  if (markdown.length < 100) throw new Error(`Empty page content: ${url}`);
  return { title, description, url, markdown };
}
