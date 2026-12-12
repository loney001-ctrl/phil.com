import type {Metadata, ResolvingMetadata} from 'next'
import {createDataAttribute, defineQuery} from 'next-sanity'
import Image from 'next/image'
import Link from 'next/link'
import {notFound} from 'next/navigation'

import {CustomPortableText} from '@/components/CustomPortableText'
import {Header} from '@/components/Header'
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
    title: data?.title,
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

  const dataAttribute =
    data?._id && data._type
      ? createDataAttribute({
          baseUrl: studioUrl,
          id: data._id,
          type: data._type,
        })
      : null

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
    tags,
    title,
  } = data ?? {}
  const logoUrl = urlForImage(clientLogo)?.width(320).height(320).fit('max').url()

  const startYear = duration?.start ? new Date(duration.start).getFullYear() : undefined
  const endYear = duration?.end ? new Date(duration?.end).getFullYear() : 'Now'

  return (
    <div className="space-y-6" data-testid="case-study-content">
      {/* Header */}
      <Header
        id={data?._id || null}
        type={data?._type || null}
        path={['overview']}
        title={title || 'Untitled'}
        description={overview}
      />

      <div className="rounded-md border">
        {/* Hero: cover image, or a branded panel until one is added, with the client logo badge */}
        <div className="relative">
          {coverImage?.asset ? (
            <ImageBox
              data-sanity={dataAttribute?.('coverImage')}
              image={coverImage}
              // @TODO add alt field in schema
              alt=""
              classesWrapper="relative aspect-[16/9]"
            />
          ) : (
            <div
              className="relative flex aspect-[16/9] w-full flex-col justify-between overflow-hidden rounded-[3px] p-[24px] text-[#F5F5F7] md:p-[48px]"
              style={{background: '#1E3BC8'}}
            >
              {signal ? (
                <span className="self-end rounded-full bg-[#B8FF00] px-[16px] py-[6px] text-xs font-extrabold uppercase tracking-[0.08em] text-[#0A0A0A] md:text-sm">
                  {signal}
                </span>
              ) : (
                <span />
              )}
              {resultStat && (
                <div className="flex flex-col items-end text-right">
                  <span
                    className="font-black leading-[0.85] tracking-[-0.05em]"
                    style={{fontSize: 'clamp(3.5rem, 14vw, 12rem)'}}
                  >
                    {resultStat}
                  </span>
                  {resultLabel && (
                    <span className="mt-[8px] max-w-md text-base text-[#DCE1FA] md:text-xl">
                      {resultLabel}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
          {logoUrl && (
            <div
              className="absolute bottom-[16px] left-[16px] flex h-[80px] w-[80px] items-center justify-center overflow-hidden rounded-full border-[1.5px] border-[#0A0A0A] bg-white p-[12px] shadow-lg md:bottom-[32px] md:left-[32px] md:h-[144px] md:w-[144px] md:p-[20px]"
              data-sanity={dataAttribute?.('clientLogo')}
            >
              <Image
                src={logoUrl}
                alt={clientLogo?.alt || (client ? `${client} logo` : 'Client logo')}
                width={160}
                height={160}
                className="h-full w-full object-contain"
              />
            </div>
          )}
        </div>

        <div className="divide-inherit grid grid-cols-1 divide-y lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {/* Duration */}
          {!!(startYear && endYear) && (
            <div className="p-3 lg:p-4">
              <div className="text-xs md:text-sm">Duration</div>
              <div className="text-md md:text-lg">
                <span data-sanity={dataAttribute?.('duration.start')}>{startYear}</span>
                {' - '}
                <span data-sanity={dataAttribute?.('duration.end')}>{endYear}</span>
              </div>
            </div>
          )}

          {/* Client */}
          {client && (
            <div className="p-3 lg:p-4">
              <div className="text-xs md:text-sm">Client</div>
              <div className="text-md md:text-lg">{client}</div>
            </div>
          )}

          {/* Site */}
          {site && (
            <div className="p-3 lg:p-4">
              <div className="text-xs md:text-sm">Site</div>
              {site && (
                <Link target="_blank" className="text-md break-words md:text-lg" href={site}>
                  {site}
                </Link>
              )}
            </div>
          )}

          {/* Tags */}
          <div className="p-3 lg:p-4">
            <div className="text-xs md:text-sm">Tags</div>
            <div className="text-md flex flex-row flex-wrap md:text-lg">
              {tags?.map((tag, key) => (
                <div key={key} className="mr-1 break-words">
                  #{tag}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      {Array.isArray(description) && (
        <CustomPortableText
          id={data?._id || null}
          type={data?._type || null}
          path={['description']}
          paragraphClasses="font-serif max-w-3xl text-xl text-gray-600"
          value={description}
        />
      )}
    </div>
  )
}
