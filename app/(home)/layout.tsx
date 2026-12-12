import type {Metadata} from 'next'
import {VisualEditing} from 'next-sanity/visual-editing'
import {Inter_Tight, Newsreader} from 'next/font/google'
import {draftMode} from 'next/headers'

import {DraftModeProvider} from '@/components/DraftModeContext'
import {siteUrl} from '@/sanity/lib/api'
import {liveWaitFor, SanityLive} from '@/sanity/lib/live'

import {handleError} from '../(website)/client-functions'

const display = Inter_Tight({
  variable: '--font-home-display',
  subsets: ['latin'],
  weight: ['700', '800', '900'],
})
const serif = Newsreader({
  variable: '--font-home-serif',
  subsets: ['latin'],
  weight: ['400', '500'],
})

export const metadata: Metadata = {
  title: 'Phil Loney — Marketing strategist & systems thinker',
  description:
    'I find the commercial signal other marketers miss, turn it into a system you can test, then build the AI infrastructure to run that system at scale. Melbourne.',
  alternates: {canonical: siteUrl},
}

/**
 * Homepage-only chrome: the design uses its own pill nav and footer, distinct from the
 * generic settings-driven Navbar/Footer used everywhere else (see app/(website)/layout.tsx).
 * Deliberately not merged yet — see conversation notes / README for the plan to unify.
 */
export default async function HomeLayout({children}: LayoutProps<'/'>) {
  const {isEnabled: isDraftMode} = await draftMode()
  return (
    <DraftModeProvider isDraftMode={isDraftMode}>
      <div className={`${display.variable} ${serif.variable} home-page`}>{children}</div>
      {/* Keeps the Sanity-driven Case Files feed fresh when case studies are published or pinned */}
      <SanityLive onError={handleError} includeDrafts={isDraftMode} waitFor={liveWaitFor} />
      {isDraftMode && <VisualEditing />}
    </DraftModeProvider>
  )
}
