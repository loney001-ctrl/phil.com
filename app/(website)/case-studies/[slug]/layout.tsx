import {Inter_Tight, Newsreader} from 'next/font/google'

const display = Inter_Tight({
  variable: '--font-case-display',
  subsets: ['latin'],
  weight: ['700', '800', '900'],
})
const serif = Newsreader({
  variable: '--font-case-serif',
  subsets: ['latin'],
  weight: ['400', '500'],
})

/**
 * Brings the brand typefaces (Inter Tight / Newsreader) into case study pages, matching the
 * homepage and blog. Like the blog, it still sits inside the generic (website) Navbar/Footer.
 */
export default function CaseStudySlugLayout({children}: LayoutProps<'/case-studies/[slug]'>) {
  return (
    <div className={`${display.variable} ${serif.variable} case-study-page mb-[84px]`}>
      {children}
    </div>
  )
}
