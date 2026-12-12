export default function CaseStudySlugLoading() {
  return (
    <div
      className="flex flex-col gap-[40px] py-[8px] md:py-[24px]"
      aria-busy
      data-testid="case-study-loading"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-[24px] rounded-[40px] bg-[#1E3BC8] p-[28px] md:p-[56px]">
        <div className="h-[20px] w-[160px] animate-pulse rounded-full bg-white/20" />
        <div className="h-[64px] w-2/3 animate-pulse rounded bg-white/20 md:h-[96px]" />
        <div className="h-[28px] w-1/2 animate-pulse rounded bg-white/15" />
        <div className="h-[120px] w-full animate-pulse rounded-[24px] bg-white/10" />
      </div>
    </div>
  )
}
