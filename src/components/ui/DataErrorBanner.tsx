export function DataErrorBanner({ status }: { status: 'unconfigured' | 'error' }) {
  return (
    <div
      role="alert"
      className="border border-[#C94343] rounded-xl bg-[#FFFFFF] p-6 space-y-2"
    >
      <div className="text-sm font-bold text-[#C94343]">
        {status === 'error'
          ? 'Unable to load card and guide data right now.'
          : 'Card catalog is temporarily unavailable.'}
      </div>
      <p className="text-xs text-[#687386] bg-[#FFFFFF]">
        We encountered a problem connecting to our database. Please try again shortly.
      </p>
    </div>
  )
}
