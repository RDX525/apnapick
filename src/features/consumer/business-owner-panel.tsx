"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { loadBusinessViewer } from "@/features/consumer/business-viewer";

export function BusinessOwnerPanel({
  businessId,
  isClaimed,
}: {
  businessId: string;
  isClaimed: boolean;
}) {
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadBusinessViewer(businessId).then((viewer) => {
      if (!cancelled && viewer?.isOwner) setIsOwner(true);
    });
    return () => {
      cancelled = true;
    };
  }, [businessId]);

  return (
    <div className="border-border border-t pt-6">
      <p className="text-muted-foreground">
        {isOwner
          ? "Keep this listing accurate for customers."
          : isClaimed
            ? "See something that needs correcting?"
            : "Do you manage this business?"}
      </p>
      <Button asChild variant="outline" className="mt-3">
        <Link
          href={
            isOwner
              ? "/business/dashboard/profile"
              : isClaimed
                ? "/help"
                : "/business/onboarding"
          }
        >
          {isOwner
            ? "Manage listing"
            : isClaimed
              ? "Suggest an edit"
              : "Claim this business"}
        </Link>
      </Button>
    </div>
  );
}
