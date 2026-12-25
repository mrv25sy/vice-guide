import { createFileRoute } from "@tanstack/react-router";
import { useCatalogVersion, useCatalogReady, useCatalogItemsReady, sectionHidden as h, homepageOrder, customSections, products, type BannerPlacement } from "@/data/products";
import { normalizeHomepageOrder } from "@/data/homepage-order";
import { Hero } from "@/components/site/Hero";
import { StorePlaceholder, CatalogPlaceholder } from "@/components/site/StorePlaceholder";
import { imageMeta, logoShareImage, pageUrl } from "@/lib/share-images";
import { DropsSection, SinglesSection, BundlesSection, CommunitySection, CustomSections, CrewBanner, InstagramSection } from "@/components/site/Sections";

const title = "Vice — Street calls, we answer";
const description = "Vice is a Syrian streetwear brand. Drops, singles and bundles, shipping to all Syrian governorates.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl("/") },
      ...imageMeta(logoShareImage),
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/") }],
  }),
  component: Index,
});

function Index() {
  const v = useCatalogVersion();
  const ready = useCatalogReady();
  const itemsReady = useCatalogItemsReady();
  const names = [...customSections.map((s) => s.name), ...products.filter((p) => p.type.startsWith("section:")).map((p) => p.type.slice(8))];
  const order = normalizeHomepageOrder(homepageOrder, names);
  const renderSection = (id: string) => {
    if (id.startsWith("banner-")) return !h(id) ? <CrewBanner key={id} placement={id.slice(7) as BannerPlacement} /> : null;
    if (id.startsWith("section:")) return itemsReady && !h("custom") ? <CustomSections key={id} name={id.slice(8)} /> : null;
    if (h(id)) return null;
    switch (id) {
      case "drops": return itemsReady ? <DropsSection key={id} /> : null;
      case "singles": return itemsReady ? <SinglesSection key={id} /> : null;
      case "bundles": return itemsReady ? <BundlesSection key={id} /> : null;
      case "community": return <CommunitySection key={id} />;
      case "instagram": return <InstagramSection key={id} />;
      default: return null;
    }
  };
  return (
    <div className="contents">
      {!ready && <StorePlaceholder />}
      <Hero />
      {ready && !itemsReady && (!h("drops") || !h("singles") || !h("custom") || !h("bundles")) && <CatalogPlaceholder />}
      {order.map(renderSection)}
    </div>
  );
}
