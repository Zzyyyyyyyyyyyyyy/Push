export type HeroOfferType =
  | "percent_off"
  | "fixed_amount"
  | "free_item"
  | "bogo";

export interface HeroOffer {
  type: HeroOfferType;
  value: number | string;
  max_redemptions_per_customer: number;
  max_redemptions_total: number | null;
  description?: string;
  valid_from?: string;
  valid_until?: string;
}
