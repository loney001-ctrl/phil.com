import type {Metadata, ResolvingMetadata} from 'next'
import {createDataAttribute, defineQuery} from 'next-sanity'
import Image from 'next/image'
import Link from 'next/link'
import {notFound} from 'next/navigation'

import {CustomPortableText} from '@/components/CustomPortableText'
import ImageBox from '@/components/ImageBox'
import {studioUrl} from '@/sanity/lib/api'
import {
  getDynamicFetchOptions,
  sanityFetch,
  sanityFetchMetadata,
  sanityFetchStaticParams,
  type DynamicFetchOptions,
} from '@/sanity/lib/live'
import {slugsByTypeQuery, type SlugsByTypeQueryParams} from '@/sanity/lib/queries'
import {urlForImage, urlForOpenGraphImage} from '@/sanity/lib/utils'

const PRIMARY = '#1E3BC8'
const ACCENT = '#B8FF00'

export async function generateStaticParams() {
  const {data} = await sanityFetchStaticParams({
    query: slugsByTypeQuery,
    params: {type: 'caseStudy'} satisfies SlugsByTypeQueryParams,
  })
  if (data.length > 0) {
    return data
  }
  // Cache Components requires `generateStaticParams` to return at least one param — an empty
  // array fails the build (https://nextjs.org/docs/messages/empty-generate-static-params).
  // With no case study documents in the dataset yet, prerender a placeholder slug that
  // resolves to the 404 page instead.
  return [{slug: '__placeholder__'}]
}

export async function generateMetadata(
  {params}: PageProps<'/case-studies/[slug]'>,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const [{slug}, {perspective}] = await Promise.all([params, getDynamicFetchOptions()])
  const caseStudySlugPageMetadataQuery = defineQuery(`
    *[_type == "caseStudy" && slug.current == $slug][0] {
      coverImage,
      title,
      subtitle,
      "overview": pt::text(overview),
    }
  `)
  const {data} = await sanityFetchMetadata({
    query: caseStudySlugPageMetadataQuery,
    params: {slug},
    perspective,
  })

  const ogImage = urlForOpenGraphImage(data?.coverImage)
  return {
    // Keep the full headline for search: the short H1 plus the subtitle.
    title: [data?.title, data?.subtitle].filter(Boolean).join(': ') || undefined,
    description: data?.overview || (await parent).description,
    openGraph: ogImage ? {images: [ogImage, ...((await parent).openGraph?.images || [])]} : {},
  }
}

export default async function CaseStudySlugPage({params}: PageProps<'/case-studies/[slug]'>) {
  const [{slug}, {perspective, stega}] = await Promise.all([params, getDynamicFetchOptions()])
  return <CachedCaseStudySlugPage slug={slug} perspective={perspective} stega={stega} />
}

async function CachedCaseStudySlugPage({
  slug,
  perspective,
  stega,
}: Awaited<PageProps<'/case-studies/[slug]'>['params']> & DynamicFetchOptions) {
  'use cache'
  const caseStudySlugPageQuery = defineQuery(`
    *[_type == "caseStudy" && slug.current == $slug][0] {
      _id,
      _type,
      client,
      clientLogo,
      coverImage,
      signal,
      resultStat,
      resultLabel,
      description,
      duration,
      overview,
      site,
      "slug": slug.current,
      subtitle,
      tags,
      title,
    }
  `)
  const {data} = await sanityFetch({
    query: caseStudySlugPageQuery,
    params: {slug},
    perspective,
    stega,
  })

  if (!data?._id) notFound()

  const dataAttribute = createDataAttribute({baseUrl: studioUrl, id: data._id, type: data._type})

  const {
    client,
    clientLogo,
    coverImage,
    description,
    duration,
    overview,
    resultLabel,
    resultStat,
    signal,
    site,
    subtitle,
    tags,
    title,
  } = data
  const logoUrl = urlForImage(clientLogo)?.width(320).height(320).fit('max').url()
  const period = formatPeriod(duration?.start, duration?.end)

  const facts = [
    client ? {label: 'Client', value: client} : null,
    period ? {label: 'Period', value: period} : null,
    resultStat
      ? {label: 'Result', value: [resultStat, resultLabel].filter(Boolean).join(' ')}
      : null,
  ].filter((fact): fact is {label: string; value: string} => fact !== null)

  return (
    <article
      className="flex flex-col gap-[40px] py-[8px] md:py-[24px]"
      data-testid="case-study-content"
    >
      {/* Hero card: eyebrow, H1, subtitle and summary, with the client logo and headline result */}
      <section
        className="mx-auto flex w-full max-w-5xl flex-col gap-[24px] rounded-[40px] p-[28px] text-[#F5F5F7] md:gap-[32px] md:p-[56px]"
        style={{background: PRIMARY}}
      >
        <div className="flex flex-wrap items-center gap-[8px]">
          <span className="a text-sm font-extrabold tracking-[0.12em]" style={{color: ACCENT}}>
            CASE FILE
          </span>
          {signal && (
            <span
              className="a rounded-full px-[12px] py-[4px] text-xs font-extrabold uppercase tracking-[0.06em] text-[#0A0A0A]"
              style={{background: ACCENT}}
              data-sanity={dataAttribute('signal')}
            >
              {signal}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-[16px]">
          <h1
            className="a font-black leading-[0.9] tracking-[-0.04em]"
            style={{fontSize: 'clamp(2.75rem, 7.5vw, 6.5rem)'}}
            data-testid="page-title"
            data-sanity={dataAttribute('title')}
          >
            {title}
          </h1>
          {subtitle && (
            <h3
              className="a max-w-3xl text-2xl font-extrabold leading-tight tracking-[-0.02em] text-[#DCE1FA] md:text-4xl"
              data-sanity={dataAttribute('subtitle')}
            >
              {subtitle}
            </h3>
          )}
        </div>

        {Array.isArray(overview) && (
          <div
            className="r max-w-2xl text-lg leading-relaxed text-[#E8EBFB] md:text-2xl"
            data-sanity={dataAttribute('overview')}
          >
            <CustomPortableText
              id={data._id}
              type={data._type}
              path={['overview']}
              value={overview}
            />
          </div>
        )}

        {(logoUrl || resultStat) && (
          <div className="mt-[8px] flex items-end justify-between gap-[24px] border-t-[1.5px] border-[#F5F5F7] pt-[24px]">
            {logoUrl ? (
              <div
                className="flex h-[80px] w-[80px] shrink-0 items-center justify-center overflow-hidden rounded-full border-[1.5px] border-[#0A0A0A] bg-white p-[12px] shadow-lg md:h-[128px] md:w-[128px] md:p-[18px]"
                data-sanity={dataAttribute('clientLogo')}
              >
                <Image
                  src={logoUrl}
                  alt={clientLogo?.alt || (client ? `${client} logo` : 'Client logo')}
                  width={160}
                  height={160}
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <span />
            )}
            {resultStat && (
              <div className="flex flex-col items-end text-right">
                <span
                  className="a font-black leading-[0.85] tracking-[-0.05em]"
                  style={{fontSize: 'clamp(3.25rem, 11vw, 9rem)'}}
                  data-sanity={dataAttribute('resultStat')}
                >
                  {resultStat}
                </span>
                {resultLabel && (
                  <span className="r mt-[8px] max-w-xs text-sm text-[#DCE1FA] md:text-lg">
                    {resultLabel}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Cover image, when one has been added */}
      {coverImage?.asset && (
        <ImageBox
          data-sanity={dataAttribute('coverImage')}
          image={coverImage}
          alt=""
          classesWrapper="relative mx-auto aspect-[16/9] w-full max-w-5xl overflow-hidden rounded-[40px]"
        />
      )}

      {/* Key facts */}
      {(facts.length > 0 || (tags && tags.length > 0) || site) && (
        <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-x-[24px] md:grid-cols-3">
          {facts.map((fact) => (
            <div
              key={fact.label}
              className="flex flex-col gap-[4px] border-t-[1.5px] border-[#0A0A0A] py-[14px]"
            >
              <span className="r text-sm text-[#6B6B72]">{fact.label}</span>
              <span className="a text-base font-extrabold leading-snug md:text-lg">
                {fact.value}
              </span>
            </div>
          ))}
          {((tags && tags.length > 0) || site) && (
            <div className="flex flex-wrap items-center gap-[8px] border-t-[1.5px] border-[#0A0A0A] py-[14px] md:col-span-3">
              {tags?.map((tag) => (
                <span
                  key={tag}
                  className="a rounded-full border-[1.5px] border-[#0A0A0A] px-[12px] py-[4px] text-xs font-bold tracking-[0.04em]"
                >
                  {tag.toUpperCase()}
                </span>
              ))}
              {site && (
                <Link
                  href={site}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="r ml-auto text-base underline"
                  style={{color: PRIMARY}}
                >
                  Visit site
                </Link>
              )}
            </div>
          )}
        </div>
      )}

      {/* Body */}
      {Array.isArray(description) && (
        <div className="mx-auto w-full max-w-3xl">
          <CustomPortableText
            id={data._id}
            type={data._type}
            path={['description']}
            paragraphClasses="r my-[16px] text-lg leading-relaxed text-[#3A3A40] md:text-xl"
            value={description}
          />
        </div>
      )}
    </article>
  )
}

/** "Mar–Jul 2024", "Nov 2023 – Feb 2024", or "Mar 2024 – now". */
function formatPeriod(start?: string | null, end?: string | null) {
  if (!start) return null
  const fmt = (date: Date, withYear: boolean) =>
    date.toLocaleDateString('en-AU', {month: 'short', ...(withYear ? {year: 'numeric'} : {})})
  const from = new Date(start)
  if (!end) return `${fmt(from, true)} – now`
  const to = new Date(end)
  return from.getFullYear() === to.getFullYear()
    ? `${fmt(from, false)}–${fmt(to, true)}`
    : `${fmt(from, true)} – ${fmt(to, true)}`
}
