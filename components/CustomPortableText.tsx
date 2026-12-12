import type {PathSegment} from '@sanity/client/csm'
import {
  PortableText,
  type InferStrictComponents,
  type InferValue,
  type SanityQueries,
} from 'next-sanity'
import Link from 'next/link'

import ImageBox from '@/components/ImageBox'
import {TimelineSection} from '@/components/TimelineSection'

export function CustomPortableText({
  id,
  type,
  path,
  paragraphClasses,
  value,
}: {
  id: string | null
  type: string | null
  path: PathSegment[]
  paragraphClasses?: string
  value: InferValue<SanityQueries[keyof SanityQueries]>
}) {
  const components = {
    block: {
      normal: ({children}) => {
        return <p className={paragraphClasses}>{children}</p>
      },
      h2: ({children}) => (
        <h2 className="a mb-[16px] mt-[48px] text-2xl font-black tracking-[-0.02em] md:text-4xl">
          {children}
        </h2>
      ),
      h3: ({children}) => (
        <h3 className="a mb-[12px] mt-[32px] text-xl font-extrabold tracking-[-0.01em] md:text-2xl">
          {children}
        </h3>
      ),
      h4: ({children}) => (
        <h4 className="a mb-[8px] mt-[24px] text-lg font-extrabold">{children}</h4>
      ),
      blockquote: ({children}) => (
        <blockquote className="my-6 border-l-4 border-gray-300 pl-4 font-serif text-xl italic text-gray-600">
          {children}
        </blockquote>
      ),
    },
    list: {
      bullet: ({children}) => (
        <ul className="r my-[16px] ml-[24px] list-disc space-y-[8px] text-lg text-[#3A3A40] md:text-xl">
          {children}
        </ul>
      ),
      number: ({children}) => (
        <ol className="r my-[16px] ml-[24px] list-decimal space-y-[8px] text-lg text-[#3A3A40] md:text-xl">
          {children}
        </ol>
      ),
    },
    listItem: {
      bullet: ({children}) => <li className="pl-[4px]">{children}</li>,
      number: ({children}) => <li className="pl-[4px]">{children}</li>,
    },
    marks: {
      link: ({children, value: mark}) => {
        if (!mark?.href) return children

        return (
          <Link
            className="underline transition hover:opacity-50"
            href={mark.href}
            rel="noreferrer noopener"
          >
            {children}
          </Link>
        )
      },
    },
    types: {
      image: ({value: image}) => {
        return (
          <div className="my-6 space-y-2">
            <ImageBox image={image} alt={image.alt} classesWrapper="relative aspect-[16/9]" />
            {image?.caption && (
              <div className="font-sans text-sm text-gray-600">{image.caption}</div>
            )}
          </div>
        )
      },
      table: ({value: table}) => {
        const rows = (table.rows ?? []).map((row) => row.cells ?? [])
        if (rows.length === 0) return null
        const [head, ...body] = table.hasHeaderRow ? rows : [null, ...rows]
        return (
          <div className="my-[32px] overflow-x-auto">
            <table className="r w-full border-collapse text-left text-base md:text-lg">
              {table.caption && (
                <caption className="mb-[12px] text-left text-sm font-bold uppercase tracking-[0.06em] text-gray-500">
                  {table.caption}
                </caption>
              )}
              {head && (
                <thead>
                  <tr className="border-b-[1.5px] border-black">
                    {head.map((cell, i) => (
                      <th
                        key={i}
                        scope="col"
                        className="a py-[12px] pr-[24px] align-bottom text-sm font-extrabold uppercase tracking-[0.06em]"
                      >
                        {cell}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {body.map((cells, r) => (
                  <tr key={r} className="border-b border-[#D6D6DB]">
                    {cells?.map((cell, i) =>
                      i === 0 ? (
                        <th
                          key={i}
                          scope="row"
                          className="a py-[12px] pr-[24px] align-top font-extrabold"
                        >
                          {cell}
                        </th>
                      ) : (
                        <td key={i} className="py-[12px] pr-[24px] align-top text-[#3A3A40]">
                          {cell}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      },
      callout: ({value: callout}) => (
        <aside className="my-[40px] flex flex-col gap-[20px] rounded-[32px] bg-[#0A0A0A] p-[32px] text-[#F5F5F7] md:flex-row md:items-center md:justify-between md:p-[40px]">
          <p className="a text-xl font-extrabold leading-snug tracking-[-0.01em] md:text-2xl">
            {callout.text}
          </p>
          {callout.href && (
            <Link
              href={callout.href}
              className="a shrink-0 self-start rounded-lg bg-[#B8FF00] px-[24px] py-[16px] text-sm font-black tracking-[0.06em] text-[#0A0A0A] no-underline md:self-center"
            >
              {callout.linkLabel || 'GET IN TOUCH'}
            </Link>
          )}
        </aside>
      ),
      timeline: ({value: timeline}) => {
        const {items, _key} = timeline
        return (
          <TimelineSection
            key={_key}
            id={id}
            type={type}
            path={[...path, {_key}, 'items']}
            timelines={items}
          />
        )
      },
    },
  } satisfies InferStrictComponents<typeof value>

  return <PortableText components={components} value={value} />
}
