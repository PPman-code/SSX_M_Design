export function EmptyStateIllustration({ className }: { className?: string }) {
  return <img className={['empty-state-illustration', className].filter(Boolean).join(' ')}
    src={`${import.meta.env.BASE_URL}illustrations/empty/guanzai-sparkle.png`} width="108" height="108" alt="" />;
}
