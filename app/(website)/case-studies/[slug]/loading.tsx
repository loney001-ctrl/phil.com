export default function CaseStudySlugLoading() {
  return (
    <div
      className="flex flex-col gap-[40px] py-[8px] md:py-[24px]"
      aria-busy
      data-testid="case-study-loading"
    >
      <div className="mx-auto w-full max-w-4xl">
        <div className="h-10 w-2/3 animate-pulse rounded bg-gray-200 md:h-12" />
        <div className="mt-[24px] h-6 w-full animate-pulse rounded bg-gray-100" />
      </div>
      <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-[40px]">
        <div className="relative aspect-[16/9] animate-pulse bg-gray-200" />
      </div>
    </div>
  )
}
