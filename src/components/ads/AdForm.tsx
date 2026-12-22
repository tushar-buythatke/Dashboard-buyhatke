import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, Calendar as CalendarIcon, Clock, FileText, Star, Radio, Loader2, X, Settings, Zap, CheckCircle2, Plus, Image as ImageIcon, Package, Ticket, Plane, Lock, AlertTriangle, IndianRupee, Gavel, ChevronsUpDown, Check, Percent, Hash, Braces, ScanSearch, Images, ChevronUp, ChevronDown, AppWindow } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VelvetBackButton } from '@/components/ui/velvet-back-button';
import { VelvetLoader } from '@/components/ui/velvet-loader';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { LocationAutoSuggest, BrandInput } from '@/components/ui/auto-suggest';
import { MultiHierarchicalCategorySelector } from '@/components/ui/multi-hierarchical-category-selector';
import { SiteSelect } from '@/components/ui/site-select';
import { adService } from '@/services/adService';
import { buildApiUrl } from '@/config/api';
import { normalizeAd, normalizeRouteId, isV2Active, resolveCatIds } from '@/utils/v2Normalizer';

// The ad's slot field now carries the real slotId (UUID in V2). Match a slot by its
// slotId, with a slotType fallback so any legacy value still resolves.
const slotMatches = (slot: { slotId: string | number; slotType?: string | number }, target: string | number | undefined | null): boolean => {
  if (target == null || target === '') return false;
  return String(slot.slotId) === String(target) || (slot.slotType != null && String(slot.slotType) === String(target));
};
import { toast } from 'sonner';
import { Slot, Ad, CategoryPath } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { getPlatformName, PLATFORM_OPTIONS } from '@/utils/platform';
import { getCacheBustedUrl, getCarouselTargets, getCreativeUrls, isHttpUrl, isVideoCreative, MAX_CREATIVE_IMAGES, toLocalDateInput } from '@/utils/adUtils';
import { CAROUSEL_SERVE_STRATEGY, MIN_CAROUSEL_SLIDES, POPUP_SERVE_STRATEGY } from '@/constants/serveStrategy';
import { usePermissions } from '@/context/PermissionsContext';
import { FileUpload } from '@/components/ui/file-upload';
import { ProdRulesBuilder } from '@/components/ads/ProdRulesBuilder';
import { PROD_MATCH_SERVE_STRATEGY, emptyProdRules, toFormProdRules, toApiProdRules, prodRulesError } from '@/utils/prodRules';

// Elegant Toggle Component
interface ElegantToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'primary';
}

const ElegantToggle: React.FC<ElegantToggleProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  size = 'md',
  variant = 'default'
}) => {

  const sizeClasses = {
    sm: { toggle: 'w-8 h-4', thumb: 'w-3 h-3', translateX: 'translate-x-4' },
    md: { toggle: 'w-10 h-5', thumb: 'w-4 h-4', translateX: 'translate-x-5' },
    lg: { toggle: 'w-12 h-6', thumb: 'w-5 h-5', translateX: 'translate-x-6' }
  };

  const variantClasses = {
    default: checked ? 'bg-[var(--h-iris-500)]' : 'bg-[var(--h-line-2)] ',
    success: checked ? 'bg-[var(--h-mint)]' : 'bg-[var(--h-line-2)] ',
    warning: checked ? 'bg-[var(--h-amber)]' : 'bg-[var(--h-line-2)] ',
    primary: checked ? 'bg-[var(--h-iris-500)]' : 'bg-[var(--h-line-2)] '
  };

  return (
    <motion.div
      onClick={() => !disabled && onChange(!checked)}
      className={`
        flex items-center p-3 rounded-xl border-2 cursor-pointer transition-all duration-300 group
        ${disabled
          ? 'opacity-50 cursor-not-allowed bg-[var(--h-surface-2)] border-[var(--h-line-2)] '
          : checked
            ? 'bg-[var(--h-iris-500)] border-[var(--h-line-accent)] hover:shadow-lg'
            : 'bg-[var(--h-surface)] border-[var(--h-line-2)] hover:border-[var(--h-line-2)] hover:shadow-md'
        }
      `}
      whileHover={!disabled ? { scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
    >
      <div className={`
        relative ${sizeClasses[size].toggle} rounded-full transition-all duration-300 mr-3 flex-shrink-0
        ${variantClasses[variant]}
      `}>
        <motion.div
          className={`
            absolute top-0.5 ${sizeClasses[size].thumb} bg-[var(--h-surface)] rounded-full shadow-lg transition-all duration-300 flex items-center justify-center
          `}
          animate={{
            x: checked ? (size === 'sm' ? 16 : size === 'md' ? 20 : 24) : 2
          }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        >
          {checked && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <CheckCircle2 className={`${size === 'sm' ? 'h-2 w-2' : size === 'md' ? 'h-3 w-3' : 'h-4 w-4'} text-[${variant === 'default' ? 'var(--h-iris-500)' : variant === 'success' ? 'var(--h-mint)' : variant === 'warning' ? 'var(--h-amber)' : 'var(--h-iris-500)'}]`} />
            </motion.div>
          )}
        </motion.div>
      </div>
      <div className="flex-1">
        <div className={`font-semibold transition-colors duration-200 ${checked
          ? 'text-[var(--h-iris-700)] '
          : 'text-[var(--h-ink-2)] '
          }`}>
          {label}
        </div>
        {description && (
          <div className={`text-sm mt-1 transition-colors duration-200 ${checked
            ? 'text-[var(--h-iris-600)] '
            : 'text-[var(--h-ink-3)] '
            }`}>
            {description}
          </div>
        )}
      </div>
      {checked && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="ml-3"
        >
          <Zap className="h-5 w-5 text-[var(--h-iris-500)]" />
        </motion.div>
      )}
    </motion.div>
  );
};

// Schema validation
const adSchema = z.object({
  slotId: z.union([z.string().min(1, 'Slot selection is required'), z.number().min(1, 'Slot selection is required')]),
  label: z.string().min(1, 'Ad label is required'),
  impressionTarget: z.number().min(1, 'Impression target is required'),
  clickTarget: z.number().min(1, 'Click target is required'),
  impressionPixel: z.string().url('Must be a valid URL'),
  clickPixel: z.string().url('Must be a valid URL'),
  // Required URL for every strategy except carousel, whose slides carry their own (superRefine below).
  targetUrl: z.string(),
  categories: z.union([
    z.record(z.union([z.string(), z.number()])),
    z.object({
      selections: z.array(z.object({
        path: z.array(z.object({ catId: z.number(), catName: z.string() })),
        selected: z.object({ catId: z.number(), catName: z.string() })
      }))
    })
  ]),
  sites: z.record(z.union([z.string(), z.number()])),
  location: z.record(z.union([z.string(), z.number()])),
  brandTargets: z.record(z.union([z.string(), z.number()])),
  priceRangeMin: z.number().min(0, 'Minimum price must be 0 or greater'),
  priceRangeMax: z.number().min(1, 'Maximum price must be greater than 0'),
  ageRangeMin: z.number().min(0, 'Minimum age must be at least 0'),
  ageRangeMax: z.number().min(0, 'Maximum age must be at least 0'),
  priority: z.number().min(0, 'Priority must be at least 0').max(1000, 'Priority cannot exceed 1000'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  creativeUrl: z.string().url('Creative URL must be valid'),
  logo: z.string().optional(),
  // Popup ads (serveStrategy 11, V2 only): the banner a tap on the ad opens
  popupCreativeUrl: z.string().optional(),
  couponCode: z.string().optional(),
  impressionCharge: z.number().min(0).optional(),
  clickCharge: z.number().min(0).optional(),
  minBid: z.number().min(0).optional(),
  maxBid: z.number().min(0).optional(),
  bidModel: z.number().min(0).optional(),
  otherDetails: z.record(z.any()).optional(),
  gender: z.string().optional(),
  noGenderSpecificity: z.boolean().optional(),
  noSpecificity: z.boolean().optional(),
  status: z.number().min(0).max(1).optional().default(1),
  isTestPhase: z.number().min(0).max(1).optional().default(0),
  serveStrategy: z.number().min(0).max(11).optional().default(0),
  isModelType: z.number().min(0).max(1).optional().default(0),
  keywords: z.array(z.string()).optional().default([]),
  isExtraDetails: z.number().min(0).max(1).optional().default(0),
  extraDetails: z.string().optional().default(''),
  // Prod-match rules (serveStrategy 9, V2 only) — edited by ProdRulesBuilder
  prodRules: z.object({
    op: z.enum(['and', 'or']),
    rules: z.array(z.object({ op: z.enum(['and', 'or']), words: z.array(z.string()) })),
    exclude: z.array(z.string()),
  }).optional()
}).refine((data) => {
  // Validate impression target >= click target
  if (data.impressionTarget && data.clickTarget) {
    return data.impressionTarget >= data.clickTarget;
  }
  return true;
}, {
  message: "Impression target must be greater than or equal to click target",
  path: ["impressionTarget"]
}).refine((data) => {
  if (!data.startDate || !data.endDate) return true; // Let required validation handle empty dates
  const startDate = new Date(data.startDate);
  const endDate = new Date(data.endDate);
  return endDate >= startDate;
}, {
  message: "End date must be equal to or later than start date",
  path: ["endDate"]
}).refine((data) => {
  // Validate that maximum price is greater than or equal to minimum price
  if (data.priceRangeMin && data.priceRangeMax) {
    return data.priceRangeMax >= data.priceRangeMin;
  }
  return true;
}, {
  message: "Maximum price must be equal to or greater than minimum price",
  path: ["priceRangeMax"]
}).refine((data) => {
  // Validate that maximum age is greater than or equal to minimum age
  if (data.ageRangeMin && data.ageRangeMax) {
    return data.ageRangeMax >= data.ageRangeMin;
  }
  return true;
}, {
  message: "Maximum age must be equal to or greater than minimum age",
  path: ["ageRangeMax"]
}).refine((data) => {
  // Coupon ads (serveStrategy=2) require a location match to ever serve (guide §5/§7).
  if (data.serveStrategy === 2) {
    return data.location && Object.keys(data.location).length > 0;
  }
  return true;
}, {
  message: "Coupon ads require at least one location, or they never serve.",
  path: ["location"]
}).refine((data) => {
  // Keyword-targeted ads (serveStrategy=6) require at least one keyword to ever serve.
  if (data.serveStrategy === 6) {
    return Array.isArray(data.keywords) && data.keywords.length > 0;
  }
  return true;
}, {
  message: "Keyword-targeted ads require at least one keyword, or they never serve.",
  path: ["keywords"]
}).superRefine((data, ctx) => {
  // Popup ads (serveStrategy=11) can't serve without their popup banner.
  if (data.serveStrategy === POPUP_SERVE_STRATEGY && !data.popupCreativeUrl) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Upload the popup banner.', path: ['popupCreativeUrl'] });
  }
}).superRefine((data, ctx) => {
  // Landing URL — a carousel (serveStrategy=10) takes one per slide instead, checked on submit.
  if (data.serveStrategy === CAROUSEL_SERVE_STRATEGY) return;
  if (!z.string().url().safeParse(data.targetUrl).success) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Must be a valid URL', path: ['targetUrl'] });
  }
}).superRefine((data, ctx) => {
  // Prod-match ads (serveStrategy=9) need at least one rule with a word to ever serve.
  if (data.serveStrategy !== PROD_MATCH_SERVE_STRATEGY) return;
  const err = prodRulesError(data.prodRules);
  if (err) ctx.addIssue({ code: z.ZodIssueCode.custom, message: err, path: ['prodRules'] });
}).refine((data) => {
  // isExtraDetails=1 requires valid JSON in extraDetails — a write failure fails the whole save (guide §2).
  if (data.isExtraDetails === 1) {
    if (!data.extraDetails || !data.extraDetails.trim()) return false;
    try {
      const parsed = JSON.parse(data.extraDetails);
      return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed);
    } catch {
      return false;
    }
  }
  return true;
}, {
  message: "Extra Details must be valid JSON when enabled.",
  path: ["extraDetails"]
});


// ── Gender (guide §4): API stores only u / m / f. Anything else is rejected on
// create, so the form must speak u/m/f — not the old Male/Female/Other/NA.
const GENDER_OPTIONS = [
  { value: 'u', label: 'All genders', hint: 'Served to everyone (no gender gate)' },
  { value: 'm', label: 'Male only', hint: 'Serves only to users resolved as male' },
  { value: 'f', label: 'Female only', hint: 'Serves only to users resolved as female' },
] as const;

// Map any legacy/stored gender value onto the canonical u/m/f the form understands.
const toFormGender = (raw: unknown): string => {
  const v = String(raw ?? '').trim().toLowerCase();
  if (v === 'm' || v === 'male') return 'm';
  if (v === 'f' || v === 'female') return 'f';
  return 'u'; // u, na, '', other, or anything unrecognized → unrestricted
};

// Convert the form's u/m/f to the shape each API version expects on write:
// V2 stores u/m/f; V1 uses the legacy Male / Female / NA (NA = all genders).
const toApiGender = (raw: unknown): string => {
  const g = toFormGender(raw);
  if (isV2Active()) return g;
  if (g === 'm') return 'Male';
  if (g === 'f') return 'Female';
  return 'NA';
};

// serveStrategy (guide §7 / V2_API_DOCS.md): the seven real ad types and what each does when served.
const SERVE_STRATEGIES = [
  { value: 0, label: 'Banner', icon: ImageIcon, tone: 'violet', desc: 'Creative + landing URL only. No product list.' },
  { value: 1, label: 'Product', icon: Package, tone: 'sky', desc: 'Serves with a product list matched to user interest.' },
  { value: 2, label: 'Coupon', icon: Ticket, tone: 'amber', desc: 'Coupon offer. Requires a location match to serve.' },
  { value: 3, label: 'Flight', icon: Plane, tone: 'teal', desc: 'Served via the separate flight path, not the normal query.' },
  { value: 4, label: 'Category-locked', icon: Lock, tone: 'plum', desc: "Banner that serves only when the request's category is in this ad's categories." },
  { value: 5, label: 'Deals', icon: Percent, tone: 'coral', desc: 'Deals-style ad — served as a special offer listing.' },
  { value: 6, label: 'Keyword-targeted', icon: Hash, tone: 'iris', desc: 'Matched against the serve request keywords. Requires at least one keyword.' },
  { value: 9, label: 'Prod-match', icon: ScanSearch, tone: 'iris', desc: 'Matched against the product name on the page by word rules. V2 only.', v2Only: true },
  { value: CAROUSEL_SERVE_STRATEGY, label: 'Carousel', icon: Images, tone: 'violet', desc: 'Banner with 2–5 image slides, each with its own landing URL. V2 only.', v2Only: true },
  { value: POPUP_SERVE_STRATEGY, label: 'Popup', icon: AppWindow, tone: 'sky', desc: 'Banner that opens a second popup banner on tap; the popup opens the landing URL. V2 only.', v2Only: true },
] as const;

// Strategies the active API version accepts — prod-match (9) exists only on V2.
const availableServeStrategies = () =>
  SERVE_STRATEGIES.filter((s) => !('v2Only' in s) || isV2Active());

// ── Date helpers: the form stores dates as local YYYY-MM-DD strings. Parse/format
// via local Y/M/D parts to avoid the UTC-midnight timezone shift.
const ymdToDate = (s?: string): Date | undefined => {
  if (!s) return undefined;
  const [y, m, d] = s.split('-').map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
};
const dateToYmd = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const formatDateDisplay = (s?: string): string => {
  const d = ymdToDate(s);
  if (!d) return '';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); // 20 Jul 2026
};
const startOfToday = (): Date => {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
};

// Velvet calendar popover — a toggle button that opens a styled month calendar,
// replacing the native browser date picker so dates match the rest of the form.
function VelvetDatePicker({
  value,
  onChange,
  min,
  disabled,
  placeholder = 'Select date',
}: {
  value?: string;
  onChange: (v: string) => void;
  min?: Date;
  disabled?: boolean;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = ymdToDate(value);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className="w-full h-10 rounded-[10px] border border-[var(--h-line-2)] bg-[var(--h-surface)] px-3 text-[13px] text-left flex items-center justify-between transition-[border-color,box-shadow] duration-200 hover:border-[var(--h-line-accent)] focus:outline-none focus:border-[var(--h-iris-500)] focus:ring-2 focus:ring-[var(--h-iris-500)]/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className={selected ? 'text-[var(--h-ink)]' : 'text-[var(--h-ink-3)]'}>
            {selected ? formatDateDisplay(value) : placeholder}
          </span>
          <CalendarIcon className="h-4 w-4 text-[var(--h-ink-3)]" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected ?? min}
          disabled={min ? { before: min } : undefined}
          onSelect={(d) => {
            if (d) {
              onChange(dateToYmd(d));
              setOpen(false);
            }
          }}
          classNames={{
            day_selected:
              'bg-[var(--h-iris-500)] text-[var(--h-ink-inv)] hover:bg-[var(--h-iris-500)] hover:text-[var(--h-ink-inv)] focus:bg-[var(--h-iris-500)] focus:text-[var(--h-ink-inv)]',
            day_today: 'bg-[var(--h-tint)] text-[var(--h-iris-500)] font-semibold',
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

type AdFormData = z.infer<typeof adSchema>;


export function AdForm() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { adId } = useParams<{ adId?: string }>();
  const isEditMode = !!adId;
  const navigate = useNavigate();
  const { canEdit } = usePermissions();

  // Redirect view-only users
  useEffect(() => {
    if (!canEdit) {
      toast.error('You do not have permission to create or edit ads.');
      navigate(`/campaigns/${campaignId}/ads`);
    }
  }, [canEdit, navigate, campaignId]);

  const [slots, setSlots] = useState<Slot[]>([]);
  const [filteredSlots, setFilteredSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [slotPickerOpen, setSlotPickerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [creativeUrls, setCreativeUrls] = useState<string[]>([]);
  // Carousel (serveStrategy 10): landing URL per slide, index-aligned with creativeUrls.
  const [carouselTargets, setCarouselTargets] = useState<string[]>([]);
  const [carouselSubmitted, setCarouselSubmitted] = useState(false);
  const v2Creatives = isV2Active();
  const canAddCreative = creativeUrls.length === 0 ||
    (v2Creatives && creativeUrls.length < MAX_CREATIVE_IMAGES && !isVideoCreative(creativeUrls[0]));
  const [logoPreviewUrl, setLogoPreviewUrl] = useState('');
  const [ageRange, setAgeRange] = useState<[number, number]>([0, 18]);
  const [priceRangeHighlighted, setPriceRangeHighlighted] = useState(false);
  const [existingAdLabels, setExistingAdLabels] = useState<string[]>([]);
  const [labelSuggestions, setLabelSuggestions] = useState<string[]>([]);
  const [openLabelSuggestions, setOpenLabelSuggestions] = useState(false);
  const [campaignName, setCampaignName] = useState('');
  const [otherDetailsFields, setOtherDetailsFields] = useState<Array<{ key: string; value: string }>>([{ key: '', value: '' }]);
  const [keywordInput, setKeywordInput] = useState('');

  // New states for slot filtering
  const [slotFilterPlatform, setSlotFilterPlatform] = useState<number | undefined>(undefined);

  // OC-newest tracking mode: locks slot=84, status=paused, isTestPhase=test so this
  // ad becomes pure tracking bookkeeping and never serves via /ads/serve. Safety
  // is enforced again at submit time (onSubmit force-overrides regardless of
  // whether the user toggled it back off after filling fields).
  const OC_TRACKING_SLOT_NAME = 'Pop up ads';
  const OC_TRACKING_END_DATE = '2099-12-31';
  const OC_TRACKING_PIXEL_PLACEHOLDER = 'https://buyhatke.com/_oc_tracking';
  const [isOCTracking, setIsOCTracking] = useState(false);

  const form = useForm<AdFormData>({
    resolver: zodResolver(adSchema),
    defaultValues: {
      slotId: undefined,
      label: '',
      impressionTarget: 1000,
      clickTarget: 100,
      impressionPixel: '',
      clickPixel: '',
      targetUrl: '',
      categories: { selections: [] },
      sites: {},
      location: {},
      brandTargets: {},
      priceRangeMin: 0,
      priceRangeMax: 1000,
      ageRangeMin: 0,
      ageRangeMax: 18,
      priority: 500,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      startTime: '', // Blank by default
      endTime: '', // Blank by default
      creativeUrl: '',
      logo: '',
      popupCreativeUrl: '',
      couponCode: '',
      impressionCharge: 0,
      clickCharge: 0,
      minBid: 0,
      maxBid: 0,
      bidModel: 0,
      otherDetails: {},
      gender: 'u',
      noGenderSpecificity: true,
      noSpecificity: false,
      status: 1,
      isTestPhase: 0,
      serveStrategy: 0,
      isModelType: 0,
      keywords: [],
      isExtraDetails: 0,
      extraDetails: '',
      prodRules: emptyProdRules()
    }
  });
  const isCarousel = form.watch('serveStrategy') === CAROUSEL_SERVE_STRATEGY;
  const isPopup = form.watch('serveStrategy') === POPUP_SERVE_STRATEGY;
  const popupCreativeUrl = form.watch('popupCreativeUrl') || '';

  // Creatives and their carousel targets always change together, so slide i keeps
  // its own landing URL through uploads, reorders and removals. Omitted targets
  // keep the current ones by index (new uploads get an empty input).
  const updateCreatives = (urls: string[], targets: string[] = getCarouselTargets({ targetUrls: carouselTargets }, urls.length)) => {
    setCreativeUrls(urls);
    setCarouselTargets(targets);
    form.setValue('creativeUrl', urls[0] || '', { shouldDirty: true, shouldValidate: true });
  };

  const setSlideTarget = (index: number, value: string) =>
    setCarouselTargets(prev => getCarouselTargets({ targetUrls: prev }, creativeUrls.length).map((t, i) => (i === index ? value : t)));

  const moveSlide = (index: number, delta: -1 | 1) => {
    const to = index + delta;
    if (to < 0 || to >= creativeUrls.length) return;
    const swap = <T,>(list: T[]) => {
      const next = [...list];
      [next[index], next[to]] = [next[to], next[index]];
      return next;
    };
    updateCreatives(swap(creativeUrls), swap(getCarouselTargets({ targetUrls: carouselTargets }, creativeUrls.length)));
  };

  const removeCreative = (index: number) =>
    updateCreatives(
      creativeUrls.filter((_, i) => i !== index),
      getCarouselTargets({ targetUrls: carouselTargets }, creativeUrls.length).filter((_, i) => i !== index)
    );

  // What is wrong with the carousel as it stands, or null when it can be saved.
  const carouselProblem = (): string | null => {
    if (creativeUrls.length < MIN_CAROUSEL_SLIDES) return `A carousel needs at least ${MIN_CAROUSEL_SLIDES} images.`;
    if (creativeUrls.some(isVideoCreative)) return 'Carousel slides must be images.';
    const bad = getCarouselTargets({ targetUrls: carouselTargets }, creativeUrls.length).findIndex(t => !isHttpUrl(t));
    return bad === -1 ? null : `Slide ${bad + 1} needs a valid landing URL.`;
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    if (!files.length || loading) return;

    const currentSlotId = form.getValues('slotId');
    const currentSlot = selectedSlot || slots.find(slot => slotMatches(slot, currentSlotId));
    if (!currentSlot) {
      toast.error('Please select an ad slot first to determine required dimensions');
      return;
    }

    const limit = v2Creatives ? MAX_CREATIVE_IMAGES : 1;
    if (files.length + creativeUrls.length > limit) {
      toast.error(`You can use up to ${limit} ${limit === 1 ? 'creative' : 'images'}.`);
      return;
    }

    if (isCarousel && files.some(file => !file.type.startsWith('image/'))) {
      toast.error('Carousel slides must be images.');
      return;
    }

    const addingGallery = files.length + creativeUrls.length > 1;
    if (files.some(file => !file.type.startsWith('image/') && (addingGallery || !file.type.startsWith('video/')))
      || (addingGallery && creativeUrls.some(isVideoCreative))) {
      toast.error(addingGallery ? 'Only images can be added to a gallery.' : 'Please select an image or video.');
      return;
    }

    const uploaded = [...creativeUrls];
    setLoading(true);
    try {
      for (const file of files) {
        try {
          const objectUrl = URL.createObjectURL(file);
          try {
            const [width, height] = await new Promise<[number, number]>((resolve, reject) => {
              if (file.type.startsWith('video/')) {
                const video = document.createElement('video');
                video.preload = 'metadata';
                video.onloadedmetadata = () => resolve([video.videoWidth, video.videoHeight]);
                video.onerror = reject;
                video.src = objectUrl;
              } else {
                const image = new Image();
                image.onload = () => resolve([image.naturalWidth, image.naturalHeight]);
                image.onerror = reject;
                image.src = objectUrl;
              }
            });
            if (width !== Number(currentSlot.width) || height !== Number(currentSlot.height)) {
              toast.error(`${file.name} is ${width}×${height} px. This slot requires ${currentSlot.width}×${currentSlot.height} px.`);
              continue;
            }
          } finally {
            URL.revokeObjectURL(objectUrl);
          }
          const result = await adService.uploadCreative(file, currentSlot.slotId);
          if (result.success && result.creativeUrl) {
            uploaded.push(result.creativeUrl);
          } else {
            toast.error(`${file.name}: ${result.message || 'Upload failed'}`);
          }
        } catch {
          toast.error(`Could not load or upload ${file.name}.`);
        }
      }
      if (uploaded.length > creativeUrls.length) {
        if (String(form.getValues('slotId')) !== String(currentSlotId)) {
          toast.error('The slot changed during upload. Upload the creatives again for the selected slot.');
          return;
        }
        updateCreatives(uploaded);
      }
    } finally {
      setLoading(false);
    }
  };

  const uploadLogoFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file for the logo.');
      return;
    }
    try {
      setLoading(true);
      const currentSlotId = form.getValues('slotId');
      const result = await adService.uploadLogo(file, currentSlotId || 0);
      if (result.success && result.creativeUrl) {
        setLogoPreviewUrl(result.creativeUrl);
        form.setValue('logo', result.creativeUrl);
        toast.success('Logo uploaded successfully!');
      } else {
        toast.error(result.message || 'Failed to upload logo');
      }
    } catch (error) {
      console.error('Logo upload error:', error);
      toast.error('Failed to upload logo. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Popup ads (serveStrategy 11): the second banner. Any size, image only.
  const uploadPopupFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('The popup banner must be an image.');
      return;
    }
    try {
      setLoading(true);
      const result = await adService.uploadPopup(file, form.getValues('slotId') || 0);
      if (result.success && result.creativeUrl) {
        form.setValue('popupCreativeUrl', result.creativeUrl, { shouldValidate: true });
        toast.success('Popup banner uploaded successfully!');
      } else {
        toast.error(result.message || 'Failed to upload popup banner');
      }
    } catch (error) {
      console.error('Popup upload error:', error);
      toast.error('Failed to upload popup banner. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      await uploadLogoFile(file);
      event.target.value = '';
    }
  };

  const fetchSlots = async () => {
    try {
      const response = await fetch(`${buildApiUrl('/slots')}?isActive=1`);
      if (!response.ok) throw new Error('Failed to fetch slots');

      const result = await response.json();
      if (result.status === 1 && result.data?.slotList) {
        setSlots(result.data.slotList);
        setFilteredSlots(result.data.slotList); // Initialize filtered slots

        // If editing and we have an adId, set the selected slot after form data is loaded
        if (isEditMode && adId) {
          // We'll set the selected slot after the ad data is loaded in the fetchAd function
        }
      }
    } catch (error) {
      console.error('Error fetching slots:', error);
      toast.error('Failed to load slot information');
    }
  };

  // Filter slots based on platform and name search
  useEffect(() => {
    let filtered = slots;

    // Filter by platform
    if (slotFilterPlatform !== undefined) {
      filtered = filtered.filter(slot => slot.platform === slotFilterPlatform);
    }

    // Dedupe by slotId (the unique per-slot identifier we bind the ad to). Every
    // distinct slot is a separately pickable target — we no longer collapse by
    // slotType, which was hiding slots that happen to share a size/type.
    const seen = new Set<string>();
    filtered = filtered.filter((slot) => {
      const key = String(slot.slotId);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    setFilteredSlots(filtered);
  }, [slots, slotFilterPlatform]);

  // Fetch slots and ad data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setFormLoading(true);

        // Fetch campaign name
        if (campaignId) {
          try {
            const response = await fetch(`${buildApiUrl('/campaigns')}?campaignId=${campaignId}`);
            if (response.ok) {
              const result = await response.json();
              if (result.status === 1 && result.data?.campaignList?.[0]) {
                setCampaignName(result.data.campaignList[0].brandName);
              }
            }
          } catch (error) {
            console.error('Error fetching campaign name:', error);
          }
        }

        await fetchSlots();

        // Fetch ad data
        const fetchAd = async () => {
          if (!adId) return;

          try {
            setFormLoading(true);

            const params = new URLSearchParams({
              campaignId: campaignId || '',
              slotId: '',
              adId: adId,
              status: ''
            });

            const response = await fetch(
              `${buildApiUrl('/ads')}?${params.toString()}`
            );

            if (!response.ok) {
              throw new Error('Failed to fetch ad');
            }

            const result = await response.json();

            if (result.status === 1 && result.data?.adsList?.[0]) {
              const adData = normalizeAd(result.data.adsList[0]);

              // Transform categories from API format to form format
              let categoriesForForm: { selections: Array<{ path: Array<{ catId: number; catName: string }>; selected: { catId: number; catName: string } }> } = { selections: [] };

              if (adData.categories && typeof adData.categories === 'object') {
                // Handle the API format: { l0: [], ln: [{ catId, catName }] }
                if ('ln' in adData.categories && Array.isArray(adData.categories.ln)) {
                  categoriesForForm.selections = adData.categories.ln.map((cat: { catId: number; catName: string }) => ({
                    path: [{ catId: cat.catId, catName: cat.catName }],
                    selected: { catId: cat.catId, catName: cat.catName }
                  }));
                } else if (!('ln' in adData.categories) && !('l0' in adData.categories)) {
                  let catNameMap: Record<string, string> = {};
                  if (isV2Active()) {
                    try {
                      catNameMap = await resolveCatIds(Object.keys(adData.categories));
                    } catch {}
                  }
                  categoriesForForm.selections = Object.entries(adData.categories).map(([catId, catName]) => ({
                    path: [{ catId: Number(catId), catName: catNameMap[catId] || String(catName) }],
                    selected: { catId: Number(catId), catName: catNameMap[catId] || String(catName) }
                  }));
                }
              }

              // Format the data for the form
              form.reset({
                ...adData,
                categories: categoriesForForm,
                gender: toFormGender(adData.gender), // stored may be legacy Male/NA/etc → u/m/f
                noGenderSpecificity: toFormGender(adData.gender) === 'u',
                startDate: adData.startDate ? toLocalDateInput(adData.startDate) : undefined,
                endDate: adData.endDate ? toLocalDateInput(adData.endDate) : undefined,
                startTime: '', // Blank by default on edit/update
                endTime: '', // Blank by default on edit/update,
                logo: adData.logo || '',
                popupCreativeUrl: adData.popupCreativeUrl || '',
                couponCode: adData.couponCode || '',
                impressionCharge: adData.impressionCharge ?? 0,
                clickCharge: adData.clickCharge ?? 0,
                minBid: adData.minBid ?? 0,
                maxBid: adData.maxBid ?? 0,
                bidModel: adData.bidModel ?? 0,
                otherDetails: adData.otherDetails || {},
                keywords: Array.isArray(adData.keywords) ? adData.keywords : [],
                isExtraDetails: adData.isExtraDetails ?? 0,
                extraDetails: adData.extraDetails ? JSON.stringify(adData.extraDetails, null, 2) : '',
                prodRules: toFormProdRules(adData.prodRules)
              });

              // Set the selected slot for editing mode
if (adData.slotId && slots.length > 0) {
            const slot = slots.find(s => slotMatches(s, adData.slotId));
                if (slot) setSelectedSlot(slot);
              }

              const loadedCreatives = getCreativeUrls(adData);
              setCreativeUrls(loadedCreatives);
              setCarouselTargets(getCarouselTargets(adData, loadedCreatives.length));

              // Set logo preview URL if logo exists
              if (adData.logo) {
                setLogoPreviewUrl(adData.logo);
              }

              // Set otherDetails fields
              if (adData.otherDetails && typeof adData.otherDetails === 'object') {
                const fields = Object.entries(adData.otherDetails).map(([key, value]) => ({
                  key,
                  value: typeof value === 'object' ? JSON.stringify(value) : String(value).replace(/\n/g, '\\n')
                }));
                setOtherDetailsFields(fields.length > 0 ? fields : [{ key: '', value: '' }]);
              }
            }
          } catch (error) {
            console.error('Error fetching ad:', error);
            toast.error('Failed to load ad data');
          } finally {
            setFormLoading(false);
          }
        };

        await fetchAd();
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to load required data');
      } finally {
        setFormLoading(false);
      }
    };

    fetchData();
  }, [adId, isEditMode, form]);

  // Sync age range state with form values
  useEffect(() => {
    const minAge = form.getValues('ageRangeMin') || 0;
    const maxAge = form.getValues('ageRangeMax') || 18;
    setAgeRange([minAge, maxAge]);
  }, [form.getValues('ageRangeMin'), form.getValues('ageRangeMax')]);

  // Watch for slot changes and update selectedSlot
  useEffect(() => {
    const currentSlotId = form.watch('slotId');
if (currentSlotId && slots.length > 0 && (!selectedSlot || !slotMatches(selectedSlot, currentSlotId))) {
          const slot = slots.find(s => slotMatches(s, currentSlotId));
      if (slot) setSelectedSlot(slot);
    }
  }, [form.watch('slotId'), slots, selectedSlot]);

  // Initialize labelInputValue from form value when it's loaded
  useEffect(() => {
    const currentLabel = form.getValues('label');
  }, [form]);

  // Fetch existing ad labels for the current campaign
  useEffect(() => {
    const fetchExistingAdLabels = async () => {
      try {
        if (!campaignId) return;

        const result = await adService.getAdLabels(normalizeRouteId(campaignId));
        if (result.success && result.data) {
          setExistingAdLabels(result.data.map(item => item.label));
        } else {
          console.error('Failed to fetch ad labels:', result.message);
        }
      } catch (error) {
        console.error('Error fetching existing ad labels:', error);
      }
    };

    fetchExistingAdLabels();
  }, [campaignId]);

  // Generate label suggestions based on input
  useEffect(() => {
    const labelInputValue = form.watch('label');
    if (!labelInputValue) {
      setLabelSuggestions([]);
      return;
    }

    const baseLabel = labelInputValue.trim();

    // Filter existing labels that include the input value
    const matchingLabels = existingAdLabels.filter(label =>
      label.toLowerCase().includes(baseLabel.toLowerCase())
    );

    // Use a Set to handle uniqueness. Add the user's typed label as a suggestion.
    const suggestions = new Set<string>();
    if (baseLabel) {
      suggestions.add(baseLabel);
    }
    matchingLabels.forEach(label => suggestions.add(label));

    setLabelSuggestions(Array.from(suggestions));
  }, [form.watch('label'), existingAdLabels]);

  const applyOCTrackingDefaults = () => {
    // Auto-pick Pop up ads slot so creative upload validates against its dims (300x173).
    setSlotFilterPlatform(undefined);
    const trackingSlot = slots.find((s) => s.name === OC_TRACKING_SLOT_NAME);
    if (trackingSlot) setSelectedSlot(trackingSlot);
    form.setValue('slotId', trackingSlot?.slotId as string | number);
    form.setValue('status', 0);          // paused → /ads/serve filters it out
    form.setValue('isTestPhase', 1);     // test phase → /ads/serve filters it out
    form.setValue('endDate', OC_TRACKING_END_DATE);
    // Required-by-schema fields the user shouldn't have to think about for a stub
    if (!form.getValues('impressionPixel')) form.setValue('impressionPixel', OC_TRACKING_PIXEL_PLACEHOLDER);
    if (!form.getValues('clickPixel')) form.setValue('clickPixel', OC_TRACKING_PIXEL_PLACEHOLDER);
    if (!form.getValues('targetUrl')) form.setValue('targetUrl', 'https://buyhatke.com/');
  };

  const onSubmit = async (data: AdFormData) => {
    console.log('🚀 onSubmit called with data:', data);
    try {
      setLoading(true);
      // Safety latch: if the OC-tracking toggle is on, re-apply the safety fields
      // server-side regardless of any post-toggle edits. This is the only thing
      // that keeps the stub ad from accidentally going live.
      if (isOCTracking) {
        const trackingSlot = slots.find((s) => s.name === OC_TRACKING_SLOT_NAME);
        data = {
          ...data,
          slotId: trackingSlot?.slotId || data.slotId,
          status: 0,
          isTestPhase: 1,
          endDate: OC_TRACKING_END_DATE,
        };
      }
      const url = isEditMode
? `${buildApiUrl('/ads/update')}?userId=1`
          : `${buildApiUrl('/ads')}?userId=1`;

      const method = 'POST';

      // Transform categories from selections format to {catId: catName}
      let transformedCategories: Record<number, string> = {};
      if (typeof data.categories === 'object' && 'selections' in data.categories) {
        const categoryPath = data.categories as CategoryPath;
        categoryPath.selections.forEach((selection) => {
          transformedCategories[selection.selected.catId] = selection.selected.catName;
        });
      } else if (typeof data.categories === 'object') {
        transformedCategories = data.categories as unknown as Record<number, string>;
      }

      // Build otherDetails object from key-value pairs
      const parsedOtherDetails: Record<string, any> = {};
      otherDetailsFields.forEach(field => {
        if (field.key.trim()) {
          // Try to parse value as JSON, if it fails use as string
          try {
            parsedOtherDetails[field.key] = JSON.parse(field.value);
          } catch {
            // Replace literal '\n' typed by user with actual newline character
            parsedOtherDetails[field.key] = field.value.replace(/\\n/g, '\n');
          }
        }
      });

      // Carousel: every slide needs an image and a landing URL, in order. The
      // ad's targetUrl is slide 0's, so clients that only know banners still work.
      const submitCarousel = isV2Active() && data.serveStrategy === CAROUSEL_SERVE_STRATEGY;
      let carouselBody: { targetUrls: string[]; targetUrl: string } | Record<string, never> = {};
      if (submitCarousel) {
        setCarouselSubmitted(true);
        const problem = carouselProblem();
        if (problem) {
          toast.error(problem);
          return;
        }
        const targets = getCarouselTargets({ targetUrls: carouselTargets }, creativeUrls.length).map(t => t.trim());
        carouselBody = { targetUrls: targets, targetUrl: targets[0] };
      }

      const { slotId: formSlotId, extraDetails: rawExtraDetails, prodRules: formProdRules, popupCreativeUrl: formPopupUrl, ...restData } = data;

      // popupCreativeUrl exists only on V2: the popup banner for a popup ad, '' for
      // any other strategy (the API clears it when an ad moves off strategy 11).
      const popupBody = isV2Active()
        ? { popupCreativeUrl: data.serveStrategy === POPUP_SERVE_STRATEGY ? (formPopupUrl || '') : '' }
        : {};

      // prodRules exists only on V2. Sent for a prod-match ad; on any other V2 ad
      // it is sent as null, so switching an ad away from strategy 9 clears its rules.
      const prodRulesBody = isV2Active()
        ? { prodRules: data.serveStrategy === PROD_MATCH_SERVE_STRATEGY ? toApiProdRules(formProdRules) : null }
        : {};

      // extraDetails is edited as raw JSON text in the form; parse it to an object
      // only when the flag is on (guide: isExtraDetails=1 requires extraDetails).
      let parsedExtraDetails: Record<string, any> | undefined;
      if (data.isExtraDetails === 1) {
        try {
          parsedExtraDetails = JSON.parse(rawExtraDetails || '{}');
        } catch {
          parsedExtraDetails = {};
        }
      }

      // Both V1 and V2 create/update expect `slotId`. In V2 the slot field actually
      // carries a `slotType` (multiple slots share a slotType, so the picker dedupes
      // by it) — but the API requires a concrete slot UUID, which it validates and
      // then derives `slotType` from. Resolve the selected value back to a real slot
      // UUID: match a slot by id first (OC-tracking path already sets a UUID), then
      // fall back to any slot with that slotType.
      let outgoingSlotId: string | number = formSlotId;
      if (isV2Active()) {
        const matched =
          slots.find(s => String(s.slotId) === String(formSlotId)) ||
          slots.find(s => String(s.slotType) === String(formSlotId));
        if (matched) outgoingSlotId = matched.slotId;
      }

      const body = {
        ...restData,
        slotId: outgoingSlotId,
        gender: toApiGender(data.gender), // V2 → u/m/f; V1 → Male/Female/NA
        categories: transformedCategories,
        campaignId: normalizeRouteId(campaignId),
        logo: data.logo || '',
        otherDetails: parsedOtherDetails,
        ...(parsedExtraDetails !== undefined && { extraDetails: parsedExtraDetails }),
        ...prodRulesBody,
        ...popupBody,
        ...(v2Creatives && { creativeUrls: creativeUrls.length > 1 ? creativeUrls : [] }),
        ...carouselBody,
        ...(isEditMode && { adId: isV2Active() ? adId : Number(adId) })
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!response.ok) throw new Error(`Failed to ${isEditMode ? 'update' : 'create'} ad`);

      const result = await response.json();
      if (result.status === 1) {
        toast.success(`Ad ${isEditMode ? 'updated' : 'created'} successfully`);
        navigate(`/campaigns/${campaignId}/ads`);
      } else {
        throw new Error(result.err || result.message || 'Operation failed');
      }
    } catch (error) {
      console.error(`Error ${isEditMode ? 'updating' : 'creating'} ad:`, error);
      toast.error(`Failed to ${isEditMode ? 'update' : 'create'} ad: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };



  // Date validation handler
  const handleDateChange = (field: 'startDate' | 'endDate', value: string) => {
    form.setValue(field, value);

    // Get both dates
    const startDate = field === 'startDate' ? value : form.getValues('startDate');
    const endDate = field === 'endDate' ? value : form.getValues('endDate');

    // Validate if both dates are present
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (end < start) {
        // This will trigger the form validation on the next render
        setTimeout(() => {
          form.trigger(['startDate', 'endDate']);
        }, 0);
      }
    }
  };

  // Number input validation handler
  const handleNumberInput = (e: React.ChangeEvent<HTMLInputElement>, onChange: (value: number) => void, min?: number, max?: number) => {
    const value = e.target.value;

    // Allow empty string for clearing
    if (value === '') {
      onChange(0);
      return;
    }

    // Only allow digits (and decimal point for decimal numbers)
    const numericValue = value.replace(/[^0-9.]/g, '');

    // Prevent multiple decimal points
    const decimalCount = (numericValue.match(/\./g) || []).length;
    if (decimalCount > 1) {
      return;
    }

    // Convert to number to check bounds
    const num = parseFloat(numericValue);

    // Check if the number is valid
    if (isNaN(num)) {
      return;
    }

    // Enforce minimum value
    if (min !== undefined && num < min) {
      e.target.value = min.toString();
      onChange(min);
      return;
    }

    // Enforce maximum value
    if (max !== undefined && num > max) {
      e.target.value = max.toString();
      onChange(max);
      return;
    }

    // Update the input value to only contain valid characters
    e.target.value = numericValue;

    // Update form state with the valid number
    onChange(num);
  };

  // Price range validation handler
  const handlePriceChange = (field: 'priceRangeMin' | 'priceRangeMax', value: number) => {
    // Get both price values
    const minPrice = field === 'priceRangeMin' ? value : form.getValues('priceRangeMin');
    const maxPrice = field === 'priceRangeMax' ? value : form.getValues('priceRangeMax');

    // Trigger validation if both prices are present (check for numeric values, not truthiness)
    if (minPrice !== undefined && maxPrice !== undefined && minPrice !== null && maxPrice !== null) {
      setTimeout(() => {
        form.trigger(['priceRangeMin', 'priceRangeMax']);
      }, 0);
    }
  };

  // Age range validation handler
  const handleAgeChange = (field: 'ageRangeMin' | 'ageRangeMax', value: number) => {
    // Get both age values
    const minAge = field === 'ageRangeMin' ? value : form.getValues('ageRangeMin');
    const maxAge = field === 'ageRangeMax' ? value : form.getValues('ageRangeMax');

    // Trigger validation if both ages are present (check for numeric values, not truthiness)
    if (minAge !== undefined && maxAge !== undefined && minAge !== null && maxAge !== null) {
      setTimeout(() => {
        form.trigger(['ageRangeMin', 'ageRangeMax']);
      }, 0);
    }
  };

  // Impression/Click target validation handler
  const handleTargetChange = (field: 'impressionTarget' | 'clickTarget', value: number) => {
    // Get both target values
    const impressionTarget = field === 'impressionTarget' ? value : form.getValues('impressionTarget');
    const clickTarget = field === 'clickTarget' ? value : form.getValues('clickTarget');

    // Trigger validation if both targets are present
    if (impressionTarget !== undefined && clickTarget !== undefined && impressionTarget !== null && clickTarget !== null) {
      setTimeout(() => {
        form.trigger(['impressionTarget', 'clickTarget']);
      }, 0);
    }
  };

  if (formLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <VelvetLoader label="Loading ad data" />
      </div>
    );
  }

  return (
    <div className="halo-page">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="halo-glass rounded-[var(--h-r-lg)] p-5"
        >
          <div className="flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 sm:gap-4">
              <VelvetBackButton
                label="Back"
                onClick={() => navigate(`/campaigns/${campaignId}/ads`)}
              />
              <div className="min-w-0">
                <h1 className="halo-title !text-lg sm:!text-xl">
                  {isEditMode ? 'Edit ad' : 'Create new ad'}
                </h1>
                <p className="halo-subtitle mt-0.5">
                  for campaign <span className="font-semibold text-[var(--h-iris-500)]">{campaignName}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center">
              <span className="halo-badge halo-badge-iris">
                {isEditMode ? 'Edit mode' : 'Create mode'}
              </span>
            </div>
          </div>
        </motion.div>

        {/* OC-newest tracking mode toggle */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <ElegantToggle
            checked={isOCTracking}
            onChange={(v) => {
              setIsOCTracking(v);
              if (v) applyOCTrackingDefaults();
            }}
            variant="primary"
            label="OC-newest Tracking Ad"
            description={
              isOCTracking
                ? `Locked: Pop up ads · paused · test phase · end ${OC_TRACKING_END_DATE}. This ad will NOT be served by /ads/serve — it exists only to receive impression/click tracking from the extension's floating banner.`
                : 'Turn this on if this ad is just a tracking row for an OC-newest floating banner offer. We will auto-pause it and put it in test phase so it never gets served as a real ad.'
            }
          />
        </motion.div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit, (errors) => {
            console.error('Form validation errors:', errors);
            const firstError = Object.values(errors)[0];
            if (firstError?.message) {
              toast.error(`Validation error: ${firstError.message}`);
            } else {
              toast.error('Please fill in all required fields correctly');
            }
          })} className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <Card className="halo-card overflow-hidden">
                <div className="halo-panel-head halo-rail-full">
                  <div className="halo-panel-head-title">
                    <span className="halo-chip"><FileText className="h-4 w-4" strokeWidth={1.75} /></span>
                    <h3 className="halo-heading">Ad Details</h3>
                  </div>
                </div>
                <div className="p-6 space-y-6">
                  <div className="space-y-6 sm:space-y-8">
                    <FormField
                      control={form.control}
                      name="label"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm flex items-center">
                            <div className="w-2 h-2 bg-[var(--h-iris-500)] rounded-full mr-2"></div>
                            Ad Name
                          </FormLabel>
                          <div className="relative">
                            <FormControl>
                              <Input
                                placeholder="e.g., Summer Sale Ad"
                                {...field}
                                onFocus={() => setOpenLabelSuggestions(true)}
                                onBlur={() => setTimeout(() => setOpenLabelSuggestions(false), 150)}
                                className="transition-shadow duration-200 focus:shadow-md"
                              />
                            </FormControl>
                            {openLabelSuggestions && labelSuggestions.length > 0 && (
                              <div className="absolute z-10 w-full mt-1 bg-[var(--h-surface)] border border-[var(--h-line-2)] rounded-md shadow-lg ">
                                <ul className="py-1">
                                  {labelSuggestions.map((suggestion, index) => (
                                    <li
                                      key={index}
                                      className="px-3 py-2 text-sm cursor-pointer hover:bg-[var(--h-surface-3)] "
                                      onMouseDown={() => {
                                        form.setValue('label', suggestion);
                                        setOpenLabelSuggestions(false);
                                      }}
                                    >
                                      {suggestion}
                                      {existingAdLabels.includes(suggestion) && (
                                        <span className="ml-2 text-xs text-[var(--h-amber)]">(Exists)</span>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                          <FormDescription className="text-[var(--h-ink-3)] ">
                            A unique name for your ad within this campaign.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="slotId"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm flex items-center">
                            <div className="w-2 h-2 bg-[var(--h-iris-500)] rounded-full mr-2"></div>
                            Ad Slot
                          </FormLabel>

                          {/* Platform Filter */}
                          <Select
                            value={slotFilterPlatform?.toString() || "all"}
                            onValueChange={(value) => {
                              setSlotFilterPlatform(value === "all" ? undefined : parseInt(value));
                            }}
                          >
                            <SelectTrigger className="bg-[var(--h-surface)] dark:bg-[var(--h-surface-2)] border-[var(--h-line-2)] dark:border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200">
                              <SelectValue placeholder="All Platforms" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Platforms</SelectItem>
                              {PLATFORM_OPTIONS.map((platform) => (
                                <SelectItem key={platform.value} value={platform.value.toString()}>
                                  {platform.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {/* Slot Selection — searchable by name AND dimension */}
                          <Popover open={slotPickerOpen} onOpenChange={setSlotPickerOpen}>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <button
                                  type="button"
                                  role="combobox"
                                  aria-expanded={slotPickerOpen}
                                  className="w-full h-10 rounded-[10px] border border-[var(--h-line-2)] dark:border-[var(--h-line)] bg-[var(--h-surface)] dark:bg-[var(--h-surface-2)] px-3 text-[13px] text-left flex items-center justify-between gap-2 transition-[border-color,box-shadow] duration-200 hover:border-[var(--h-line-accent)] focus:outline-none focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)]"
                                >
                                  {selectedSlot ? (
                                    <span className="flex items-center gap-2 min-w-0">
                                      <span className="font-medium text-[var(--h-ink)] whitespace-nowrap">{selectedSlot.name}</span>
                                      <span className="text-xs text-[var(--h-ink-3)] whitespace-nowrap">
                                        {getPlatformName(selectedSlot.platform)} · {parseFloat(selectedSlot.width.toString()).toFixed(0)}×{parseFloat(selectedSlot.height.toString()).toFixed(0)}
                                      </span>
                                    </span>
                                  ) : (
                                    <span className="text-[var(--h-ink-3)]">Select a slot</span>
                                  )}
                                  <ChevronsUpDown className="h-4 w-4 shrink-0 text-[var(--h-ink-3)]" />
                                </button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent
                              className="p-0 w-[var(--radix-popover-trigger-width)] max-w-[640px] min-w-[360px] rounded-[14px] border-[var(--h-line)] shadow-[0_20px_48px_-16px_rgba(79,61,212,0.24),0_2px_6px_rgba(15,12,40,0.06)] overflow-hidden"
                              align="start"
                            >
                              <Command
                                className="bg-transparent"
                                filter={(value, search, keywords) => {
                                  const haystack = `${value} ${(keywords ?? []).join(' ')}`.toLowerCase();
                                  // Normalise 300x173 / 300×173 / "300 173" so any separator matches
                                  const q = search.toLowerCase().replace(/[×x]/g, ' ').trim();
                                  const terms = q.split(/\s+/).filter(Boolean);
                                  return terms.every(t => haystack.replace(/[×x]/g, ' ').includes(t)) ? 1 : 0;
                                }}
                              >
                                <CommandInput
                                  placeholder="Search slots by name or size…"
                                  className="text-[13px] focus-visible:outline-none focus:outline-none"
                                />
                                <CommandList className="max-h-72">
                                  <CommandEmpty className="py-8 text-center text-[13px] text-[var(--h-ink-3)]">No slots match your search.</CommandEmpty>
                                  <CommandGroup className="p-1.5">
                                    {filteredSlots.map((slot) => {
                                      const w = parseFloat(slot.width.toString()).toFixed(0);
                                      const h = parseFloat(slot.height.toString()).toFixed(0);
                                      const optValue = String(slot.slotId);
                                      const isSelected = String(field.value) === optValue;
                                      return (
                                        <CommandItem
                                          key={slot.slotId}
                                          value={optValue}
                                          keywords={[slot.name, `${w}x${h}`, `${w}×${h}`, getPlatformName(slot.platform), String(slot.slotType ?? '')]}
                                          onSelect={() => {
                                            setSelectedSlot(slot);
                                            field.onChange(optValue);
                                            setSlotPickerOpen(false);
                                          }}
                                          className="rounded-[10px] px-2.5 py-2 gap-3 cursor-pointer aria-selected:bg-[var(--h-tint)] data-[selected=true]:bg-[var(--h-tint)]"
                                        >
                                          <Check className={`h-4 w-4 shrink-0 ${isSelected ? 'opacity-100 text-[var(--h-iris-500)]' : 'opacity-0'}`} />
                                          <div className="flex flex-col min-w-0 flex-1">
                                            <span className="font-semibold text-[13px] text-[var(--h-ink)] leading-tight truncate">{slot.name}</span>
                                            <span className="text-[11px] text-[var(--h-ink-3)] leading-tight mt-0.5 whitespace-nowrap">
                                              {getPlatformName(slot.platform)} · {w}×{h}
                                            </span>
                                          </div>
                                          <span
                                            title={optValue}
                                            className="shrink-0 font-mono text-[10.5px] tracking-tight text-[var(--h-ink-3)]"
                                          >
                                            {optValue}
                                          </span>
                                        </CommandItem>
                                      );
                                    })}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          <FormMessage className="text-[var(--h-coral)] font-medium" />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm flex items-center">
                        <div className="w-2 h-2 bg-[var(--h-iris-500)] rounded-full mr-2"></div>
                        Creative
                      </FormLabel>
                      {(() => {
                        const currentSlot = selectedSlot || filteredSlots.find(s => slotMatches(s, form.watch('slotId')));
                        return currentSlot ? (
                          <span className="text-sm text-[var(--h-ink-3)] ">
                            Required: {parseFloat(currentSlot.width.toString()).toFixed(0)} x {parseFloat(currentSlot.height.toString()).toFixed(0)} px
                          </span>
                        ) : null;
                      })()}
                    </div>

                    {isCarousel ? (
                      <div className="space-y-3">
                        <p className="text-xs leading-snug text-[var(--h-ink-3)]">
                          Slides show in this order, {MIN_CAROUSEL_SLIDES}–{MAX_CREATIVE_IMAGES} images, each opening its own landing URL.
                          Impressions and clicks are counted once per ad, not per slide.
                        </p>
                        {creativeUrls.map((url, index) => {
                          const target = carouselTargets[index] ?? '';
                          const targetInvalid = (carouselSubmitted || target.trim() !== '') && !isHttpUrl(target);
                          return (
                            <div key={url} className="flex items-start gap-3 rounded-xl border border-[var(--h-line)] bg-[var(--h-surface-2)] p-3">
                              <span className="mt-2 w-5 shrink-0 text-center text-xs font-semibold text-[var(--h-ink-3)]">{index + 1}</span>
                              {isVideoCreative(url) ? (
                                <video src={url} className="h-16 w-24 shrink-0 rounded-lg bg-[var(--h-surface-3)] object-contain" />
                              ) : (
                                <img src={url} alt={`Slide ${index + 1}`}
                                  className="h-16 w-24 shrink-0 rounded-lg bg-[var(--h-surface-3)] object-contain" />
                              )}
                              <div className="min-w-0 flex-1 space-y-1">
                                <Label htmlFor={`carousel-target-${index}`} className="text-xs text-[var(--h-ink-2)]">
                                  Landing URL for slide {index + 1}
                                </Label>
                                <Input
                                  id={`carousel-target-${index}`}
                                  value={target}
                                  placeholder="https://example.com/slide-landing-page"
                                  aria-invalid={targetInvalid}
                                  disabled={loading}
                                  onChange={(e) => setSlideTarget(index, e.target.value)}
                                />
                                {targetInvalid && (
                                  <p className="text-xs font-medium text-[var(--h-coral)]">Enter a valid http(s) URL.</p>
                                )}
                                {isVideoCreative(url) && (
                                  <p className="text-xs font-medium text-[var(--h-coral)]">Carousel slides must be images. Remove this video.</p>
                                )}
                              </div>
                              <div className="flex shrink-0 items-center gap-1">
                                {/* size="icon", not "sm": ember.css forces btn-halo-sm padding with !important, which squeezes the icon to nothing */}
                                <Button type="button" variant="ghost" size="icon" className="h-7 w-7 rounded-full"
                                  aria-label={`Move slide ${index + 1} up`} disabled={loading || index === 0}
                                  onClick={() => moveSlide(index, -1)}>
                                  <ChevronUp className="h-4 w-4 shrink-0" />
                                </Button>
                                <Button type="button" variant="ghost" size="icon" className="h-7 w-7 rounded-full"
                                  aria-label={`Move slide ${index + 1} down`} disabled={loading || index === creativeUrls.length - 1}
                                  onClick={() => moveSlide(index, 1)}>
                                  <ChevronDown className="h-4 w-4 shrink-0" />
                                </Button>
                                <Button type="button" variant="ghost" size="icon"
                                  className="h-7 w-7 rounded-full text-[var(--h-coral)]"
                                  aria-label={`Remove slide ${index + 1}`} disabled={loading}
                                  onClick={() => removeCreative(index)}>
                                  <X className="h-4 w-4 shrink-0" />
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                        {creativeUrls.length < MAX_CREATIVE_IMAGES && (
                          <label className="flex h-20 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--h-line-accent)] bg-[var(--h-surface-2)] p-4 hover:bg-[var(--h-tint-2)] focus-within:ring-2 focus-within:ring-[var(--h-line-accent)]">
                            <Upload className="h-5 w-5 text-[var(--h-iris-500)]" />
                            <span className="text-sm font-medium text-[var(--h-iris-600)]">
                              {creativeUrls.length ? 'Add slides' : 'Upload slide images'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              disabled={loading}
                              className="sr-only"
                              onChange={handleFileChange}
                            />
                          </label>
                        )}
                        {carouselSubmitted && creativeUrls.length < MIN_CAROUSEL_SLIDES && (
                          <p className="text-sm font-medium text-[var(--h-coral)]">A carousel needs at least {MIN_CAROUSEL_SLIDES} images.</p>
                        )}
                      </div>
                    ) : (
                    <div className="flex flex-wrap items-start gap-4">
                      {creativeUrls.map((url, index) => (
                        <div key={url} className="relative rounded-xl bg-[var(--h-surface-3)] p-3 shadow-lg">
                          {isVideoCreative(url) ? (
                            <video src={url} controls className="h-32 w-32 rounded-lg object-contain" />
                          ) : (
                            <img src={v2Creatives ? url : getCacheBustedUrl(url)} alt={`Creative ${index + 1}`}
                              className="h-32 w-32 rounded-lg object-contain" />
                          )}
                          {creativeUrls.length > 1 && (
                            <div className="mt-2 text-center text-xs">
                              {index === 0 ? (
                                <span className="font-semibold">Primary</span>
                              ) : (
                                <button
                                  type="button"
                                  className="text-[var(--h-iris-600)]"
                                  disabled={loading}
                                  onClick={() => {
                                    const targets = getCarouselTargets({ targetUrls: carouselTargets }, creativeUrls.length);
                                    updateCreatives(
                                      [url, ...creativeUrls.filter((_, i) => i !== index)],
                                      [targets[index], ...targets.filter((_, i) => i !== index)]
                                    );
                                  }}
                                >
                                  Make primary
                                </button>
                              )}
                            </div>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Remove creative ${index + 1}`}
                            disabled={loading}
                            className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-[var(--h-coral)] text-[var(--h-ink-inv)]"
                            onClick={() => removeCreative(index)}
                          >
                            <X className="h-3 w-3 shrink-0" />
                          </Button>
                        </div>
                      ))}
                      {canAddCreative && (
                        <label className="flex h-32 w-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--h-line-accent)] bg-[var(--h-surface-2)] p-4 hover:bg-[var(--h-tint-2)] focus-within:ring-2 focus-within:ring-[var(--h-line-accent)]">
                          <Upload className="h-6 w-6 text-[var(--h-iris-500)]" />
                          <span className="text-center text-sm font-medium text-[var(--h-iris-600)]">
                            {creativeUrls.length ? 'Add images' : 'Upload creative'}
                          </span>
                          <input
                            type="file"
                            accept={creativeUrls.length ? 'image/*' : 'image/*,video/*'}
                            multiple={v2Creatives}
                            disabled={loading}
                            className="sr-only"
                            onChange={handleFileChange}
                          />
                        </label>
                      )}
                    </div>
                    )}
                    {form.formState.errors.creativeUrl && (
                      <p className="text-sm text-[var(--h-coral)] font-medium">{form.formState.errors.creativeUrl.message}</p>
                    )}
                  </div>

                  {/* Logo Upload Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm flex items-center">
                        <div className="w-2 h-2 bg-[var(--h-mint)] rounded-full mr-2"></div>
                        Logo (Optional)
                      </FormLabel>
                    </div>

                    <div className="flex items-center space-x-4">
                      {getCacheBustedUrl(logoPreviewUrl) ? (
                        <div className="relative group bg-[var(--h-surface-3)] rounded-xl p-4 shadow-lg border-2 border-dashed border-[var(--h-line-2)] ">
                          <img
                            src={getCacheBustedUrl(logoPreviewUrl)}
                            alt="Logo preview"
                            className="h-24 w-24 object-contain rounded-lg"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              if (!target.dataset.fallback) {
                                target.dataset.fallback = 'true';
                                target.src = 'https://example.com/placeholder-logo.png';
                              }
                            }}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Remove logo"
                            className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-[var(--h-coral)] hover:bg-[var(--h-coral)] text-[var(--h-ink-inv)] rounded-full h-6 w-6"
                            onClick={() => {
                              setLogoPreviewUrl('');
                              form.setValue('logo', '');
                            }}
                          >
                            <X className="h-3 w-3 shrink-0" />
                          </Button>
                        </div>
                      ) : (
                        <div className="w-full max-w-md rounded-xl border border-dashed border-[var(--h-line-2)] ">
                          <FileUpload
                            maxFiles={1}
                            accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif'] }}
                            onChange={(files) => {
                              if (files[0]) void uploadLogoFile(files[0]);
                            }}
                            className="p-2"
                          />
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-[var(--h-ink-3)] ">
                      Upload a logo for this ad. No dimension requirements.
                    </p>
                  </div>

                  {/* Popup banner — popup ads (serveStrategy 11) only */}
                  {isPopup && (
                    <div className="space-y-4">
                      <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm flex items-center">
                        <div className="w-2 h-2 bg-[var(--h-iris-500)] rounded-full mr-2"></div>
                        Popup Banner *
                      </FormLabel>

                      <div className="flex items-center space-x-4">
                        {popupCreativeUrl ? (
                          <div className="relative group bg-[var(--h-surface-3)] rounded-xl p-4 shadow-lg border-2 border-dashed border-[var(--h-line-2)] ">
                            <img
                              src={getCacheBustedUrl(popupCreativeUrl)}
                              alt="Popup banner preview"
                              className="max-h-48 max-w-xs object-contain rounded-lg"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label="Remove popup banner"
                              className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-[var(--h-coral)] hover:bg-[var(--h-coral)] text-[var(--h-ink-inv)] rounded-full h-6 w-6"
                              onClick={() => form.setValue('popupCreativeUrl', '', { shouldValidate: true })}
                            >
                              <X className="h-3 w-3 shrink-0" />
                            </Button>
                          </div>
                        ) : (
                          <div className="w-full max-w-md rounded-xl border border-dashed border-[var(--h-line-2)] ">
                            <FileUpload
                              maxFiles={1}
                              accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif'] }}
                              onChange={(files) => {
                                if (files[0]) void uploadPopupFile(files[0]);
                              }}
                              className="p-2"
                            />
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-[var(--h-ink-3)] ">
                        Opens when the user taps the banner above. A tap on this popup opens the landing URL. No dimension requirements.
                      </p>
                      {form.formState.errors.popupCreativeUrl && (
                        <p className="text-sm font-medium text-[var(--h-coral)]">
                          {String(form.formState.errors.popupCreativeUrl.message)}
                        </p>
                      )}
                    </div>
                  )}


                  <FormField
                    control={form.control}
                    name="impressionTarget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm">Impression Target</FormLabel>
                        <FormControl>
                          <Input
                            type="text"
                            placeholder="Enter impression target"
                            value={field.value || ''}
                            onChange={(e) => handleNumberInput(e, (value) => {
                              field.onChange(value);
                              handleTargetChange('impressionTarget', value);
                            }, 1)}
                            onKeyPress={(e) => {
                              // Allow only numbers
                              if (!/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'Tab') {
                                e.preventDefault();
                              }
                            }}
                            className="bg-[var(--h-surface)] dark:bg-[var(--h-surface-2)] border-[var(--h-line-2)] dark:border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] focus-visible:ring-4 focus-visible:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                          />
                        </FormControl>
                        <FormDescription className="text-[var(--h-ink-3)] ">
                          Must be greater than or equal to click target
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="clickTarget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm">Click Target</FormLabel>
                        <FormControl>
                          <Input
                            type="text"
                            placeholder="Enter click target"
                            value={field.value || ''}
                            onChange={(e) => handleNumberInput(e, (value) => {
                              field.onChange(value);
                              handleTargetChange('clickTarget', value);
                            }, 1)}
                            onKeyPress={(e) => {
                              // Allow only numbers
                              if (!/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'Tab') {
                                e.preventDefault();
                              }
                            }}
                            className="bg-[var(--h-surface)] dark:bg-[var(--h-surface-2)] border-[var(--h-line-2)] dark:border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] focus-visible:ring-4 focus-visible:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                          />
                        </FormControl>
                        <FormDescription className="text-[var(--h-ink-3)] ">
                          Must be less than or equal to impression target
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm">Priority Score (0-1000)</FormLabel>
                        <FormControl>
                          <div className="space-y-3">
                            <Input
                              type="number"
                              min={0}
                              max={1000}
                              placeholder="Enter priority score (0-1000)"
                              value={field.value || ''}
                              onChange={(e) => handleNumberInput(e, field.onChange, 0, 1000)}
                              onKeyPress={(e) => {
                                // Allow only numbers
                                if (!/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'Tab') {
                                  e.preventDefault();
                                }
                              }}
                              className="bg-[var(--h-surface)] dark:bg-[var(--h-surface-2)] border-[var(--h-line-2)] dark:border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] focus-visible:ring-4 focus-visible:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                            />
                            <div className="w-full bg-[var(--h-surface-3)] rounded-full h-2">
                              <div
                                className="bg-[var(--h-iris-500)] h-2 rounded-full transition-all duration-300"
                                style={{ width: `${Math.min((field.value || 0) / 1000 * 100, 100)}%` }}
                              />
                            </div>
                          </div>
                        </FormControl>
                        <FormDescription className="text-[var(--h-ink-3)] ">
                          Higher priority ads are shown more frequently (0 = lowest, 1000 = highest)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm">Status</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(Number(value))}
                          value={field.value?.toString()}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-[var(--h-surface)] dark:bg-[var(--h-surface-2)] border-[var(--h-line-2)] dark:border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] focus-visible:ring-4 focus-visible:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-[var(--h-surface)] border border-[var(--h-line-2)] ">
                            <SelectItem value="1" className="text-[var(--h-ink)] hover:bg-[var(--h-surface-2)] ">Active</SelectItem>
                            <SelectItem value="0" className="text-[var(--h-ink)] hover:bg-[var(--h-surface-2)] ">Paused</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="isTestPhase"
                    render={({ field }) => {
                      const isTestMode = field.value === 1;
                      return (
                        <FormItem>
                          <div
                            onClick={() => field.onChange(isTestMode ? 0 : 1)}
                            className={`
                          flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-lg
                          ${isTestMode
                                ? 'bg-[var(--h-mint)] border-[color-mix(in srgb, var(--h-mint) 30%, transparent)] text-[var(--h-mint)] '
                                : 'bg-[var(--h-surface-2)] border-[var(--h-line-2)] text-[var(--h-ink-2)] hover:border-[var(--h-line-2)] hover:bg-[var(--h-surface-3)] '
                              }
                        `}
                          >
                            <div className={`
                          relative w-12 h-6 rounded-full transition-all duration-200 mr-4
                          ${isTestMode
                                ? 'bg-[var(--h-mint)]'
                                : 'bg-[var(--h-line-2)] '
                              }
                        `}>
                              <div className={`
                            absolute top-0.5 w-5 h-5 bg-[var(--h-surface)] rounded-full shadow-md transition-all duration-200 transform
                            ${isTestMode
                                  ? 'translate-x-6'
                                  : 'translate-x-0.5'
                                }
                          `}>
                                {isTestMode && (
                                  <div className="flex items-center justify-center h-full">
                                    <svg className="w-3 h-3 text-[var(--h-mint)]" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex-1">
                              <FormLabel className={`font-semibold text-base cursor-pointer ${isTestMode ? 'text-[var(--h-mint)] ' : 'text-[var(--h-ink-2)] '}`}>
                                Test Phase
                              </FormLabel>
                              <FormDescription className={`mt-1 ${isTestMode ? 'text-[var(--h-mint)] ' : 'text-[var(--h-ink-3)] '}`}>
                                Enable to test this ad without affecting live traffic
                              </FormDescription>
                            </div>
                            {isTestMode && (
                              <div className="ml-4">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--h-mint-soft)] text-[var(--h-mint)] ">
                                  Active
                                </span>
                              </div>
                            )}
                          </div>
                        </FormItem>
                      );
                    }}
                  />

                  <FormField
                    control={form.control}
                    name="serveStrategy"
                    render={({ field }) => {
                      const strategies = availableServeStrategies();
                      const selected = strategies.find((s) => s.value === field.value) ?? strategies[0];
                      return (
                        <FormItem>
                          <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm">Serve Strategy</FormLabel>
                          <FormDescription className="text-[var(--h-ink-3)]">
                            The ad type. Determines how it's selected and rendered when served.
                          </FormDescription>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                            {strategies.map((s) => {
                              const active = field.value === s.value;
                              const Icon = s.icon;
                              return (
                                <button
                                  key={s.value}
                                  type="button"
                                  onClick={() => field.onChange(s.value)}
                                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all duration-200 ${
                                    active
                                      ? 'border-[var(--h-line-accent)] bg-[var(--h-tint)] shadow-[var(--h-ring)]'
                                      : 'border-[var(--h-line)] bg-[var(--h-surface)] hover:border-[var(--h-line-accent)]'
                                  }`}
                                >
                                  <span className="halo-chip shrink-0">
                                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                                  </span>
                                  <span className="min-w-0">
                                    <span className={`block text-[13px] font-semibold ${active ? 'text-[var(--h-iris-500)]' : 'text-[var(--h-ink)]'}`}>
                                      {s.label}
                                    </span>
                                    <span className="block text-[10.5px] leading-tight text-[var(--h-ink-3)] mt-0.5">{s.desc}</span>
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Serve-behavior warnings (guide §5, §7) */}
                          {field.value === 2 && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[color-mix(in srgb, color-mix(in srgb, var(--h-amber) 35%, transparent) 60%, transparent)] bg-[var(--h-warn-soft)] p-3">
                              <AlertTriangle className="h-4 w-4 text-[var(--h-amber)] shrink-0 mt-0.5" />
                              <p className="text-[12px] leading-snug text-[var(--h-amber)] ">
                                <strong>Coupon ads require a location.</strong> With an empty Locations field a coupon ad never serves — set at least one location below.
                              </p>
                            </div>
                          )}
                          {field.value === 3 && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[color-mix(in srgb, color-mix(in srgb, var(--h-mint) 30%, transparent) 60%, transparent)] bg-[var(--h-mint-soft)] p-3">
                              <Plane className="h-4 w-4 text-[var(--h-mint)] shrink-0 mt-0.5" />
                              <p className="text-[12px] leading-snug text-[var(--h-mint)] ">
                                Flight ads serve through the separate flight path and are excluded from the normal product/banner query.
                              </p>
                            </div>
                          )}
                          {field.value === 4 && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[var(--h-line-accent)] bg-[var(--h-tint)] p-3">
                              <Lock className="h-4 w-4 text-[var(--h-iris-500)] shrink-0 mt-0.5" />
                              <p className="text-[12px] leading-snug text-[var(--h-ink-2)]">
                                Category-locked ads serve only when the request's category is in this ad's Categories. Make sure Categories below is set.
                              </p>
                            </div>
                          )}
                          {field.value === 5 && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[var(--h-line-accent)] bg-[var(--h-tint)] p-3">
                              <Percent className="h-4 w-4 text-[var(--h-iris-500)] shrink-0 mt-0.5" />
                              <p className="text-[12px] leading-snug text-[var(--h-ink-2)]">
                                Deals ads are served as a special offer listing.
                              </p>
                            </div>
                          )}
                          {field.value === 6 && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[color-mix(in srgb, color-mix(in srgb, var(--h-amber) 35%, transparent) 60%, transparent)] bg-[var(--h-warn-soft)] p-3">
                              <Hash className="h-4 w-4 text-[var(--h-amber)] shrink-0 mt-0.5" />
                              <p className="text-[12px] leading-snug text-[var(--h-amber)] ">
                                <strong>Keyword-targeted ads require at least one keyword.</strong> Add keywords in the field below, or this ad will never serve.
                              </p>
                            </div>
                          )}
                          {field.value === PROD_MATCH_SERVE_STRATEGY && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[var(--h-line-accent)] bg-[var(--h-tint)] p-3">
                              <ScanSearch className="h-4 w-4 text-[var(--h-iris-500)] shrink-0 mt-0.5" />
                              <p className="text-[12px] leading-snug text-[var(--h-ink-2)]">
                                <strong>Prod-match ads serve on product pages whose name matches the rules below.</strong> They compete with the product ad and score slightly above it, then rotate with it. The other targeting (slot, sites, price, location, categories) still applies.
                              </p>
                            </div>
                          )}
                          {field.value === CAROUSEL_SERVE_STRATEGY && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[var(--h-line-accent)] bg-[var(--h-tint)] p-3">
                              <Images className="h-4 w-4 text-[var(--h-iris-500)] shrink-0 mt-0.5" />
                              <p className="text-[12px] leading-snug text-[var(--h-ink-2)]">
                                <strong>Carousel ads show {MIN_CAROUSEL_SLIDES}–{MAX_CREATIVE_IMAGES} image slides, each with its own landing URL.</strong> Upload the slides and fill a landing URL for each in the Creative section, in order. They serve exactly like a banner, and count one impression and one click per ad, not per slide.
                              </p>
                            </div>
                          )}
                          {field.value === POPUP_SERVE_STRATEGY && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[var(--h-line-accent)] bg-[var(--h-tint)] p-3">
                              <AppWindow className="h-4 w-4 text-[var(--h-iris-500)] shrink-0 mt-0.5" />
                              <p className="text-[12px] leading-snug text-[var(--h-ink-2)]">
                                <strong>Popup ads show a banner; a tap on it opens a second, popup banner, and a tap on the popup opens the landing URL.</strong> Upload the popup banner in the Creative section. They serve exactly like a banner and count impressions and clicks the same way.
                              </p>
                            </div>
                          )}
                          <input type="hidden" value={selected.value} readOnly />
                          <FormMessage />
                        </FormItem>
                      );
                    }}
                  />

                  {/* Coupon code — fallback coupon for serveStrategy=2 (guide §3) */}
                  {form.watch('serveStrategy') === 2 && (
                    <FormField
                      control={form.control}
                      name="couponCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm">Coupon Code</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., SAVE20"
                              {...field}
                              className="bg-[var(--h-surface)] border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                            />
                          </FormControl>
                          <FormDescription className="text-[var(--h-ink-3)]">
                            Fallback coupon shown when a product has no per-product coupon.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {form.watch('serveStrategy') === 6 && (
                    <FormField
                      control={form.control}
                      name="keywords"
                      render={({ field }) => {
                        const kws: string[] = field.value || [];
                        const addKeyword = () => {
                          const raw = keywordInput.trim().toLowerCase();
                          if (!raw) return;
                          if (raw.length > 100) {
                            toast.error('Keyword must be 100 characters or fewer');
                            return;
                          }
                          if (kws.includes(raw)) {
                            setKeywordInput('');
                            return;
                          }
                          if (kws.length >= 100) {
                            toast.error('Maximum 100 keywords allowed');
                            return;
                          }
                          field.onChange([...kws, raw]);
                          setKeywordInput('');
                        };
                        return (
                          <FormItem>
                            <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm">
                              Keywords <span className="text-[var(--h-coral)]">*</span>
                            </FormLabel>
                            <FormDescription className="text-[var(--h-ink-3)]">
                              Required for keyword-targeted ads — matched against the serve request's keywords. Stored lowercased and deduped.
                            </FormDescription>
                            <div className="flex flex-wrap gap-2 pt-1">
                              {kws.map((kw) => (
                                <span
                                  key={kw}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--h-line-accent)] bg-[var(--h-tint)] px-3 py-1 text-[12px] font-medium text-[var(--h-iris-700)]"
                                >
                                  {kw}
                                  <button
                                    type="button"
                                    onClick={() => field.onChange(kws.filter((k) => k !== kw))}
                                    className="text-[var(--h-iris-500)] hover:text-[var(--h-coral)]"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                            <div className="flex gap-2 pt-2">
                              <Input
                                value={keywordInput}
                                onChange={(e) => setKeywordInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ',') {
                                    e.preventDefault();
                                    addKeyword();
                                  }
                                }}
                                placeholder="Type a keyword and press Enter"
                                className="bg-[var(--h-surface)] border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                              />
                              <Button type="button" variant="outline" onClick={addKeyword}>
                                Add
                              </Button>
                            </div>
                            {kws.length === 0 && (
                              <div className="mt-2 flex items-start gap-2 rounded-xl border border-[color-mix(in srgb, color-mix(in srgb, var(--h-amber) 35%, transparent) 60%, transparent)] bg-[var(--h-warn-soft)] p-3">
                                <AlertTriangle className="h-4 w-4 text-[var(--h-amber)] shrink-0 mt-0.5" />
                                <p className="text-[12px] leading-snug text-[var(--h-amber)]">
                                  Keyword-targeted ads with no keywords never serve.
                                </p>
                              </div>
                            )}
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />
                  )}

                  {isV2Active() && form.watch('serveStrategy') === PROD_MATCH_SERVE_STRATEGY && (
                    <FormField
                      control={form.control}
                      name="prodRules"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm">
                            Product Name Rules <span className="text-[var(--h-coral)]">*</span>
                          </FormLabel>
                          <FormDescription className="text-[var(--h-ink-3)]">
                            Which product names this ad serves on. Each rule is a set of words; combine words and rules with ALL / ANY.
                          </FormDescription>
                          <ProdRulesBuilder
                            value={field.value ?? emptyProdRules()}
                            onChange={field.onChange}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <FormField
                    control={form.control}
                    name="isModelType"
                    render={({ field }) => {
                      const isModel = field.value === 1;
                      return (
                        <FormItem>
                          <div
                            onClick={() => field.onChange(isModel ? 0 : 1)}
                            className={`
                              flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-lg
                              ${isModel
                                ? 'bg-[var(--h-tint)] border-[var(--h-line-accent)] text-[var(--h-iris-700)]  '
                                : 'bg-[var(--h-surface-2)] border-[var(--h-line-2)] text-[var(--h-ink-2)] hover:border-[var(--h-line-2)] hover:bg-[var(--h-surface-3)] '
                              }
                            `}
                          >
                            <div className={`
                              relative w-12 h-6 rounded-full transition-all duration-200 mr-4 shadow-md
                              ${isModel
                                ? 'bg-[var(--h-iris-500)]'
                                : 'bg-[var(--h-line-2)] '
                              }
                            `}>
                              <div className={`
                                absolute top-0.5 w-5 h-5 bg-[var(--h-surface)] rounded-full shadow-lg transition-all duration-200 transform
                                ${isModel
                                  ? 'translate-x-6'
                                  : 'translate-x-0.5'
                                }
                              `}>
                                {isModel && (
                                  <div className="flex items-center justify-center h-full">
                                    <svg className="w-3 h-3 text-[var(--h-iris-500)]" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex-1">
                              <FormLabel className={`font-semibold text-base cursor-pointer ${isModel ? 'text-[var(--h-iris-700)] ' : 'text-[var(--h-ink-2)] '}`}>
                                Is Model Type ad
                              </FormLabel>
                              <FormDescription className={`mt-1 ${isModel ? 'text-[var(--h-iris-600)] ' : 'text-[var(--h-ink-3)] '}`}>
                                Enable if this ad is a model type
                              </FormDescription>
                            </div>
                            {isModel && (
                              <div className="ml-4">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--h-tint-2)] text-[var(--h-iris-700)] border border-[var(--h-line-accent)] shadow-sm">
                                  Model Active
                                </span>
                              </div>
                            )}
                          </div>
                        </FormItem>
                      );
                    }}
                  />
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Card className="halo-card overflow-visible">
                <div className="halo-panel-head halo-rail-full">
                  <div className="halo-panel-head-title">
                    <span className="halo-chip"><Settings className="h-4 w-4" strokeWidth={1.75} /></span>
                    <h3 className="halo-heading">Targeting & Audience</h3>
                  </div>
                </div>
                <div className="p-6 space-y-6">

                  {/* Master No Specificity Toggle */}
                  <div className="bg-[var(--h-iris-500)] p-4 rounded-xl border-2 border-[var(--h-line-accent)] ">
                    <ElegantToggle
                      checked={form.watch('noSpecificity') || false}
                      onChange={(checked) => {
                        form.setValue('noSpecificity', checked, { shouldValidate: true });

                        // Toggle all specificity toggles
                        form.setValue('noGenderSpecificity', checked, { shouldValidate: true });

                        if (checked) {
                          // If enabling master toggle, set default values and highlight price range
                          form.setValue('gender', 'u', { shouldValidate: true });
                          form.setValue('ageRangeMin', 13, { shouldValidate: true });
                          form.setValue('ageRangeMax', 100, { shouldValidate: true });
                          setAgeRange([13, 100]);
                          setPriceRangeHighlighted(true);

                          // Set empty objects for all target sections (no specificity)
                          form.setValue('sites', {}, { shouldValidate: true });
                          form.setValue('brandTargets', {}, { shouldValidate: true });
                          form.setValue('location', {}, { shouldValidate: true });
                          form.setValue('categories', { selections: [] }, { shouldValidate: true });

                          // Show highlighting for 3 seconds
                          setTimeout(() => setPriceRangeHighlighted(false), 3000);
                        } else {
                          // If disabling master toggle, reset to defaults
                          form.setValue('gender', 'm', { shouldValidate: true });
                          form.setValue('ageRangeMin', 0, { shouldValidate: true });
                          form.setValue('ageRangeMax', 18, { shouldValidate: true });
                          setAgeRange([0, 18]);
                          setPriceRangeHighlighted(false);

                          // Reset no-specificity for all target sections
                          form.setValue('sites', {}, { shouldValidate: true });
                          form.setValue('brandTargets', {}, { shouldValidate: true });
                          form.setValue('location', {}, { shouldValidate: true });
                          form.setValue('categories', { selections: [] }, { shouldValidate: true });
                        }
                      }}
                      label="Master No Specificity"
                      description="Apply broad targeting to all categories. When enabled, focus on price range settings below."
                      size="lg"
                      variant="primary"
                    />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <FormField
                      control={form.control}
                      name="gender"
                      render={({ field }) => {
                        const current = toFormGender(field.value);
                        const disabled = form.watch('noSpecificity');
                        return (
                          <FormItem>
                            <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm">Gender Targeting</FormLabel>
                            <FormDescription className="text-[var(--h-ink-3)]">
                              Only a positive match serves — a Male/Female ad skips users whose gender is unknown. Use “All genders” to show it to everyone.
                            </FormDescription>
                            <div className="grid grid-cols-3 gap-2 pt-1">
                              {GENDER_OPTIONS.map((opt) => {
                                const active = current === opt.value;
                                return (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => {
                                      field.onChange(opt.value);
                                      form.setValue('noGenderSpecificity', opt.value === 'u', { shouldValidate: true });
                                    }}
                                    title={opt.hint}
                                    className={`flex flex-col items-start gap-0.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                                      active
                                        ? 'border-[var(--h-line-accent)] bg-[var(--h-tint)] shadow-[var(--h-ring)]'
                                        : 'border-[var(--h-line)] bg-[var(--h-surface)] hover:border-[var(--h-line-accent)]'
                                    }`}
                                  >
                                    <span className={`text-[13px] font-semibold ${active ? 'text-[var(--h-iris-500)]' : 'text-[var(--h-ink)]'}`}>
                                      {opt.label}
                                    </span>
                                    <span className="text-[10.5px] leading-tight text-[var(--h-ink-3)]">{opt.hint}</span>
                                  </button>
                                );
                              })}
                            </div>
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />

                    <div className="space-y-3">
                      <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm flex items-center">
                        <div className="w-2 h-2 bg-[var(--h-iris-500)] rounded-full mr-2"></div>
                        Age Range
                      </FormLabel>

                      <div className="space-y-3">
                        <div className="px-2 py-3">
                          <Slider
                            value={ageRange}
                            onValueChange={(value) => {
                              const [min, max] = value as [number, number];
                              setAgeRange([min, max]);
                              form.setValue('ageRangeMin', min);
                              form.setValue('ageRangeMax', max);
                              handleAgeChange('ageRangeMin', min);
                              handleAgeChange('ageRangeMax', max);
                            }}
                            min={0}
                            max={100}
                            step={1}
                            className="w-full"
                            disabled={form.watch('noSpecificity')}
                          />
                        </div>

                        <div className="flex justify-center">
                          <div className="flex items-center space-x-2">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[var(--h-iris-500)] text-[var(--h-ink-inv)] shadow-sm">
                              {ageRange[0]} years
                            </span>
                            <span className="text-[var(--h-ink-3)] text-xs">-</span>
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[var(--h-iris-500)] text-[var(--h-ink-inv)] shadow-sm">
                              {ageRange[1]} years
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Display age range validation error prominently */}
                      {(form.formState.errors.ageRangeMax || form.formState.errors.ageRangeMin) && (
                        <p className="text-sm text-[var(--h-coral)] font-medium mt-2">
                          {form.formState.errors.ageRangeMax?.message || form.formState.errors.ageRangeMin?.message}
                        </p>
                      )}
                    </div>

                    <motion.div
                      className={`space-y-4 p-4 rounded-xl border-2 transition-all duration-500 ${priceRangeHighlighted
                        ? 'border-[color-mix(in srgb, var(--h-amber) 35%, transparent)] bg-[var(--h-warn-soft)] shadow-lg'
                        : 'border-[var(--h-line-2)] bg-[var(--h-surface-2)] '
                        }`}
                      animate={priceRangeHighlighted ? {
                        scale: [1, 1.02, 1],
                        boxShadow: ['0 0 0 0 rgba(255, 193, 7, 0)', '0 0 0 10px rgba(255, 193, 7, 0.1)', '0 0 0 0 rgba(255, 193, 7, 0)']
                      } : {}}
                      transition={{ duration: 0.6, repeat: priceRangeHighlighted ? 2 : 0 }}
                    >
                      <div className="flex items-center space-x-2">
                        <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm flex items-center">
                          <div className="w-3 h-3 bg-[var(--h-amber)] rounded-full mr-2"></div>
                          Price Range
                        </FormLabel>
                        {priceRangeHighlighted && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="halo-badge halo-badge-warn"
                          >
                            <Star className="h-3 w-3" strokeWidth={1.75} />
                            Focus here
                          </motion.div>
                        )}
                      </div>

                      <div className="space-y-4">
                        <div className="px-2 py-3">
                          <Slider
                            value={[
                              Math.min(form.getValues('priceRangeMin'), 400000),
                              Math.min(form.getValues('priceRangeMax'), 400000),
                            ]}
                            onValueChange={(value) => {
                              const [min, max] = value as [number, number];
                              form.setValue('priceRangeMin', min);
                              form.setValue('priceRangeMax', max);
                              handlePriceChange('priceRangeMin', min);
                              handlePriceChange('priceRangeMax', max);
                            }}
                            min={1}
                            max={400000}
                            step={1}
                            className="w-full"
                            disabled={form.watch('noSpecificity')}
                          />
                        </div>

                        <div className="flex justify-center">
                          <div className="flex items-center space-x-4">
                            <FormField
                              control={form.control}
                              name="priceRangeMin"
                              render={({ field }) => (
                                <FormItem className="flex-1">
                                  <FormControl>
                                    <Input
                                      type="text"
                                      placeholder="Min price"
                                      value={field.value || ''}
                                      onChange={(e) => {
                                        handleNumberInput(e, (value) => {
                                          field.onChange(value);
                                          handlePriceChange('priceRangeMin', value);
                                        }, 0);
                                      }}
                                      onKeyPress={(e) => {
                                        if (!/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'Tab') {
                                          e.preventDefault();
                                        }
                                      }}
                                      disabled={form.watch('noSpecificity')}
                                      className="bg-[var(--h-surface)] dark:bg-[var(--h-surface-2)] border-[var(--h-line-2)] dark:border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] focus-visible:ring-4 focus-visible:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <span className="text-[var(--h-ink-3)] text-sm">to</span>
                            <FormField
                              control={form.control}
                              name="priceRangeMax"
                              render={({ field }) => (
                                <FormItem className="flex-1">
                                  <FormControl>
                                    <Input
                                      type="text"
                                      placeholder="Max price"
                                      value={field.value || ''}
                                      onChange={(e) => {
                                        handleNumberInput(e, (value) => {
                                          field.onChange(value);
                                          handlePriceChange('priceRangeMax', value);
                                        }, 1);
                                      }}
                                      onKeyPress={(e) => {
                                        if (!/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'Tab') {
                                          e.preventDefault();
                                        }
                                      }}
                                      disabled={form.watch('noSpecificity')}
                                      className="bg-[var(--h-surface)] dark:bg-[var(--h-surface-2)] border-[var(--h-line-2)] dark:border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] focus-visible:ring-4 focus-visible:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>

                        {(form.formState.errors.priceRangeMax || form.formState.errors.priceRangeMin) && (
                          <p className="text-sm text-[var(--h-coral)] font-medium mt-2">
                            {form.formState.errors.priceRangeMax?.message || form.formState.errors.priceRangeMin?.message}
                          </p>
                        )}
                      </div>
                    </motion.div>

                    <FormField
                      control={form.control}
                      name="sites"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sites</FormLabel>
                          <FormDescription>
                            Select the sites where you want your ads to appear.
                          </FormDescription>
                          <FormControl>
                            <SiteSelect
                              value={field.value as any}
                              onChange={field.onChange}
                              placeholder="Select sites..."
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="categories"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Categories</FormLabel>
                          <FormDescription>
                            Select multiple categories at any level. Navigate through the hierarchy and click "Select" to add each category you want to target.
                          </FormDescription>
                          <FormControl>
                            <MultiHierarchicalCategorySelector
                              value={typeof field.value === 'object' && 'selections' in field.value ? field.value as CategoryPath : { selections: [] }}
                              onChange={field.onChange}
                              placeholder="Select categories..."
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="brandTargets"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Brand Targets</FormLabel>
                          <FormDescription>
                            Type brand names like Apple, Samsung, etc...
                          </FormDescription>
                          <FormControl>
                            <BrandInput
                              value={field.value as any}
                              onChange={field.onChange}
                              placeholder="Type brand names..."
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Locations</FormLabel>
                          <FormDescription>
                            Search and select locations, or type any country, state, city, or pincode and press Enter.
                          </FormDescription>
                          <FormControl>
                            <LocationAutoSuggest
                              value={field.value as any}
                              onChange={field.onChange}
                              placeholder="Search locations..."
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </Card>
            </motion.div>

            <Card className="halo-card overflow-hidden">
              <div className="halo-panel-head halo-rail-full">
                  <div className="halo-panel-head-title">
                    <span className="halo-chip"><Radio className="h-4 w-4" strokeWidth={1.75} /></span>
                    <h3 className="halo-heading">Tracking & Pixels</h3>
                  </div>
                </div>
              <div className="p-8 space-y-8">

                <div className="grid grid-cols-1 gap-6">
                  <FormField
                    control={form.control}
                    name="impressionPixel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Impression Pixel URL</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="https://example.com/impression-pixel"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          URL to track ad impressions
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="clickPixel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Click Pixel URL</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="https://example.com/click-pixel"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          URL to track ad clicks
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {isCarousel ? (
                    <div className="space-y-1">
                      <Label>Landing URL</Label>
                      <p className="text-sm text-[var(--h-ink-3)]">
                        Set per slide in the Creative section. Slide 1's URL is also stored as the ad's landing URL.
                      </p>
                    </div>
                  ) : (
                  <FormField
                    control={form.control}
                    name="targetUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Landing URL</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="https://example.com/landing-page"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          {isPopup
                            ? 'URL opened when users tap the popup banner'
                            : 'URL where users will be redirected when they click the ad'}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  )}
                </div>
              </div>
            </Card>

            {/* Billing & Bidding — per-event charges + bidding bookkeeping (guide §3) */}
            <Card className="halo-card overflow-hidden">
              <div className="halo-panel-head halo-rail-full">
                <div className="halo-panel-head-title">
                  <span className="halo-chip"><IndianRupee className="h-4 w-4" strokeWidth={1.75} /></span>
                  <h3 className="halo-heading">
                    Billing &amp; Bidding <span className="text-[var(--h-ink-3)] font-normal">(Optional)</span>
                  </h3>
                </div>
              </div>
              <div className="p-8 space-y-8">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="halo-eyebrow">Billing</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="impressionCharge"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Impression Charge</FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              placeholder="0.00"
                              value={field.value ?? ''}
                              onChange={(e) => handleNumberInput(e, field.onChange, 0)}
                              className="bg-[var(--h-surface)] border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                            />
                          </FormControl>
                          <FormDescription>Deducted from balance per impression.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="clickCharge"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Click Charge</FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              placeholder="0.00"
                              value={field.value ?? ''}
                              onChange={(e) => handleNumberInput(e, field.onChange, 0)}
                              className="bg-[var(--h-surface)] border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                            />
                          </FormControl>
                          <FormDescription>Deducted from balance per click.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Gavel className="h-3.5 w-3.5 text-[var(--h-ink-3)]" strokeWidth={1.75} />
                    <span className="halo-eyebrow">Bidding</span>
                  </div>
                  <p className="text-[12px] text-[var(--h-ink-3)] mb-4">
                    Stored for bidding bookkeeping — not used by the current serve scoring.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <FormField
                      control={form.control}
                      name="minBid"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Min Bid</FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              placeholder="0.00"
                              value={field.value ?? ''}
                              onChange={(e) => handleNumberInput(e, field.onChange, 0)}
                              className="bg-[var(--h-surface)] border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="maxBid"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Max Bid</FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              placeholder="0.00"
                              value={field.value ?? ''}
                              onChange={(e) => handleNumberInput(e, field.onChange, 0)}
                              className="bg-[var(--h-surface)] border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="bidModel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bid Model</FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              placeholder="0"
                              value={field.value ?? ''}
                              onChange={(e) => handleNumberInput(e, field.onChange, 0)}
                              className="bg-[var(--h-surface)] border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>
            </Card>

            <Card className="halo-card overflow-hidden">
              <div className="halo-panel-head halo-rail-full">
                <div className="halo-panel-head-title">
                  <span className="halo-chip"><Settings className="h-4 w-4" strokeWidth={1.75} /></span>
                  <h3 className="halo-heading">
                    Other Details <span className="text-[var(--h-ink-3)] font-normal">(Optional)</span>
                  </h3>
                </div>
              </div>
              <div className="p-8 space-y-6">
                {otherDetailsFields.map((field, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start"
                  >
                    <div>
                      <Label className="text-[var(--h-ink-2)] ">Key</Label>
                      <Input
                        placeholder="e.g., dealType"
                        value={field.key}
                        onChange={(e) => {
                          const newFields = [...otherDetailsFields];
                          newFields[index].key = e.target.value;
                          setOtherDetailsFields(newFields);
                        }}
                        className="bg-[var(--h-surface)] dark:bg-[var(--h-surface-2)] border-[var(--h-line-2)] dark:border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] focus-visible:ring-4 focus-visible:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                      />
                    </div>
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <Label className="text-[var(--h-ink-2)] ">Value</Label>
                        <Input
                          placeholder="e.g., flash-sale"
                          value={field.value}
                          onChange={(e) => {
                            const newFields = [...otherDetailsFields];
                            newFields[index].value = e.target.value;
                            setOtherDetailsFields(newFields);
                          }}
                          className="bg-[var(--h-surface)] dark:bg-[var(--h-surface-2)] border-[var(--h-line-2)] dark:border-[var(--h-line)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] focus-visible:ring-4 focus-visible:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                        />
                      </div>
                      {otherDetailsFields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const newFields = otherDetailsFields.filter((_, i) => i !== index);
                            setOtherDetailsFields(newFields);
                          }}
                          className="h-10 px-3 text-[var(--h-coral)] hover:text-[var(--h-coral)] hover:bg-[var(--h-neg-soft)] "
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </motion.div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setOtherDetailsFields([...otherDetailsFields, { key: '', value: '' }]);
                  }}
                  className="w-full border-dashed border-2 border-[var(--h-line-accent)] text-[var(--h-iris-600)] hover:bg-[var(--h-tint-2)] "
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Another Field
                </Button>

                <p className="text-sm text-[var(--h-ink-3)] mt-4">
                  Add custom key-value pairs for any additional details you want to store with this ad.
                </p>
              </div>
            </Card>

            <Card className="halo-card overflow-hidden">
              <div className="halo-panel-head halo-rail-full">
                <div className="halo-panel-head-title">
                  <span className="halo-chip"><Braces className="h-4 w-4" strokeWidth={1.75} /></span>
                  <h3 className="halo-heading">
                    Extra Details <span className="text-[var(--h-ink-3)] font-normal">(Optional)</span>
                  </h3>
                </div>
              </div>
              <div className="p-8 space-y-6">
                <FormField
                  control={form.control}
                  name="isExtraDetails"
                  render={({ field }) => (
                    <FormItem>
                      <ElegantToggle
                        checked={field.value === 1}
                        onChange={(checked) => field.onChange(checked ? 1 : 0)}
                        label="Enable Extra Details"
                        description="Stores a JSON payload alongside this ad, read from adsExtraDetails/<adId>.json at serve time."
                        variant="primary"
                      />
                    </FormItem>
                  )}
                />

                {form.watch('isExtraDetails') === 1 && (
                  <FormField
                    control={form.control}
                    name="extraDetails"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[var(--h-ink-2)] font-semibold text-sm">Extra Details JSON</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            rows={8}
                            placeholder='{ "dealType": "flash-sale" }'
                            className="font-mono text-xs bg-[var(--h-surface)] border-[var(--h-line-2)] focus:border-[var(--h-line-accent)] focus:ring-4 focus:ring-[color-mix(in srgb, var(--h-iris-500) 10%, transparent)] transition-all duration-200"
                          />
                        </FormControl>
                        <FormDescription className="text-[var(--h-ink-3)]">
                          Must be valid JSON. Written verbatim to the ad's extra-details file; a write failure fails the whole save.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            </Card>

            <Card className="halo-card overflow-hidden">
              <div className="halo-panel-head halo-rail-full">
                  <div className="halo-panel-head-title">
                    <span className="halo-chip"><CalendarIcon className="h-4 w-4" strokeWidth={1.75} /></span>
                    <h3 className="halo-heading">Scheduling</h3>
                  </div>
                </div>
              <div className="p-8 space-y-8">

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Date</FormLabel>
                        <VelvetDatePicker
                          value={field.value}
                          min={startOfToday()}
                          onChange={(v) => {
                            field.onChange(v);
                            handleDateChange('startDate', v);
                          }}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Date</FormLabel>
                        <VelvetDatePicker
                          value={field.value}
                          min={ymdToDate(form.getValues('startDate')) ?? startOfToday()}
                          onChange={(v) => {
                            field.onChange(v);
                            handleDateChange('endDate', v);
                          }}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="startTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Time</FormLabel>
                        <div className="relative">
                          <Input
                            type="time"
                            step="60"
                            className="pr-10 [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden"
                            ref={field.ref}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            value={field.value}
                            id="start-time-input"
                            style={{
                              colorScheme: 'light',
                              direction: 'ltr'
                            }}
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const input = document.getElementById('start-time-input') as HTMLInputElement;
                              if (input) {
                                input.focus();
                                setTimeout(() => {
                                  input.showPicker?.();
                                }, 10);
                              }
                            }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--h-ink-3)] cursor-pointer hover:text-[var(--h-ink-2)] transition-colors bg-transparent border-none outline-none p-0 m-0 z-10"
                          >
                            <Clock className="h-4 w-4" />
                          </button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="endTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Time</FormLabel>
                        <div className="relative">
                          <Input
                            type="time"
                            step="60"
                            className="pr-10 [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden"
                            ref={field.ref}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            value={field.value}
                            id="end-time-input"
                            style={{
                              colorScheme: 'light',
                              direction: 'ltr'
                            }}
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const input = document.getElementById('end-time-input') as HTMLInputElement;
                              if (input) {
                                input.focus();
                                setTimeout(() => {
                                  input.showPicker?.();
                                }, 10);
                              }
                            }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--h-ink-3)] cursor-pointer hover:text-[var(--h-ink-2)] transition-colors bg-transparent border-none outline-none p-0 m-0 z-10"
                          >
                            <Clock className="h-4 w-4" />
                          </button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </Card>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="halo-glass sticky bottom-0 -mx-4 sm:-mx-6 px-4 sm:px-6 py-4 mt-2 flex flex-col sm:flex-row justify-end gap-3 rounded-t-[var(--h-r-lg)]"
            >
              <button
                type="button"
                onClick={() => navigate(`/campaigns/${campaignId}/ads`)}
                disabled={loading}
                className="btn-halo-ghost order-2 sm:order-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-halo order-1 sm:order-2"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="halo-spinner" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.35)' }} />
                    Saving…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    {isEditMode ? 'Update ad' : 'Create ad'}
                  </span>
                )}
              </button>
            </motion.div>
          </form>
        </Form>
      </div>
    </div>
  );
}