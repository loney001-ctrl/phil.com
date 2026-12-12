import {createDataAttribute, defineQuery} from 'next-sanity'
import {draftMode} from 'next/headers'
import {Suspense, type CSSProperties, type ReactNode} from 'react'

import {AppLink} from '@/components/AppLink'
import {studioUrl} from '@/sanity/lib/api'
import {getDynamicFetchOptions, sanityFetch, type DynamicFetchOptions} from '@/sanity/lib/live'
import {resolveHref} from '@/sanity/lib/utils'

const PRIMARY = '#1E3BC8'
const ACCENT = '#B8FF00'

/** How many case studies the homepage feed shows. Pinned ones always come first. */
const FEED_LIMIT = 6

/**
 * Homepage "Case Files" feed. Pinned case studies come first (by `pinOrder`, then newest),
 * followed by the remaining case studies newest first.
 *
 * `fallback` is rendered when the dataset has no case studies yet, so the homepage never
 * shows an empty section.
 */
export async function CaseFiles({fallback}: {fallback: ReactNode}) {
  const {isEnabled: isDraftMode} = await draftMode()
  if (!isDraftMode) {
    return <CachedCaseFiles perspective="published" stega={false} fallback={fallback} />
  }
  return (
    <Suspense fallback={fallback}>
      <DynamicCaseFiles fallback={fallback} />
    </Suspense>
  )
}

async function DynamicCaseFiles({fallback}: {fallback: ReactNode}) {
  const {perspective, stega} = await getDynamicFetchOptions()
  return <CachedCaseFiles perspective={perspective} stega={stega} fallback={fallback} />
}

async function CachedCaseFiles({
  perspective,
  stega,
  fallback,
}: DynamicFetchOptions & {fallback: ReactNode}) {
  'use cache'
  const homeCaseFilesQuery = defineQuery(`
    *[_type == "caseStudy" && defined(slug.current)]
      | order(coalesce(pinned, false) desc, coalesce(pinOrder, 9999) asc, coalesce(publishedAt, _createdAt) desc)
      [0...$limit] {
        _id,
        _type,
        "slug": slug.current,
        title,
        "headline": coalesce(cardHeadline, title),
        client,
        pinned,
        signal,
        resultStat,
        resultLabel,
        "summary": pt::text(overview),
      }
  `)
  const {data} = await sanityFetch({
    query: homeCaseFilesQuery,
    params: {limit: FEED_LIMIT},
    perspective,
    stega,
  })

  if (!data || data.length === 0) return fallback

  return (
    <div className="mt-[32px] grid grid-cols-1 gap-[16px] md:grid-cols-3">
      {data.map((caseStudy, index) => {
        const href = resolveHref('caseStudy', caseStudy.slug)
        if (!href) return null
        return (
          <CaseFileCard
            key={caseStudy._id}
            href={href}
            variant={VARIANTS[index % VARIANTS.length]}
            {...caseStudy}
          />
        )
      })}
    </div>
  )
}

type Variant = {
  card: string
  cardStyle?: CSSProperties
  meta: string
  body: string
  rule: string
  statColor?: string
}

/** Cards cycle through the three brand treatments used in the original design. */
const VARIANTS: Variant[] = [
  {
    card: 'text-[#F5F5F7]',
    cardStyle: {background: PRIMARY},
    meta: 'text-[#DCE1FA]',
    body: 'text-[#E8EBFB]',
    rule: 'border-[#F5F5F7]',
  },
  {
    card: 'bg-[#0A0A0A] text-[#F5F5F7]',
    meta: 'text-[#9A9AA2]',
    body: 'text-[#D6D6DB]',
    rule: 'border-[#F5F5F7]',
    statColor: ACCENT,
  },
  {
    card: 'border-[1.5px] border-[#0A0A0A] bg-white',
    meta: 'text-[#6B6B72]',
    body: 'text-[#3A3A40]',
    rule: 'border-[#0A0A0A]',
    statColor: PRIMARY,
  },
]

function CaseFileCard({
  href,
  variant,
  _id,
  _type,
  title,
  headline,
  client,
  pinned,
  signal,
  resultStat,
  resultLabel,
  summary,
}: {
  href: string
  variant: Variant
  _id: string
  _type: string
  title: string | null
  headline: string | null
  client: string | null
  pinned: boolean | null
  signal: string | null
  resultStat: string | null
  resultLabel: string | null
  summary: string | null
}) {
  const dataAttribute = createDataAttribute({baseUrl: studioUrl, id: _id, type: _type})
  return (
    <AppLink
      href={href}
      prefetch={true}
      className={`group flex min-h-[520px] flex-col gap-[20px] rounded-[40px] p-[32px] no-underline transition-transform hover:-translate-y-1 ${variant.card}`}
      style={variant.cardStyle}
      data-title={title ?? undefined}
    >
      <div className="flex items-center justify-between gap-[12px]">
        {signal ? (
          <span
            className="a shrink-0 rounded-full px-[14px] py-[6px] text-xs font-extrabold uppercase tracking-[0.08em] text-[#0A0A0A]"
            style={{background: ACCENT}}
            data-sanity={dataAttribute('signal')}
          >
            {signal}
          </span>
        ) : (
          <span />
        )}
        <span className={`r text-right text-sm ${variant.meta}`}>
          {pinned && (
            <span className="a mr-[8px] text-xs font-extrabold tracking-[0.08em]">PINNED</span>
          )}
          {client}
        </span>
      </div>
      <h3
        className="a text-3xl font-black uppercase leading-[0.95] tracking-[-0.03em] group-hover:underline md:text-[46px]"
        data-sanity={dataAttribute(headline === title ? 'title' : 'cardHeadline')}
      >
        {headline}
      </h3>
      {summary && (
        <p
          className={`r text-lg leading-relaxed ${variant.body}`}
          data-sanity={dataAttribute('overview')}
        >
          {summary}
        </p>
      )}
      <div className="grow" />
      {resultStat && (
        <div
          className={`flex items-end justify-between gap-[16px] border-t-[1.5px] pt-[20px] ${variant.rule}`}
        >
          <span
            className="a text-6xl font-black leading-[0.85] tracking-[-0.05em] md:text-[72px]"
            style={variant.statColor ? {color: variant.statColor} : undefined}
            data-sanity={dataAttribute('resultStat')}
          >
            {resultStat}
          </span>
          {resultLabel && (
            <span className={`r max-w-[50%] text-right text-sm ${variant.meta}`}>
              {resultLabel}
            </span>
          )}
        </div>
      )}
    </AppLink>
  )
}
