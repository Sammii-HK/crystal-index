'use client'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { catalogueBackHref } from '../lib/catalogue-filters'

function BackLink({ query }: { query: string }) {
  return (
    <Link className="crystal-detail__back-link" href={catalogueBackHref(query)}>
      <ArrowLeft size={16} aria-hidden /> Back to crystals
    </Link>
  )
}

function BackLinkWithFilters() {
  return <BackLink query={useSearchParams()?.get('directory') ?? ''} />
}

/** Reads the visitor's filters in the browser: reading them on the server made every crystal page uncacheable. */
export default function BackToCrystals() {
  return (
    <Suspense fallback={<BackLink query="" />}>
      <BackLinkWithFilters />
    </Suspense>
  )
}
