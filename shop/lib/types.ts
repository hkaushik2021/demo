export type Product = {
  id: string;
  name: string;
  price: number;
  sizes: string[];
  description: string;
  image1: string;
  image2: string | null;
  image3: string | null;
  dateAdded: string | null;
  soldOut: boolean;
  isNew: boolean;
  discountPercent: number | null;
  salePrice: number | null;
};

export type Settings = {
  shopName: string;
  address: string;
  gstin: string;
  whatsappNumber: string;
  bannerText: string;
  prepaidDiscountPercent: number;
  newTagDays: number;
  itemsPerPage: number;
};
