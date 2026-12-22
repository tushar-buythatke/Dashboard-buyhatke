import { buildApiUrl } from '@/config/api';
import { normalizeAdList } from '@/utils/v2Normalizer';
import type { ProdRules } from '@/utils/prodRules';
import type { CategoryLevel, CategorySearchResult } from '@/types';

const getAdApiUrl = () => buildApiUrl('/ads');

export interface SiteDetail {
  domain: string[];
  name: string;
  image: string;
}

export interface SiteDetails {
  [key: string]: SiteDetail;
}

export interface LocationDetails {
  [locationName: string]: number;
}

export interface CategoryDetail {
  path: string;
  catId: number;
}

export interface CategoryDetails {
  [categoryName: string]: CategoryDetail;
}

export interface CreativeUploadResponse {
  status: number;
  message?: string;
  err?: string;
  data?: {
    creativeUrl: string;
  };
}

export interface CreateAdData {
  campaignId: number;
  slotId: number;
  label: string;
  impressionTarget: number;
  clickTarget: number;
  impressionPixel?: string;
  clickPixel?: string;
  targetUrl?: string;
  categories: { [key: string]: number };
  sites: { [key: string]: number };
  location: { [key: string]: number };
  brandTargets?: { [key: string]: number };
  priceRangeMin?: number;
  priceRangeMax?: number;
  ageRangeMin?: number;
  ageRangeMax?: number;
  priority: number;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  creativeUrl: string;
  creativeUrls?: string[];
  targetUrls?: string[];
  popupCreativeUrl?: string;
  gender?: string;
  status: number;
  isTestPhase: number;
  serveStrategy: number;
  isModelType?: number;
  couponCode?: string;
  impressionCharge?: number;
  clickCharge?: number;
  minBid?: number;
  maxBid?: number;
  bidModel?: number;
  keywords?: string[];
  prodRules?: ProdRules | null;   // V2, serveStrategy 9; null clears
  isExtraDetails?: number;
  extraDetails?: Record<string, any>;
}

export interface UpdateAdData {
  campaignId?: number;
  slotId?: number;
  label?: string;
  impressionTarget?: number;
  clickTarget?: number;
  impressionPixel?: string;
  clickPixel?: string;
  targetUrl?: string;
  categories?: { [key: string]: number };
  sites?: { [key: string]: number };
  location?: { [key: string]: number };
  brandTargets?: { [key: string]: number };
  priceRangeMin?: number;
  priceRangeMax?: number;
  ageRangeMin?: number;
  ageRangeMax?: number;
  priority?: number;
  startDate?: string;
  startTime?: string;
  endDate?: string;
  endTime?: string;
  creativeUrl?: string;
  creativeUrls?: string[];
  targetUrls?: string[];
  popupCreativeUrl?: string;
  gender?: string;
  status?: number;
  isTestPhase?: number;
  serveStrategy?: number;
  isModelType?: number;
  couponCode?: string;
  impressionCharge?: number;
  clickCharge?: number;
  minBid?: number;
  maxBid?: number;
  bidModel?: number;
  keywords?: string[];
  prodRules?: ProdRules | null;   // V2, serveStrategy 9; null clears
  isExtraDetails?: number;
  extraDetails?: Record<string, any>;
}

class AdService {
  // Get ads with filters
  async getAds(filters?: {
    campaignId?: number;
    slotId?: number;
    adId?: number;
    status?: number;
  }): Promise<{ success: boolean; data?: any; message?: string }> {
    try {
      const params = new URLSearchParams();
      if (filters?.campaignId) params.append('campaignId', filters.campaignId.toString());
      if (filters?.slotId) params.append('slotId', filters.slotId.toString());
      if (filters?.adId) params.append('adId', filters.adId.toString());
      if (filters?.status !== undefined) params.append('status', filters.status.toString());

      const url = `${getAdApiUrl()}${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await fetch(url, {
        method: 'GET',
        credentials: 'omit',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      if (result.data?.adsList) {
        result.data.adsList = normalizeAdList(result.data.adsList);
      }
      return {
        success: result.status === 1,
        data: result.data,
        message: result.message
      };
    } catch (error) {
      console.error('Error fetching ads:', error);
      return {
        success: false,
        message: 'Failed to fetch ads'
      };
    }
  }

  // Get site details for dropdown
  async getSiteDetails(): Promise<{ success: boolean; data?: SiteDetails; message?: string }> {
    try {
      const response = await fetch(`${getAdApiUrl()}/siteDetails`, {
        method: 'GET',
        credentials: 'omit',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      return {
        success: result.status === 1,
        data: result.data?.siteDetails,
        message: result.message
      };
    } catch (error) {
      console.error('Error fetching site details:', error);
      return {
        success: false,
        message: 'Failed to fetch site details'
      };
    }
  }

  // Get location details for auto-suggestion
  async getLocationDetails(): Promise<{ success: boolean; data?: LocationDetails; message?: string }> {
    try {
      const response = await fetch(`${getAdApiUrl()}/locationDetails`, {
        method: 'GET',
        credentials: 'omit',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      // Convert string values to numbers to match the interface
      let locationDetails: LocationDetails = {};
      if (result.status === 1 && result.data?.locationDetails) {
        locationDetails = Object.entries(result.data.locationDetails).reduce((acc, [locationName, value]) => {
          acc[locationName] = parseInt(value as string, 10) || 0;
          return acc;
        }, {} as LocationDetails);
      }

      return {
        success: result.status === 1,
        data: locationDetails,
        message: result.message
      };
    } catch (error) {
      console.error('Error fetching location details:', error);
      return {
        success: false,
        message: 'Failed to fetch location details'
      };
    }
  }

  // Get category suggestions based on search term (LEGACY)
  async getCategoryDetails(searchTerm: string): Promise<{ success: boolean; data?: CategoryDetails; message?: string }> {
    try {
      const response = await fetch(`${getAdApiUrl()}/categoryDetails?param=${encodeURIComponent(searchTerm)}`, {
        method: 'GET',
        credentials: 'omit',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      return {
        success: result.status === 1,
        data: result.data?.categoryDetails,
        message: result.message
      };
    } catch (error) {
      console.error('Error fetching category details:', error);
      return {
        success: false,
        message: 'Failed to fetch category details'
      };
    }
  }

  // Get hierarchical category details with drilldown support
  async getCategoryDetails2(catId?: number): Promise<{
    success: boolean;
    data?: Record<number, string>;
    message?: string
  }> {
    try {
      const url = catId
        ? `${getAdApiUrl()}/categoryDetails2?catId=${catId}`
        : `${getAdApiUrl()}/categoryDetails2`;

      const response = await fetch(url, {
        method: 'GET',
        credentials: 'omit',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      const categoryDetails = result.data?.categoryDetails || [];

      // Transform array to {catId: catName} format
      const transformedData = categoryDetails.reduce((acc: Record<number, string>, item: { catId: number; catName: string }) => {
        acc[item.catId] = item.catName;
        return acc;
      }, {});

      return {
        success: result.status === 1,
        data: transformedData,
        message: result.message
      };
    } catch (error) {
      console.error('Error fetching hierarchical category details:', error);
      return {
        success: false,
        data: {},
        message: 'Failed to fetch category details'
      };
    }
  }

  // Children of catId (top-level categories without it), each with productCount and
  // mapped variants. Same /categoryDetails2 call as getCategoryDetails2, but keeps
  // the whole row instead of reducing it to { catId: catName }.
  async getCategoryOptions(catId?: number): Promise<{ success: boolean; data: CategoryLevel[]; message?: string }> {
    try {
      const url = catId
        ? `${getAdApiUrl()}/categoryDetails2?catId=${catId}`
        : `${getAdApiUrl()}/categoryDetails2`;
      const response = await fetch(url, {
        method: 'GET',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
      });
      const result = await response.json();
      return {
        success: result.status === 1,
        data: (result.data?.categoryDetails || []) as CategoryLevel[],
        message: result.message,
      };
    } catch (error) {
      console.error('Error fetching category options:', error);
      return { success: false, data: [], message: 'Failed to fetch category details' };
    }
  }

  // Categories whose name contains the search term, each with its breadcrumb path.
  async searchCategories(searchTerm: string): Promise<{ success: boolean; data: CategorySearchResult[]; message?: string }> {
    try {
      const response = await fetch(`${getAdApiUrl()}/categorySearch?q=${encodeURIComponent(searchTerm)}`, {
        method: 'GET',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
      });
      const result = await response.json();
      return {
        success: result.status === 1,
        data: (result.data?.categories || []) as CategorySearchResult[],
        message: result.message,
      };
    } catch (error) {
      console.error('Error searching categories:', error);
      return { success: false, data: [], message: 'Failed to search categories' };
    }
  }

  // Upload creative file
  async uploadCreative(file: File, slotId: string | number): Promise<{ success: boolean; creativeUrl?: string; message?: string }> {
    const formData = new FormData();
    formData.append('image', file); // Using 'image' key instead of 'file'
    formData.append('slotId', String(slotId));

    try {
      const response = await fetch(`${getAdApiUrl()}/uploadCreative?userId=1`, {
        method: 'POST',
        body: formData,
      });

      const result: CreativeUploadResponse = await response.json();

      if (result.status === 1 && result.data?.creativeUrl) {
        return {
          success: true,
          creativeUrl: result.data.creativeUrl,
        };
      } else {
        return {
          success: false,
          message: result.err || result.message || 'File upload failed'
        };
      }
    } catch (error) {
      console.error('Error uploading creative:', error);
      return {
        success: false,
        message: 'An unexpected error occurred'
      };
    }
  }

  // Upload the popup banner of a popup ad (serveStrategy 11). The _popup suffix
  // tells the API it is not slot-sized, like the logo.
  async uploadPopup(file: File, slotId: string | number): Promise<{ success: boolean; creativeUrl?: string; message?: string }> {
    const fileExtension = file.name.split('.').pop();
    const fileName = file.name.replace(/\.[^/.]+$/, '');
    const popupFile = new File([file], `${fileName}_popup.${fileExtension}`, { type: file.type });
    const formData = new FormData();
    formData.append('image', popupFile);
    formData.append('slotId', String(slotId));

    try {
      const response = await fetch(`${getAdApiUrl()}/uploadCreative?userId=1`, {
        method: 'POST',
        body: formData,
      });
      const result: CreativeUploadResponse = await response.json();
      if (result.status === 1 && result.data?.creativeUrl) {
        return { success: true, creativeUrl: result.data.creativeUrl };
      }
      return { success: false, message: result.err || result.message || 'Popup upload failed' };
    } catch (error) {
      console.error('Error uploading popup banner:', error);
      return { success: false, message: 'An unexpected error occurred' };
    }
  }

  // Upload logo file (with _logo suffix in filename)
  async uploadLogo(file: File, slotId: string | number): Promise<{ success: boolean; creativeUrl?: string; message?: string }> {
    const formData = new FormData();
    
    // Create a new File object with _logo suffix
    const fileExtension = file.name.split('.').pop();
    const fileName = file.name.replace(/\.[^/.]+$/, ''); // Remove extension
    const logoFileName = `${fileName}_logo.${fileExtension}`;
    const logoFile = new File([file], logoFileName, { type: file.type });
    
    formData.append('image', logoFile);
    formData.append('slotId', String(slotId));

    try {
      const response = await fetch(`${getAdApiUrl()}/uploadCreative?userId=1`, {
        method: 'POST',
        body: formData,
      });

      const result: CreativeUploadResponse = await response.json();

      if (result.status === 1 && result.data?.creativeUrl) {
        return {
          success: true,
          creativeUrl: result.data.creativeUrl,
        };
      } else {
        return {
          success: false,
          message: result.message || 'Logo upload failed'
        };
      }
    } catch (error) {
      console.error('Error uploading logo:', error);
      return {
        success: false,
        message: 'An unexpected error occurred'
      };
    }
  }

  // Create new ad
  async createAd(adData: CreateAdData, userId: number = 1): Promise<{ success: boolean; data?: any; message?: string }> {
    try {
      // Ensure time is in HH:mm:ss format if provided as HH:mm
      const formattedData = {
        ...adData,
        startTime: adData.startTime ? (adData.startTime.split(':').length === 2 ? `${adData.startTime}:00` : adData.startTime) : '00:00:00',
        endTime: adData.endTime ? (adData.endTime.split(':').length === 2 ? `${adData.endTime}:59` : adData.endTime) : '23:59:59'
      };

      const response = await fetch(`${getAdApiUrl()}?userId=${userId}`, {
        method: 'POST',
        credentials: 'omit',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formattedData),
      });

      const result = await response.json();
      return {
        success: result.status === 1,
        data: result.data,
        message: result.message
      };
    } catch (error) {
      console.error('Error creating ad:', error);
      return {
        success: false,
        message: 'Failed to create ad'
      };
    }
  }

  // Update an existing ad
  async updateAd(adId: string | number, data: UpdateAdData): Promise<{ success: boolean; data?: any; message?: string }> {
    try {
      // Ensure time is in HH:mm:ss format if provided as HH:mm
      const formattedData = {
        ...data,
        startTime: data.startTime ? (data.startTime.split(':').length === 2 ? `${data.startTime}:00` : data.startTime) : data.startTime,
        endTime: data.endTime ? (data.endTime.split(':').length === 2 ? `${data.endTime}:59` : data.endTime) : data.endTime
      };

      const response = await fetch(`${getAdApiUrl()}/${adId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formattedData)
      });

      const result = await response.json();

      if (result.status === 1) {
        return {
          success: true,
          data: result.data
        };
      } else {
        return {
          success: false,
          message: result.message || 'Failed to update ad'
        };
      }
    } catch (error) {
      console.error('Error updating ad:', error);
      return {
        success: false,
        message: 'An unexpected error occurred'
      };
    }
  }

  // Clone existing ad
  async cloneAd(adId: string | number, userId: number = 1): Promise<{ success: boolean; data?: any; message?: string }> {
    try {
      const response = await fetch(`${getAdApiUrl()}/clone?userId=${userId}`, {
        method: 'POST',
        credentials: 'omit',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ adId }),
      });

      const result = await response.json();
      return {
        success: result.status === 1,
        data: result.data,
        message: result.message
      };
    } catch (error) {
      console.error('Error cloning ad:', error);
      return {
        success: false,
        message: 'Failed to clone ad'
      };
    }
  }

  // Get ad labels for suggestion
  async getAdLabels(campaignId: string | number): Promise<{ success: boolean; data?: Array<{ name: string; label: string; adId: string | number }>; message?: string }> {
    try {
      console.log(`🔍 Fetching ad labels for campaign ID: ${campaignId}`);

      // Using the correct API endpoint
      const response = await fetch(`${getAdApiUrl()}?campaignId=${campaignId}`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log(`📊 Raw API response for campaign ${campaignId}:`, result);

      if (result.status === 1 && result.data?.adsList) {
        console.log(`📝 Found ${result.data.adsList.length} ads in campaign ${campaignId}`);
        const adsList = normalizeAdList(result.data.adsList);

        // Extract both name, label and adId for each ad with better error handling
        const adInfo = adsList
          .map((ad: any, index: number) => {
            console.log(`🔍 Processing ad ${index + 1}:`, ad);

            // Use label as name if name is missing (common pattern)
            const name = ad.name || ad.label || `Ad ${ad.adId || index + 1}`;
            const label = ad.label || ad.name || `Label ${ad.adId || index + 1}`;
            const adId = ad.adId;

            return {
              name: String(name).trim(),
              label: String(label).trim(),
              adId: adId
            };
          })
          .filter((info: { name: string; label: string; adId: string | number }) => {
            const isValid = info.name && info.name !== '' && info.label && info.label !== '' && info.adId != null && String(info.adId) !== '';
            if (!isValid) {
              console.warn(`⚠️ Filtered out invalid ad info:`, info);
            }
            return isValid;
          });

        console.log(`✅ Processed ${adInfo.length} valid ad labels for campaign ${campaignId}:`, adInfo);

        return {
          success: true,
          data: adInfo,
          message: `Found ${adInfo.length} ads`
        };
      } else {
        const message = result.message || 'No ads found in this campaign';
        console.log(`ℹ️ No ads found for campaign ${campaignId}:`, message);

        return {
          success: true, // Changed to true since this is not an error, just no data
          data: [],
          message: message,
        };
      }
    } catch (error) {
      console.error(`❌ Error fetching ad labels for campaign ${campaignId}:`, error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'An unexpected error occurred',
      };
    }
  }

  // Archive an ad
  async archiveAd(adId: string | number, userId: number = 1): Promise<{ success: boolean; data?: any; message?: string }> {
    try {
      console.log(`📦 Archiving ad ${adId}...`);

      if (!adId || (typeof adId === 'number' && (isNaN(adId) || adId < 0))) {
        return {
          success: false,
          message: 'Invalid ad ID'
        };
      }

      const response = await fetch(`${getAdApiUrl()}/archive?userId=${userId}`, {
        method: 'POST',
        credentials: 'omit',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ adId })
      });

      const result = await response.json();

      if (result.status === 1) {
        console.log(`✅ Ad ${adId} archived successfully`);
        return {
          success: true,
          data: result.data,
          message: result.message || 'Ad archived successfully'
        };
      } else {
        console.error(`❌ Failed to archive ad ${adId}:`, result.message);
        return {
          success: false,
          message: result.message || 'Failed to archive ad'
        };
      }
    } catch (error) {
      console.error(`❌ Error archiving ad ${adId}:`, error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'An unexpected error occurred while archiving ad'
      };
    }
  }
}

export const adService = new AdService(); 