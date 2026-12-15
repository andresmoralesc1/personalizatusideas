"use client";

import * as React from "react";
import { Check, Copy, X } from "lucide-react";
import {
  Henry,
  ExperienceBadge,
  MarkerHighlight,
  NoWrap,
  SoftBreak,
  PenUnderline,
  NotebookPixelCursor,
  useMediaQuery,
  type HenryAvatar,
  type HenryExperience,
  type HenryNavItem,
} from "@/components/ui/henry";
import { extractInstagramHandle, type TenantMeta } from "@/components/tenant-layout";
import type { ProductItem } from "@/components/client-interactions";
import {
  BASE_PRODUCT_SPECS,
  STUDIO_CATALOG_EXTRAS,
  VOLUME_TIERS,
  WORKSHOP_FORMATS,
  WORKSHOP_STEPS,
  type CatalogCategory,
  type CatalogItemDetail,
  type WorkshopFormatId,
} from "@/lib/brand-data";
import { cn, formatCOP, normalizeWhatsAppUrl } from "@/lib/utils";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

const HERO_NAV: HenryNavItem[] = [
  { label: "Inicio", key: "i", href: "#inicio", current: true },
  { label: "Formatos", key: "f", href: "#formatos" },
  { label: "Catálogo", key: "c", href: "#catalogo" },
  { label: "Montaje", key: "m", href: "#montaje" },
  { label: "Taller", key: "t", href: "#taller" },
];

const HERO_AVATARS: HenryAvatar[] = [
  { src: "/media/studio/producto-camiseta-dtf.jpg", alt: "Camiseta algodón 190g estampada en DTF" },
  { src: "/media/studio/producto-taza-ceramica.jpg", alt: "Taza en cerámica horneada 11 oz" },
  { src: "/media/studio/producto-medias-mascota.jpg", alt: "Medias personalizadas con retrato de mascota" },
];

const HERO_EXPERIENCES: Record<"dtf" | "ceramica" | "medias", HenryExperience> = {
  dtf: {
    label: "Algodón DTF 190g",
    role: "Prenda unisex · +50 lavadas",
    period: "$50.000 COP · 24–48h Cali",
    chip: "bg-nb-tag-freelance",
    dot: "bg-nb-dot-freelance",
  },
  ceramica: {
    label: "Cerámica 11 oz",
    role: "Sublimación HD horneada 200 °C",
    period: "$17.000 COP · Mismo día",
    chip: "bg-nb-tag-startup",
    dot: "bg-nb-dot-startup",
  },
  medias: {
    label: "Medias Mascota",
    role: "Recorte manual de tu perro o gato",
    period: "$6.000 COP · Desde 1 par",
    chip: "bg-nb-tag-studio",
    dot: "bg-nb-dot-studio",
  },
};

const CATALOG_CATEGORIES: CatalogCategory[] = [
  "Todas",
  "Textil DTF",
  "Cerámica",
  "Mascotas & Regalos",
];

function centsToCOP(priceCents: number): number {
  return Math.round(priceCents / 100);
}

function buildCatalogList(products: ProductItem[]): CatalogItemDetail[] {
  const enrichedBase: CatalogItemDetail[] = products.map((item, idx) => {
    const spec = BASE_PRODUCT_SPECS[item.id];
    const fallbackFormat: WorkshopFormatId =
      idx === 1 ? "taza" : idx === 2 ? "medias" : "camiseta";
    const fallbackCategory: Exclude<CatalogCategory, "Todas"> =
      idx === 1 ? "Cerámica" : idx === 2 ? "Mascotas & Regalos" : "Textil DTF";

    return {
      ...item,
      code: spec?.code ?? `REF. 0${idx + 1}`,
      categoryTag: spec?.categoryTag ?? fallbackCategory,
      material: spec?.material ?? "Insumo seleccionado en taller",
      technique: spec?.technique ?? "Estampación DTF o sublimación HD",
      turnaround: spec?.turnaround ?? "24 – 48 horas en Cali",
      care: spec?.care ?? "Lavar con agua fría y jabón suave.",
      formatId: spec?.formatId ?? fallbackFormat,
    };
  });

  const existingIds = new Set(enrichedBase.map((p) => p.id));
  const extras = STUDIO_CATALOG_EXTRAS.filter((extra) => !existingIds.has(extra.id));

  return [...enrichedBase, ...extras];
}

export function PersonalizaTusIdeasBespokeHome({
  meta,
  products = [],
}: {
  meta: TenantMeta;
  products?: ProductItem[];
}) {
  const pageRef = React.useRef<HTMLDivElement>(null);
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);

  const catalogItems = React.useMemo(() => buildCatalogList(products), [products]);

  // Catalog filters & modal state
  const [activeCategory, setActiveCategory] = React.useState<CatalogCategory>("Todas");
  const [activeModalItem, setActiveModalItem] = React.useState<CatalogItemDetail | null>(null);

  // Interactive Quote & Free Digital Mockup Notebook state
  const [selectedFormatId, setSelectedFormatId] = React.useState<WorkshopFormatId>("camiseta");
  const [selectedCustomItem, setSelectedCustomItem] = React.useState<{
    title: string;
    unitPriceCOP: number;
    code: string;
  } | null>(null);
  const [selectedQty, setSelectedQty] = React.useState<number>(1);
  const [selectedTone, setSelectedTone] = React.useState<string>(WORKSHOP_FORMATS[0].tones[0]);
  const [ideaNote, setIdeaNote] = React.useState<string>("");
  const [cityNote, setCityNote] = React.useState<string>("Cali");
  const [copiedSummary, setCopiedSummary] = React.useState<boolean>(false);

  const activeFormat = React.useMemo(
    () => WORKSHOP_FORMATS.find((f) => f.id === selectedFormatId) ?? WORKSHOP_FORMATS[0],
    [selectedFormatId]
  );

  const activeTier = React.useMemo(
    () => VOLUME_TIERS.find((t) => t.qty === selectedQty) ?? VOLUME_TIERS[0],
    [selectedQty]
  );

  // Close spec modal on Escape key
  React.useEffect(() => {
    if (!activeModalItem) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveModalItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeModalItem]);

  const filteredCatalog = React.useMemo(() => {
    if (activeCategory === "Todas") return catalogItems;
    return catalogItems.filter((item) => item.categoryTag === activeCategory);
  }, [catalogItems, activeCategory]);

  const selectFormat = (formatId: WorkshopFormatId, scrollToQuote = false) => {
    const next = WORKSHOP_FORMATS.find((f) => f.id === formatId) ?? WORKSHOP_FORMATS[0];
    setSelectedFormatId(formatId);
    setSelectedCustomItem(null);
    setSelectedTone(next.tones[0]);
    if (scrollToQuote) {
      document.getElementById("montaje")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const loadCatalogItemIntoQuote = (item: CatalogItemDetail) => {
    const nextFormat = WORKSHOP_FORMATS.find((f) => f.id === item.formatId) ?? WORKSHOP_FORMATS[0];
    setSelectedFormatId(item.formatId);
    setSelectedTone(nextFormat.tones[0]);
    setSelectedCustomItem({
      title: item.title,
      unitPriceCOP: centsToCOP(item.priceCents),
      code: item.code,
    });
    setActiveModalItem(null);
    document.getElementById("montaje")?.scrollIntoView({ behavior: "smooth" });
  };

  // Price calculations (all in whole COP)
  const pieceLabel = selectedCustomItem ? selectedCustomItem.title : activeFormat.name;
  const unitPriceCOP = selectedCustomItem
    ? selectedCustomItem.unitPriceCOP
    : activeFormat.basePriceCOP;
  const subtotalCOP = unitPriceCOP * selectedQty;
  const discountCOP = Math.round((subtotalCOP * activeTier.discountPct) / 100);
  const finalTotalCOP = subtotalCOP - discountCOP;

  const orderSummaryText = React.useMemo(() => {
    const lines = [
      `Hola ${meta.title}, quiero pedir mi montaje digital gratis:`,
      `• Pieza: ${pieceLabel}${selectedCustomItem ? ` (${selectedCustomItem.code})` : ` (${activeFormat.code})`}`,
      `• Cantidad: ${selectedQty} ${selectedQty === 1 ? "unidad" : "unidades"}${
        activeTier.discountPct > 0 ? ` (${activeTier.discountPct}% dcto por volumen)` : ""
      }`,
      `• Tono / acabado: ${selectedTone}`,
      `• Entrega / ciudad: ${cityNote.trim() || "Santiago de Cali"}`,
      `• Idea o diseño: ${
        ideaNote.trim() || "Te envío la foto o referencia de mi idea por este chat."
      }`,
      `• Total estimado: ${formatCOP(finalTotalCOP)} COP (Montaje digital previo: $0 Gratis)`,
    ];
    return lines.join("\n");
  }, [
    meta.title,
    pieceLabel,
    selectedCustomItem,
    activeFormat.code,
    selectedQty,
    activeTier.discountPct,
    selectedTone,
    cityNote,
    ideaNote,
    finalTotalCOP,
  ]);

  const whatsappQuoteUrl = React.useMemo(
    () => normalizeWhatsAppUrl(meta.whatsappPhone, orderSummaryText) ?? "#contacto",
    [meta.whatsappPhone, orderSummaryText]
  );

  const whatsappDirectUrl = React.useMemo(
    () =>
      normalizeWhatsAppUrl(
        meta.whatsappPhone,
        `Hola ${meta.title}, vengo desde su página web y quiero cotizar un pedido personalizado.`
      ) ?? "#montaje",
    [meta.whatsappPhone, meta.title]
  );

  const instagramHandle = extractInstagramHandle(
    meta.briefAnswers?.instagram ?? meta.briefAnswers?.redes?.instagram ?? "@personalizatusideas"
  );

  const handleCopySummary = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(orderSummaryText);
        setCopiedSummary(true);
        window.setTimeout(() => setCopiedSummary(false), 2400);
      }
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <div
      ref={pageRef}
      data-pixel-cursor={finePointer ? "" : undefined}
      className="nb-root nb-paper relative isolate min-h-screen w-full overflow-x-clip bg-nb-paper text-nb-ink"
    >
      <main className="relative z-10">
        {/* =================================================================
            00. HERO NOTEBOOK (HENRY)
            ================================================================= */}
        <Henry
          id="inicio"
          enablePixelCursor={false}
          greeting="Hola, bienvenidos a Personaliza tus Ideas."
          timing={{ typeSpeed: 0.042, typeJitter: 0.025, typeHold: 0.45 }}
          label="TALLER GRÁFICO · SAN NICOLÁS & GRANADA, CALI"
          nav={HERO_NAV}
          headline={
            <>
              Estampamos tus ideas y recuerdos{" "}
              <MarkerHighlight>a tu medida</MarkerHighlight>
            </>
          }
          description={
            <>
              En nuestro taller de Santiago de Cali personalizamos desde una unidad en{" "}
              <NoWrap>
                <ExperienceBadge item={HERO_EXPERIENCES.dtf} />,
              </NoWrap>{" "}
              <NoWrap>
                <ExperienceBadge item={HERO_EXPERIENCES.ceramica} />
              </NoWrap>{" "}
              y <ExperienceBadge item={HERO_EXPERIENCES.medias} />.
              <SoftBreak /> Recibes montaje digital previo 100% gratis antes de imprimir.
            </>
          }
          primaryAction={{ label: "Pedir montaje gratis", href: "#montaje" }}
          secondaryAction={{ label: "Explorar catálogo", href: "#catalogo" }}
          avatars={HERO_AVATARS}
          status="Recibiendo pedidos en Cali · Entrega 24–48h"
          sketch={{
            poster: "/media/studio/hero-sketch-taller.jpg",
            width: 1280,
            height: 720,
          }}
          stamp={{
            src: "/media/studio/stamp-cali-taller.jpg",
            width: 768,
            height: 512,
            x: 87,
            y: 81,
            size: 17,
            rotate: -10,
          }}
        />

        {/* =================================================================
            01. LÍNEAS DE PERSONALIZACIÓN (ARCHIVAL SPEC SHEETS)
            ================================================================= */}
        <section id="formatos" aria-labelledby="formatos-heading" className="nb-gutter py-16 sm:py-24">
          <div className="nb-section-rule mb-10 sm:mb-14" />

          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="nb-label uppercase text-nb-label">01 · LÍNEAS DE PERSONALIZACIÓN</p>
              <h2
                id="formatos-heading"
                className="nb-section-title mt-3 font-bold text-nb-ink text-balance"
              >
                Tres soportes nobles, un mismo{" "}
                <MarkerHighlight staticDraw>oficio de taller</MarkerHighlight>.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-nb-muted">
              Trabajamos cada encargo desde una sola pieza o en lotes para emprendimientos, con
              prueba de color y montaje digital antes de prensar.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {WORKSHOP_FORMATS.map((format) => {
              const isSelected = selectedFormatId === format.id && !selectedCustomItem;
              return (
                <article
                  key={format.id}
                  className={cn(
                    "nb-card nb-card-interactive flex flex-col justify-between p-6 sm:p-7",
                    isSelected && "border-nb-ink shadow-[0_10px_24px_-18px_rgb(31_27_22/0.45)]"
                  )}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-3 border-b border-nb-rule/80 pb-3">
                      <span className="text-xs uppercase tracking-[0.09em] text-nb-label">
                        {format.code} · {format.categoryTag}
                      </span>
                      <span className="font-bold tabular-nums text-nb-ink">
                        {formatCOP(format.basePriceCOP)}
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-bold tracking-tight text-nb-ink">
                      {format.name}
                    </h3>
                    <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-nb-muted">
                      {format.summary}
                    </p>

                    <dl className="mt-6 space-y-2.5 border-t border-nb-rule/70 pt-4 text-xs">
                      <div className="flex items-baseline justify-between gap-4">
                        <dt className="uppercase tracking-[0.06em] text-nb-label">Material</dt>
                        <dd className="text-right text-nb-ink">{format.material}</dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 border-t border-nb-rule/45 pt-2">
                        <dt className="uppercase tracking-[0.06em] text-nb-label">Técnica</dt>
                        <dd className="text-right text-nb-ink">{format.technique}</dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 border-t border-nb-rule/45 pt-2">
                        <dt className="uppercase tracking-[0.06em] text-nb-label">Durabilidad</dt>
                        <dd className="text-right text-nb-ink">{format.resistance}</dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 border-t border-nb-rule/45 pt-2">
                        <dt className="uppercase tracking-[0.06em] text-nb-label">Entrega</dt>
                        <dd className="text-right text-nb-ink">{format.turnaround}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-7 flex items-center justify-between gap-4 border-t border-nb-rule/80 pt-4">
                    <span className="text-xs text-nb-muted">{format.minOrder}</span>
                    <button
                      type="button"
                      onClick={() => selectFormat(format.id, true)}
                      data-cursor="cta"
                      className="nb-link whitespace-nowrap text-nb-ink"
                    >
                      Cotizar formato ↗
                      <PenUnderline className="nb-underline" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* =================================================================
            02. CATÁLOGO DEL TALLER (FILTERABLE ARCHIVAL GRID)
            ================================================================= */}
        <section id="catalogo" aria-labelledby="catalogo-heading" className="nb-gutter py-16 sm:py-24">
          <div className="nb-section-rule mb-10 sm:mb-14" />

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="nb-label uppercase text-nb-label">02 · CATÁLOGO DEL TALLER</p>
              <h2
                id="catalogo-heading"
                className="nb-section-title mt-3 font-bold text-nb-ink text-balance"
              >
                Piezas listas para llevar tu diseño.
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filtrar catálogo por categoría"
              className="flex flex-wrap items-center gap-2"
            >
              {CATALOG_CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                const count =
                  category === "Todas"
                    ? catalogItems.length
                    : catalogItems.filter((item) => item.categoryTag === category).length;

                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={cn(
                      "min-h-[40px] whitespace-nowrap rounded-[2px] border px-3.5 py-2 text-xs font-bold tracking-[0.02em] transition-colors",
                      isActive
                        ? "border-nb-ink bg-nb-ink text-nb-paper"
                        : "border-nb-ink/20 bg-nb-card text-nb-ink hover:border-nb-ink"
                    )}
                  >
                    {category} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCatalog.map((item) => {
              const photoUrl = item.photos[0]?.url ?? "/media/studio/producto-camiseta-dtf.jpg";
              const unitCOP = centsToCOP(item.priceCents);

              return (
                <article
                  key={item.id}
                  className="nb-card nb-card-interactive group flex flex-col overflow-hidden"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-nb-rule/80 bg-nb-paper-deep">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photoUrl}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex items-baseline justify-between gap-3 text-xs">
                        <span className="uppercase tracking-[0.08em] text-nb-label">
                          {item.code} · {item.categoryTag}
                        </span>
                        <span className="text-sm font-bold tabular-nums text-nb-ink">
                          {formatCOP(unitCOP)}
                        </span>
                      </div>

                      <h3 className="mt-3 text-base font-bold leading-snug text-nb-ink">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-nb-muted line-clamp-3">
                        {item.description}
                      </p>

                      <p className="mt-4 text-[11px] uppercase tracking-[0.06em] text-nb-label">
                        Entrega: {item.turnaround}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-nb-rule/75 pt-4">
                      <button
                        type="button"
                        onClick={() => loadCatalogItemIntoQuote(item)}
                        data-cursor="cta"
                        className="nb-button whitespace-nowrap px-4 py-2 text-xs"
                      >
                        Cotizar pieza
                        <span aria-hidden className="nb-button-arrow">
                          ↗
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveModalItem(item)}
                        className="nb-link whitespace-nowrap text-xs text-nb-ink"
                      >
                        Ver ficha técnica
                        <PenUnderline className="nb-underline" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* =================================================================
            03. CUADERNO DE MONTAJE DIGITAL GRATIS (INTERACTIVE QUOTE SHEET)
            ================================================================= */}
        <section id="montaje" aria-labelledby="montaje-heading" className="nb-gutter py-16 sm:py-24">
          <div className="nb-section-rule mb-10 sm:mb-14" />

          <div className="max-w-3xl">
            <p className="nb-label uppercase text-nb-label">03 · MONTAJE DIGITAL PREVIO</p>
            <h2
              id="montaje-heading"
              className="nb-section-title mt-3 font-bold text-nb-ink text-balance"
            >
              Arma tu orden y recibe tu boceto{" "}
              <MarkerHighlight staticDraw>100% gratis</MarkerHighlight>.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-nb-muted">
              Calcula el valor exacto en pesos colombianos según la cantidad. Al enviar tu ficha por
              WhatsApp te respondemos con el montaje digital antes de producir.
            </p>
          </div>

          <div className="mt-10 grid items-stretch gap-8 lg:grid-cols-12">
            {/* Left column: Notebook Order Form */}
            <div className="nb-card flex flex-col justify-between gap-7 p-6 sm:p-8 lg:col-span-7">
              <div className="space-y-7">
                {/* 1. Soporte */}
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <label className="text-xs font-bold uppercase tracking-[0.08em] text-nb-label">
                      1. Elige el soporte principal
                    </label>
                    {selectedCustomItem && (
                      <button
                        type="button"
                        onClick={() => setSelectedCustomItem(null)}
                        className="text-xs underline underline-offset-4 text-nb-muted hover:text-nb-ink"
                      >
                        Volver al precio base
                      </button>
                    )}
                  </div>

                  <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                    {WORKSHOP_FORMATS.map((fmt) => {
                      const active = selectedFormatId === fmt.id;
                      return (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() => selectFormat(fmt.id)}
                          className={cn(
                            "flex flex-col items-start rounded-[2px] border p-3.5 text-left transition-colors",
                            active
                              ? "border-nb-ink bg-nb-ink text-nb-paper"
                              : "border-nb-ink/20 bg-nb-paper text-nb-ink hover:border-nb-ink"
                          )}
                        >
                          <span
                            className={cn(
                              "text-[11px] uppercase tracking-[0.08em]",
                              active ? "text-nb-paper/75" : "text-nb-label"
                            )}
                          >
                            {fmt.code}
                          </span>
                          <span className="mt-1 text-xs font-bold leading-snug">
                            {fmt.shortName}
                          </span>
                          <span
                            className={cn(
                              "mt-1.5 text-xs tabular-nums",
                              active ? "text-nb-paper/85" : "text-nb-muted"
                            )}
                          >
                            {formatCOP(fmt.basePriceCOP)} / {fmt.unitLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedCustomItem && (
                    <p className="mt-2.5 text-xs text-nb-muted">
                      Referencia cargada del catálogo:{" "}
                      <strong className="text-nb-ink">
                        {selectedCustomItem.code} · {selectedCustomItem.title}
                      </strong>{" "}
                      ({formatCOP(selectedCustomItem.unitPriceCOP)} c/u).
                    </p>
                  )}
                </div>

                {/* 2. Cantidad y escala */}
                <div className="border-t border-nb-rule/75 pt-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <label className="text-xs font-bold uppercase tracking-[0.08em] text-nb-label">
                      2. Cantidad y descuento por volumen
                    </label>
                    <span className="text-xs text-nb-muted">{activeTier.note}</span>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {VOLUME_TIERS.map((tier) => {
                      const active = selectedQty === tier.qty;
                      return (
                        <button
                          key={tier.qty}
                          type="button"
                          onClick={() => setSelectedQty(tier.qty)}
                          className={cn(
                            "flex min-h-[48px] flex-col items-center justify-center rounded-[2px] border px-2 py-2 text-center transition-colors",
                            active
                              ? "border-nb-ink bg-nb-ink text-nb-paper"
                              : "border-nb-ink/20 bg-nb-paper text-nb-ink hover:border-nb-ink"
                          )}
                        >
                          <span className="text-xs font-bold tabular-nums whitespace-nowrap">
                            {tier.label}
                          </span>
                          <span
                            className={cn(
                              "text-[10px] tabular-nums",
                              active ? "text-nb-paper/75" : "text-nb-label"
                            )}
                          >
                            {tier.discountPct > 0 ? `-${tier.discountPct}%` : "Base"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Tono base o acabado */}
                <div className="border-t border-nb-rule/75 pt-6">
                  <label className="block text-xs font-bold uppercase tracking-[0.08em] text-nb-label">
                    3. Tono base o acabado
                  </label>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activeFormat.tones.map((tone) => {
                      const active = selectedTone === tone;
                      return (
                        <button
                          key={tone}
                          type="button"
                          onClick={() => setSelectedTone(tone)}
                          className={cn(
                            "min-h-[38px] whitespace-nowrap rounded-[2px] border px-3 py-1.5 text-xs transition-colors",
                            active
                              ? "border-nb-ink bg-nb-ink font-bold text-nb-paper"
                              : "border-nb-ink/20 bg-nb-paper text-nb-ink hover:border-nb-ink"
                          )}
                        >
                          {tone}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Idea & ciudad */}
                <div className="grid gap-4 border-t border-nb-rule/75 pt-6 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="nb-idea-note"
                      className="block text-xs font-bold uppercase tracking-[0.08em] text-nb-label"
                    >
                      4. Cuéntanos tu idea o foto
                    </label>
                    <input
                      id="nb-idea-note"
                      type="text"
                      value={ideaNote}
                      onChange={(e) => setIdeaNote(e.target.value)}
                      placeholder="Ej. Foto de mi perro Toby con texto y borde crema"
                      className="nb-input mt-2"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="nb-city-note"
                      className="block text-xs font-bold uppercase tracking-[0.08em] text-nb-label"
                    >
                      Barrio / Ciudad
                    </label>
                    <input
                      id="nb-city-note"
                      type="text"
                      value={cityNote}
                      onChange={(e) => setCityNote(e.target.value)}
                      placeholder="Ej. Granada, Cali"
                      className="nb-input mt-2"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right column: Live Archival Order Ticket */}
            <aside
              aria-label="Resumen de ficha de taller"
              className="nb-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-5"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2 border-b border-nb-ink/25 pb-3">
                  <span className="text-xs font-bold uppercase tracking-[0.09em] text-nb-ink">
                    FICHA DE TALLER
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.08em] text-nb-label">
                    BOCETO GRATIS
                  </span>
                </div>

                <dl className="mt-5 space-y-3 text-xs sm:text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-nb-muted">Pieza</dt>
                    <dd className="text-right font-bold text-nb-ink">{pieceLabel}</dd>
                  </div>

                  <div className="flex items-baseline justify-between gap-4 border-t border-nb-rule/55 pt-2.5">
                    <dt className="text-nb-muted">Acabado</dt>
                    <dd className="text-right text-nb-ink">{selectedTone}</dd>
                  </div>

                  <div className="flex items-baseline justify-between gap-4 border-t border-nb-rule/55 pt-2.5">
                    <dt className="text-nb-muted">Cantidad</dt>
                    <dd className="text-right tabular-nums text-nb-ink">
                      {selectedQty} {selectedQty === 1 ? "unidad" : "unidades"} ×{" "}
                      {formatCOP(unitPriceCOP)}
                    </dd>
                  </div>

                  {discountCOP > 0 && (
                    <div className="flex items-baseline justify-between gap-4 border-t border-nb-rule/55 pt-2.5">
                      <dt className="text-nb-muted">Descuento ({activeTier.discountPct}%)</dt>
                      <dd className="text-right font-bold tabular-nums text-nb-live">
                        − {formatCOP(discountCOP)}
                      </dd>
                    </div>
                  )}

                  <div className="flex items-baseline justify-between gap-4 border-t border-nb-rule/55 pt-2.5">
                    <dt className="text-nb-muted">Montaje digital previo</dt>
                    <dd className="text-right font-bold tabular-nums text-nb-live">$ 0 · Gratis</dd>
                  </div>
                </dl>

                <div className="mt-6 flex items-baseline justify-between gap-4 border-y border-nb-ink/30 py-4">
                  <div>
                    <span className="block text-xs uppercase tracking-[0.08em] text-nb-label">
                      Total estimado
                    </span>
                    <span className="text-[11px] text-nb-muted">
                      Pesos colombianos (COP)
                    </span>
                  </div>
                  <span className="text-2xl font-bold tabular-nums text-nb-ink">
                    {formatCOP(finalTotalCOP)}
                  </span>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-nb-muted">
                  Entrega en Cali en 24–48h ({activeFormat.turnaround}). Envíos nacionales en 2–4
                  días hábiles. Pagos por Nequi, Daviplata o Bancolombia.
                </p>
              </div>

              <div className="mt-7 space-y-3">
                <a
                  href={whatsappQuoteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="cta"
                  className="nb-button w-full whitespace-nowrap"
                >
                  Enviar ficha por WhatsApp
                  <span aria-hidden className="nb-button-arrow">
                    ↗
                  </span>
                </a>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="nb-button-secondary w-full whitespace-nowrap"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="size-4 text-nb-live" />
                      <span>Resumen copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" />
                      <span>Copiar resumen del pedido</span>
                    </>
                  )}
                </button>
              </div>
            </aside>
          </div>
        </section>

        {/* =================================================================
            04. EL TALLER EN SANTIAGO DE CALI
            ================================================================= */}
        <section id="taller" aria-labelledby="taller-heading" className="nb-gutter py-16 sm:py-24">
          <div className="nb-section-rule mb-10 sm:mb-14" />

          <div className="max-w-2xl">
            <p className="nb-label uppercase text-nb-label">04 · EL TALLER EN SANTIAGO DE CALI</p>
            <h2
              id="taller-heading"
              className="nb-section-title mt-3 font-bold text-nb-ink text-balance"
            >
              Hecho sin afán entre San Nicolás y Granada.
            </h2>
          </div>

          <div className="mt-10 grid items-stretch gap-8 lg:grid-cols-12">
            {/* Editorial workshop photo framed in archival paper */}
            <div className="nb-card flex flex-col justify-between p-4 sm:p-5 lg:col-span-6">
              <div>
                <div className="overflow-hidden border border-nb-rule bg-nb-paper-deep">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/media/studio/taller-montaje-mesa.jpg"
                    alt="Mesa de trabajo y estampación del taller Personaliza tus Ideas en Cali"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
                <p className="mt-3 text-xs text-nb-muted">
                  Fig. 01 — Mesa de pruebas de color, prensado textil y cerámica en Santiago de
                  Cali.
                </p>
              </div>

              <dl className="mt-6 grid gap-4 border-t border-nb-rule/80 pt-5 text-xs sm:grid-cols-3">
                <div>
                  <dt className="uppercase tracking-[0.07em] text-nb-label">Horario</dt>
                  <dd className="mt-1 leading-relaxed text-nb-ink">
                    Lun – Sáb
                    <br />
                    9:00 a. m. – 6:30 p. m.
                  </dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.07em] text-nb-label">Pagos</dt>
                  <dd className="mt-1 leading-relaxed text-nb-ink">
                    Nequi · Daviplata
                    <br />
                    Bancolombia · Efectivo
                  </dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.07em] text-nb-label">Entregas</dt>
                  <dd className="mt-1 leading-relaxed text-nb-ink">
                    Domicilio en Cali
                    <br />
                    Envíos a toda Colombia
                  </dd>
                </div>
              </dl>
            </div>

            {/* 4-step ruled notebook process */}
            <div className="nb-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.09em] text-nb-label">
                  CÓMO TRABAJAMOS CADA ENCARGO
                </p>

                <ol className="mt-5 divide-y divide-nb-rule/75">
                  {WORKSHOP_STEPS.map((step) => (
                    <li key={step.number} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                      <span className="mt-0.5 shrink-0 text-xs font-bold tabular-nums text-nb-label">
                        {step.number}.
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-nb-ink">{step.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-nb-muted">{step.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-nb-rule/80 pt-5">
                <span className="text-xs text-nb-muted">¿Tienes un proyecto corporativo o evento?</span>
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="cta"
                  className="nb-link whitespace-nowrap text-nb-ink"
                >
                  Escribir al taller ↗
                  <PenUnderline className="nb-underline" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* =================================================================
          05. RULED ARCHIVAL FOOTER
          ================================================================= */}
      <footer
        id="contacto"
        className="nb-gutter relative z-10 border-t border-nb-rule bg-nb-paper-deep py-12 sm:py-16"
      >
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-base font-bold tracking-tight text-nb-ink">{meta.title}</p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-nb-muted">
              Taller independiente de estampación DTF en algodón 190g, sublimación en cerámica 11 oz
              y regalos personalizados con tu mascota.
            </p>
            <p className="mt-4 text-xs uppercase tracking-[0.08em] text-nb-label">
              {meta.ciudad ?? "San Nicolás & Granada, Cali"} · Colombia
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-bold uppercase tracking-[0.09em] text-nb-label">
              En este cuaderno
            </p>
            <ul className="mt-3 space-y-1 text-xs">
              {HERO_NAV.map((item) => (
                <li key={item.key}>
                  <a href={item.href} className="nb-link py-1 text-xs font-normal text-nb-ink">
                    {item.label}{" "}
                    <span className="text-nb-muted">[{item.key.toUpperCase()}]</span>
                    <PenUnderline className="nb-underline" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-bold uppercase tracking-[0.09em] text-nb-label">
              Contacto directo
            </p>
            <ul className="mt-3 space-y-2.5 text-xs text-nb-ink">
              <li>
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nb-link py-0.5 text-xs text-nb-ink"
                >
                  WhatsApp · +57 316 802 4666 ↗
                  <PenUnderline className="nb-underline" />
                </a>
              </li>
              {instagramHandle && (
                <li>
                  <a
                    href={`https://instagram.com/${instagramHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nb-link py-0.5 text-xs text-nb-ink"
                  >
                    Instagram · @{instagramHandle} ↗
                    <PenUnderline className="nb-underline" />
                  </a>
                </li>
              )}
              {meta.email && (
                <li>
                  <a
                    href={`mailto:${meta.email}`}
                    className="nb-link py-0.5 text-xs text-nb-ink"
                  >
                    {meta.email}
                    <PenUnderline className="nb-underline" />
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-nb-rule pt-6 text-xs text-nb-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {meta.title} · Santiago de Cali.</p>
          <p>Parte de El Gato Colectivo · Montaje digital sin costo previo.</p>
        </div>
      </footer>

      {/* =================================================================
          ARCHIVAL SPEC SHEET MODAL (PRODUCT QUICK VIEW)
          ================================================================= */}
      {activeModalItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-product-title"
          onClick={() => setActiveModalItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f1b16]/60 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="nb-card relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-nb-rule pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.09em] text-nb-label">
                  {activeModalItem.code} · {activeModalItem.categoryTag}
                </p>
                <h3
                  id="modal-product-title"
                  className="mt-1 text-lg sm:text-xl font-bold text-nb-ink"
                >
                  {activeModalItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveModalItem(null)}
                aria-label="Cerrar ficha técnica"
                className="flex size-9 shrink-0 items-center justify-center rounded-[2px] border border-nb-ink/20 bg-nb-paper text-nb-ink hover:border-nb-ink"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div className="overflow-hidden border border-nb-rule bg-nb-paper-deep">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeModalItem.photos[0]?.url ?? "/media/studio/producto-camiseta-dtf.jpg"}
                  alt={activeModalItem.title}
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>

              <div className="flex flex-col justify-between gap-4">
                <div>
                  <p className="text-2xl font-bold tabular-nums text-nb-ink">
                    {formatCOP(centsToCOP(activeModalItem.priceCents))}{" "}
                    <span className="text-xs font-normal text-nb-muted">COP / ud.</span>
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-nb-muted">
                    {activeModalItem.description}
                  </p>
                </div>

                <dl className="space-y-2 border-t border-nb-rule/75 pt-3 text-xs">
                  <div>
                    <dt className="uppercase tracking-[0.06em] text-nb-label">Material</dt>
                    <dd className="text-nb-ink">{activeModalItem.material}</dd>
                  </div>
                  <div className="border-t border-nb-rule/45 pt-2">
                    <dt className="uppercase tracking-[0.06em] text-nb-label">Técnica</dt>
                    <dd className="text-nb-ink">{activeModalItem.technique}</dd>
                  </div>
                  <div className="border-t border-nb-rule/45 pt-2">
                    <dt className="uppercase tracking-[0.06em] text-nb-label">Cuidados</dt>
                    <dd className="text-nb-ink">{activeModalItem.care}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-nb-rule pt-5 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={() => loadCatalogItemIntoQuote(activeModalItem)}
                className="nb-button-secondary whitespace-nowrap"
              >
                Cargar en cotizador
              </button>

              <a
                href={
                  normalizeWhatsAppUrl(
                    meta.whatsappPhone,
                    `Hola ${meta.title}, quiero pedir mi montaje digital gratis para: ${activeModalItem.title} (${formatCOP(
                      centsToCOP(activeModalItem.priceCents)
                    )} COP).`
                  ) ?? whatsappDirectUrl
                }
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="cta"
                className="nb-button whitespace-nowrap"
              >
                Pedir por WhatsApp
                <span aria-hidden className="nb-button-arrow">
                  ↗
                </span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Single page-wide retro pixel cursor on desktop fine pointers */}
      {finePointer && <NotebookPixelCursor areaRef={pageRef} />}
    </div>
  );
}
