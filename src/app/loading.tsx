import { PageContainer } from "@/components/layout/page-container";
import { LoadingState } from "@/components/shared/loading-state";

export default function Loading() {
  return (
    <PageContainer className="py-10 sm:py-14">
      <div className="mb-8 space-y-3">
        <div className="h-8 w-56 animate-pulse rounded-xl bg-brand-muted-bg" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded-lg bg-brand-muted-bg" />
      </div>
      <LoadingState count={8} />
    </PageContainer>
  );
}
