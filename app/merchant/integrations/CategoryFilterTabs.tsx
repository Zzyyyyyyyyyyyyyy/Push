"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FilterTabs } from "@/components/merchant/shared";

interface CategoryFilterTabsProps {
  tabs: Array<{ value: string; label: string; count: number }>;
  value: string;
}

export default function CategoryFilterTabs({ tabs, value }: CategoryFilterTabsProps) {
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();

  function onChange(next: string) {
    const query = new URLSearchParams(params.toString());

    if (next === "All") {
      query.delete("category");
    } else {
      query.set("category", next);
    }

    const queryString = query.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname);
  }

  return (
    <div className="int-tabs-wrap">
      <FilterTabs tabs={tabs} value={value} onChange={onChange} />
    </div>
  );
}
