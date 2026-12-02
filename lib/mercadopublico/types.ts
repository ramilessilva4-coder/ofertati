export type PublicTender = {
  code: string;
  title: string;
  status: string;
  buyer: string;
  closeDate: string | null;
  estimatedAmount: number | null;
  currency: string | null;
  description: string;
  sourceUrl: string;
  type: string | null;
};
