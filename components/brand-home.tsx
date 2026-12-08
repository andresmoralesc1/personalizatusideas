'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Palette,
  Sparkles,
  Shirt,
  Coffee,
  Heart,
  MessageCircle,
  ArrowRight,
  Send,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn, formatCOP } from '@/lib/utils';
import {
  TenantShell,
  whatsappLinkFor,
  type TenantMeta,
} from './tenant-layout';
import { type ProductItem } from './client-interactions';

interface PersonalizaTusIdeasBespokeHomeProps {
  meta: TenantMeta;
  products?: ProductItem[];
}

const CUSTOM_FORMATS = [
  {
    id: 'camisetas',
    title: 'Camisetas 100% Algodón',
    icon: Shirt,
    desc: 'Algodón peinado de 180g. Estampado DTF de tacto suave que no se acartona ni se cuartea en la lavadora.',
    ideal: 'Eventos corporativos, bandas, parejas y regalos de cumpleaños.',
  },
  {
    id: 'mugs',
    title: 'Pocillos & Mugs Cerámicos',
    icon: Coffee,
    desc: 'Cerámica blanca brillante de 11 oz con sublimación de alta definición. Resiste microondas y lavavajillas sin desteñir.',
    ideal: 'Regalos de oficina, frases motivacionales e ilustraciones de autor.',
  },
  {
    id: 'souvenirs',
    title: 'Medias & Accesorios Personalizados',
    icon: Palette,
    desc: 'Medias estampadas full color con la cara de tu mascota o diseño favorito, termos de aluminio y gorras.',
    ideal: 'Detalles divertidos para amigos secretos y fechas especiales.',
  },
];

export function PersonalizaTusIdeasBespokeHome({ meta, products = [] }: PersonalizaTusIdeasBespokeHomeProps) {
  const [selectedFormat, setSelectedFormat] = useState(CUSTOM_FORMATS[0]);
  const basePath = meta.customDomain ? '' : `/${meta.subdomain}`;

  const ctaWaUrl = whatsappLinkFor(meta, {
    customMessage: `¡Hola Personaliza Tus Ideas! Quisiera cotizar una personalización en ${selectedFormat.title}.`,
  });

  return (
    <TenantShell meta={meta} currentPath={basePath || '/'}>
      {/* 1. CMYK CREATIVE STUDIO HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F0F7FF] via-[#F8FAFC] to-[#FAF7F2] text-stone-900 pt-16 pb-20 sm:pt-24 sm:pb-28 border-b border-sky-200/80">
        <div className="container max-w-5xl px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-900 text-xs font-mono uppercase tracking-widest mb-6">
            <Palette className="h-3.5 w-3.5 text-sky-600" />
            <span>Santiago de Cali · Taller Gráfico & Sublimación DTF</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-stone-950 max-w-3xl mx-auto leading-tight">
            Tus ideas, recuerdos & logotipos{' '}
            <span className="italic font-normal bg-gradient-to-r from-sky-600 via-pink-600 to-amber-600 bg-clip-text text-transparent">
              estampados con fidelidad.
            </span>
          </h1>

          <p className="mt-6 text-sm sm:text-base text-stone-600 max-w-2xl mx-auto leading-relaxed">
            Desde una sola camiseta para un regalo hasta 500 pocillos para tu empresa. En nuestro taller caleño cuidamos los colores, la durabilidad del lavado y la calidad de los materiales para que tu diseño luzca profesional.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              className="bg-sky-600 hover:bg-sky-500 text-white rounded-full min-h-[46px] px-7 text-xs font-bold gap-2 shadow-sm"
            >
              <a href={ctaWaUrl || '#'} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                <span>Pedir montaje gratis por WhatsApp</span>
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-stone-300 bg-white/80 text-stone-800 hover:bg-white rounded-full min-h-[46px] px-6 text-xs font-semibold"
            >
              <Link href="#formatos">Ver formatos</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 2. CUSTOM FORMATS */}
      <section id="formatos" className="py-16 sm:py-24 bg-white border-b border-stone-200/80">
        <div className="container max-w-5xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-mono tracking-widest uppercase text-sky-700 font-semibold block mb-2">
              Líneas de Personalización
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-stone-950">
              ¿Qué te gustaría personalizar hoy?
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-stone-600 leading-relaxed">
              Trabajamos con tecnología DTF textil y sublimación térmica de alta resolución:
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {CUSTOM_FORMATS.map((item) => {
              const isSelected = selectedFormat.id === item.id;
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedFormat(item)}
                  className={cn(
                    'cursor-pointer rounded-3xl p-6 sm:p-7 border transition-all flex flex-col justify-between',
                    isSelected
                      ? 'border-sky-500 bg-sky-50/50 shadow-md ring-2 ring-sky-500/20'
                      : 'border-stone-200 bg-[#FAF7F2] hover:border-sky-300'
                  )}
                >
                  <div>
                    <div className="h-10 w-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center mb-4">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-stone-950 mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-stone-600 leading-relaxed mb-4">
                      {item.desc}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-stone-200/70 text-[11px] font-semibold text-sky-900">
                    💡 Ideal: {item.ideal}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. SHOWCASE */}
      <section id="catalogo" className="py-16 sm:py-24 bg-[#FAF7F2] border-b border-stone-200/80">
        <div className="container max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-mono tracking-widest uppercase text-sky-700 font-semibold block mb-1">
                Galería de Diseños
              </span>
              <h2 className="font-display text-3xl font-bold tracking-tight text-stone-950">
                Camisetas, Mugs & Souvenirs
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1">
                Ejemplos reales de piezas estampadas para clientes de Cali y toda Colombia.
              </p>
            </div>
            <Link
              href={`${basePath}/catalogo`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 transition-colors"
            >
              <span>Ver catálogo completo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.slice(0, 6).map((prod) => {
              const photo = prod.photos?.[0]?.url || meta.avatarUrl || '/media/vendors/personaliza/camisa-personalizada.webp';
              const prodWaUrl = whatsappLinkFor(meta, {
                customMessage: `¡Hola! Me gustaría cotizar la personalización de "${prod.title}".`,
              });

              return (
                <div
                  key={prod.id}
                  className="rounded-3xl border border-stone-200/90 bg-white overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="relative aspect-square overflow-hidden bg-stone-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo}
                      alt={prod.title}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3 bg-stone-900/80 backdrop-blur-md text-white text-[11px] font-mono px-2.5 py-1 rounded-full">
                      Personalizado en Cali
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-baseline justify-between gap-2 mb-1.5">
                        <h3 className="font-display font-bold text-base text-stone-950">
                          {prod.title}
                        </h3>
                        <span className="font-mono font-bold text-sm text-sky-700 shrink-0">
                          {formatCOP(prod.priceCents)}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                        {prod.description || 'Prenda o accesorio de alta calidad listo para estampar con tu diseño.'}
                      </p>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-stone-100">
                      <Button
                        asChild
                        size="sm"
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold min-h-[40px] gap-1.5"
                      >
                        <a href={prodWaUrl || '#'} target="_blank" rel="noopener noreferrer">
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Pedir por WhatsApp</span>
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. DIGITAL MOCKUP WORKFLOW */}
      <section className="py-16 sm:py-20 bg-stone-900 text-stone-100">
        <div className="container max-w-4xl px-4 sm:px-6 text-center">
          <div className="h-12 w-12 rounded-2xl bg-sky-500/20 text-sky-300 flex items-center justify-center mx-auto mb-4">
            <Eye className="h-6 w-6" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Montaje Digital Previo 100% Gratis
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-stone-300 max-w-xl mx-auto leading-relaxed">
            No imprimimos nada a ciegas. Envíanos tu foto, logo o texto por WhatsApp. Te enviamos una vista previa digital en el mug o camiseta para que apruebes los colores y proporciones antes de pasar al taller.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              asChild
              className="bg-sky-600 hover:bg-sky-500 text-white rounded-full min-h-[44px] px-6 text-xs font-bold gap-2"
            >
              <a
                href={
                  whatsappLinkFor(meta, {
                    customMessage: '¡Hola Personaliza Tus Ideas! Tengo un diseño o idea y quisiera ver un montaje previo gratuito.',
                  }) || '#'
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enviar mi diseño a WhatsApp</span>
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-700 rounded-full min-h-[44px] px-6 text-xs"
            >
              <Link href={`${basePath}/contacto`}>Canales de contacto</Link>
            </Button>
          </div>
        </div>
      </section>
    </TenantShell>
  );
}
