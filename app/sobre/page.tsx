import type { Metadata } from 'next';
import { getSettings } from '@/lib/settings';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';

export const metadata: Metadata = {
  title: 'Sobre — Jaraqui, Cozinha Amazônica',
  description:
    'A proposta do Jaraqui: cozinha amazônica contemporânea, com ingredientes de origem conhecida e respeito à cultura do rio e da floresta.',
};

export const dynamic = 'force-dynamic';

export default async function SobrePage() {
  const settings = await getSettings();

  return (
    <>
      <div className="bg-river text-paper">
        <SiteHeader />
        <div className="mx-auto max-w-3xl px-6 pb-16 pt-8 text-center">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-urucum">
            Sobre
          </p>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">
            Nossa história
          </h1>
        </div>
        <svg
          className="block w-full"
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          style={{ height: 32 }}
          aria-hidden="true"
        >
          <path
            d="M0,24 C240,48 480,4 720,20 C960,36 1200,8 1440,26 L1440,48 L0,48 Z"
            fill="rgb(var(--color-paper))"
          />
        </svg>
      </div>

      <article className="mx-auto max-w-2xl px-6 py-16">
        <div className="space-y-6 leading-relaxed text-ink">
          <p className="text-xl">
            O jaraqui é o peixe de todo dia em Manaus — frito, crocante, comido
            com farinha e sem cerimônia. Escolhemos esse nome porque é dele que
            partimos: da comida que já está na mesa amazônica, feita com o que o
            rio e a floresta oferecem.
          </p>
          <p>
            Nossa proposta é uma cozinha amazônica contemporânea, mas sem
            exotismo. Não tratamos os ingredientes da região como curiosidade
            turística. Tucupi, jambu, tucumã, pirarucu, tambaqui e cupuaçu são
            base do dia a dia daqui, e é assim que os servimos: com técnica a
            serviço do sabor, não o contrário.
          </p>
          <p>
            Trabalhamos com fornecedores que conhecemos pelo nome. Boa parte do
            peixe vem de ribeirinhos e de pesca de manejo; as frutas e as raízes
            chegam de produtores da região. Saber a origem de cada ingrediente é
            o que nos deixa cozinhar com confiança — e é o que faz diferença no
            prato.
          </p>
          <p>
            O salão é simples e acolhedor, porque a intenção é essa: que você se
            sinta recebido, como se estivesse na casa de quem cozinha há muito
            tempo. A Amazônia não precisa de encenação. Precisa de cuidado.
          </p>
        </div>

        <blockquote className="my-12 border-l-2 border-urucum pl-6">
          <p className="font-display text-2xl leading-relaxed text-ink">
            “Cozinhar a Amazônia é, antes de tudo, respeitar quem a alimenta.”
          </p>
        </blockquote>

        <p className="leading-relaxed text-muted">
          Venha nos visitar em {settings.address}. Será um prazer receber você.
        </p>
      </article>

      <SiteFooter settings={settings} />
    </>
  );
}
