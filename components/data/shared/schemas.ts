import { z } from "zod";

import { dataTableConfig } from "~/components/data/shared/config";

export const filterItemSchema = z.object({
  filterId: z.string(),
  id: z.string(),
  operator: z.enum(dataTableConfig.operators),
  value: z.union([z.string(), z.array(z.string())]),
  variant: z.enum(dataTableConfig.filterVariants),
});

export type FilterItemSchema = z.infer<typeof filterItemSchema>;

export const sortingItemSchema = z.object({
  desc: z.boolean(),
  id: z.string(),
});
