import type { ProdRules } from '@/utils/prodRules';

export interface Campaign {
  campaignId: number | string;
  brandName: string;
  impressionTarget: number;
  clickTarget: number;
  totalBudget: string;
  status: number;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
}

export interface Slot {
  slotId: number | string;
  slotType?: string;
  name: string;
  platform: number;
  width: string;
  height: string;
  isActive: number;
  createdAt: string;
  updatedAt: string;
}

export interface Ad {
  adId: number | string;
  campaignId: number | string;
  name: string;
  label: string;
  slotId: number | string;
  slotType?: string;
  slotName?: string;
  slotWidth?: string;
  slotHeight?: string;
  impressionTarget: number;
  clickTarget: number;
  impressionPixel: string;
  clickPixel: string;
  targetUrl: string;
  status: number; // 0: inactive, 1: active
  categories: Record<string, number> | CategoryPath;
  sites: Record<string, number>;
  location: Record<string, number>;
  brandTargets: Record<string, number>;
  priceRangeMin: number;
  priceRangeMax: number;
  ageRangeMin: number;
  ageRangeMax: number;
  priority: number;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  creativeUrl: string;
  creativeUrls?: string[];
  targetUrls?: string[];  // carousel (serveStrategy 10): targetUrls[i] is the landing page of creativeUrls[i]
  popupCreativeUrl?: string;  // popup (serveStrategy 11): the banner a tap on the ad opens
  logo?: string;
  otherDetails?: Record<string, any>;
  gender: string;
  isTestPhase?: number;
  serveStrategy: number;
  isModelType?: number;
  couponCode?: string;
  impressionCharge?: number;
  clickCharge?: number;
  minBid?: number;
  maxBid?: number;
  bidModel?: number;
  keywords?: string[];
  prodRules?: ProdRules | null;   // V2, serveStrategy 9
  isExtraDetails?: number;
  extraDetails?: Record<string, any> | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiAd {
  adId: number | string;
  campaignId: number | string;
  name: string;
  label: string;
  slotId?: number | string;
  slotType?: string;
  slotName?: string;
  slotWidth?: string;
  slotHeight?: string;
  impressionTarget: number;
  clickTarget: number;
  impressionPixel: string;
  clickPixel: string;
  targetUrl: string;
  status: number;
  categories: Record<string, number>;
  sites: Record<string, number>;
  location: Record<string, number>;
  brandTargets: Record<string, number>;
  priceRangeMin: number;
  priceRangeMax: number;
  ageRangeMin: number;
  ageRangeMax: number;
  priority: number;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  creativeUrl: string;
  logo?: string;
  otherDetails?: Record<string, any>;
  gender: string;
  isTestPhase: number;
  serveStrategy: number;
  isModelType: number;
  couponCode?: string;
  impressionCharge?: number;
  clickCharge?: number;
  minBid?: number;
  maxBid?: number;
  bidModel?: number;
  keywords?: string[];
  prodRules?: ProdRules | null;   // V2, serveStrategy 9
  isExtraDetails?: number;
  extraDetails?: Record<string, any> | null;
  createdAt: string;
  updatedAt: string;
}

export const mapApiAdToAd = (apiAd: ApiAd): Ad => ({
  ...apiAd,
  slotId: apiAd.slotId ?? (apiAd as any).slotType ?? 0,
  adId: apiAd.adId ?? (apiAd as any).id ?? 0,
  campaignId: apiAd.campaignId ?? 0,
} as Ad);

export interface SlotListResponse {
  status: number;
  message: string;
  data: {
    slotList: Slot[];
  };
}

export interface CampaignResponse {
  status: number;
  message: string;
  data: {
    campaignList: Campaign[];
  };
}

export interface MetricsData {
  impressions: number;
  clicks: number;
  ctr: number;
  conversions: number;
  landingCount: number;
}

export interface TrendDataPoint {
  date: string;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  conversionRate: number;
  landingCount?: number;
}

export interface BreakdownData {
  name: string;
  value: number;
  percentage: number;
  impressions: number;
  clicks: number;
  conversions: number;
}

export interface FilterState {
  dateRange: {
    from: string;
    to: string;
  };
  periodType: string;
  campaigns: string[];
  platforms: string[];
  gender: string[];
  ageGroups: string[];
  adNames: string[];
}

export interface CategoryDetail {
  path: string;
  catId: number;
}

export interface CategoryDetails {
  [categoryName: string]: CategoryDetail;
}

export interface HierarchicalCategory {
  catId: number;
  catName: string;
}

export interface CategoryLevel {
  catId: number;
  catName: string;
  productCount?: number;     // products in this category's subtree
  mapped?: CategoryLevel[];  // same category written differently, merged in by the API on save
}

// A /categorySearch hit: the category plus its breadcrumb from the root, itself included.
export interface CategorySearchResult extends CategoryLevel {
  path: CategoryLevel[];
}

export interface CategorySelection {
  path: CategoryLevel[];  // Full breadcrumb path
  selected: CategoryLevel;  // The actually selected category
}

export interface CategoryPath {
  selections: CategorySelection[];
}

export interface LocationDetails {
  [locationName: string]: number;
}

export interface TrendChartSeries {
  name: string;
  data: TrendDataPoint[];
}