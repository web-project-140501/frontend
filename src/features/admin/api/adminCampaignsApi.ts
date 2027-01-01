import { mockCampaigns } from '@/shared/mock/orders'
import { mockCategories, mockProducts } from '@/shared/mock/products'
import { mockSellerApplications, mockUsers, type MockUser } from '@/shared/mock/users'
import type { Page } from '@/shared/types/api'
import type { Campaign, Category, Product, SellerApplication } from '@/shared/types/models'
import { ApiError } from '@/shared/utils/ApiError'
import { paginate } from '@/shared/utils/paginate'
import { getCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorageBatch } from '@/shared/utils/storage'
import { localDateInputToEndIso, localDateInputToStartIso } from '../utils/dates'
import { prepareAdminEvent, validateAdminReason } from './adminHistoryApi'

const storageKey = 'campaigns'

export type CampaignStatus = 'upcoming' | 'active' | 'ended'
export type CampaignTargetType = 'category' | 'seller'

export const campaignStatusLabels: Record<CampaignStatus, string> = {
  upcoming: 'در پیش',
  active: 'در حال اجرا',
  ended: 'پایان یافته',
}

export const campaignTargetTypeLabels: Record<CampaignTargetType, string> = {
  category: 'دسته‌بندی',
  seller: 'فروشنده',
}

export type CampaignOption = {
  id: string
  name: string
}

export type CampaignTargets = {
  categories: CampaignOption[]
  sellers: CampaignOption[]
}

export type CampaignItem = Campaign & {
  target_type: CampaignTargetType
  target_name: string
  status: CampaignStatus
}

export type CampaignFilters = {
  status?: CampaignStatus | 'all'
  page?: number
  page_size?: number
}

export type CampaignInput = {
  title: string
  percent: number
  target_type: CampaignTargetType
  target_id: string
  starts_date: string
  ends_date: string
  reason: string
}

function readCampaigns() {
  return readStorage<Campaign[]>(storageKey, mockCampaigns)
}

function readCategories() {
  return readStorage<Category[]>('categories', mockCategories)
}

function readUsers() {
  return readStorage<MockUser[]>('users', mockUsers)
}

function readProducts() {
  return readStorage<Product[]>('products', mockProducts)
}

function readApplications() {
  return readStorage<SellerApplication[]>('seller_applications', mockSellerApplications)
}

function requireCurrentAdmin(): MockUser {
  const userId = getCurrentUserId()
  const user = readUsers().find((item) => item.id === userId)
  if (!user || !user.is_active || user.role !== 'admin') {
    throw new ApiError('فقط مدیر سامانه می‌تواند کمپین‌ها را مدیریت کند.')
  }
  return user
}

// Same order as sellerProductsApi: product seller_name, approved application shop_name, then user.name.
function resolveSellerName(
  user: MockUser,
  products: Product[],
  applications: SellerApplication[],
): string {
  const existingProduct = products.find((product) => product.seller_id === user.id)
  if (existingProduct) return existingProduct.seller_name

  const approvedApplication = applications.find(
    (application) => application.user_id === user.id && application.status === 'approved',
  )
  if (approvedApplication) return approvedApplication.shop_name

  return user.name
}

function buildTargetLookups() {
  const categories = readCategories()
  const users = readUsers()
  const products = readProducts()
  const applications = readApplications()

  const sellers = users
    .filter((user) => user.role === 'seller')
    .map((user) => ({
      id: user.id,
      name: resolveSellerName(user, products, applications),
    }))

  const categoryNames = new Map(categories.map((category) => [category.id, category.name]))
  const sellerNames = new Map(sellers.map((seller) => [seller.id, seller.name]))
  // Keep product seller names resolvable even if a seller account is no longer listed.
  for (const product of products) {
    if (!sellerNames.has(product.seller_id)) {
      sellerNames.set(product.seller_id, product.seller_name)
    }
  }

  return { categories, sellers, categoryNames, sellerNames }
}

function getCampaignStatus(campaign: Campaign, now = new Date()): CampaignStatus {
  if (now < new Date(campaign.starts_at)) return 'upcoming'
  if (now > new Date(campaign.ends_at)) return 'ended'
  return 'active'
}

function toItem(
  campaign: Campaign,
  categoryNames: Map<string, string>,
  sellerNames: Map<string, string>,
  now = new Date(),
): CampaignItem {
  const target_type: CampaignTargetType = campaign.category_id !== null ? 'category' : 'seller'
  const target_name =
    campaign.category_id !== null
      ? (categoryNames.get(campaign.category_id) ?? 'دستهٔ نامشخص')
      : (sellerNames.get(campaign.seller_id ?? '') ?? 'فروشندهٔ نامشخص')

  return {
    ...campaign,
    target_type,
    target_name,
    status: getCampaignStatus(campaign, now),
  }
}

function validateCampaignInput(input: CampaignInput, targets: CampaignTargets, current?: Campaign) {
  const fieldErrors: Record<string, string> = {}
  const title = input.title.trim()

  if (!title) {
    fieldErrors.title = 'عنوان کمپین را وارد کنید.'
  }

  if (!Number.isSafeInteger(input.percent) || input.percent < 1 || input.percent > 99) {
    fieldErrors.percent = 'درصد تخفیف باید عدد صحیح بین ۱ تا ۹۹ باشد.'
  }

  const options = input.target_type === 'category' ? targets.categories : targets.sellers
  if (!input.target_id || !options.some((option) => option.id === input.target_id)) {
    fieldErrors.target_id =
      input.target_type === 'category'
        ? 'یک دسته‌بندی معتبر انتخاب کنید.'
        : 'یک فروشندهٔ معتبر انتخاب کنید.'
  }

  const startsAt = localDateInputToStartIso(input.starts_date, current?.starts_at)
  if (!startsAt) {
    fieldErrors.starts_date = 'تاریخ شروع معتبر انتخاب کنید.'
  }

  const endsAt = localDateInputToEndIso(input.ends_date, current?.ends_at)
  if (!endsAt) {
    fieldErrors.ends_date = 'تاریخ پایان معتبر انتخاب کنید.'
  } else if (startsAt && new Date(endsAt) <= new Date(startsAt)) {
    fieldErrors.ends_date = 'تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.'
  }

  let cleanReason = ''
  try {
    cleanReason = validateAdminReason(input.reason)
  } catch (error) {
    if (error instanceof ApiError && error.fieldErrors.reason) {
      fieldErrors.reason = error.fieldErrors.reason
    } else {
      throw error
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('لطفاً خطاهای فرم را برطرف کنید.', fieldErrors)
  }

  return {
    title,
    percent: input.percent,
    category_id: input.target_type === 'category' ? input.target_id : null,
    seller_id: input.target_type === 'seller' ? input.target_id : null,
    starts_at: startsAt!,
    ends_at: endsAt!,
    reason: cleanReason,
  }
}

// Phase 2: GET /api/admin/campaigns/targets/
export async function getCampaignTargets(): Promise<CampaignTargets> {
  requireCurrentAdmin()
  const { categories, sellers } = buildTargetLookups()
  return {
    categories: categories.map(({ id, name }) => ({ id, name })),
    sellers,
  }
}

// Phase 2: GET /api/admin/campaigns/
export async function getCampaigns(filters: CampaignFilters = {}): Promise<Page<CampaignItem>> {
  requireCurrentAdmin()
  const now = new Date()
  const { categoryNames, sellerNames } = buildTargetLookups()
  let items = readCampaigns().map((campaign) => toItem(campaign, categoryNames, sellerNames, now))

  if (filters.status && filters.status !== 'all') {
    items = items.filter((item) => item.status === filters.status)
  }

  return paginate(items, filters.page, filters.page_size)
}

// Phase 2: POST /api/admin/campaigns/
export async function createCampaign(input: CampaignInput): Promise<CampaignItem> {
  requireCurrentAdmin()
  const { categories, sellers, categoryNames, sellerNames } = buildTargetLookups()
  const validated = validateCampaignInput(input, { categories, sellers })
  const campaigns = readCampaigns()

  const newCampaign: Campaign = {
    id: `campaign-${crypto.randomUUID()}`,
    title: validated.title,
    percent: validated.percent,
    category_id: validated.category_id,
    seller_id: validated.seller_id,
    starts_at: validated.starts_at,
    ends_at: validated.ends_at,
  }

  const { history } = prepareAdminEvent({
    action: `ساخت کمپین «${newCampaign.title}»`,
    reason: validated.reason,
  })
  writeStorageBatch({
    [storageKey]: [newCampaign, ...campaigns],
    ...history,
  })

  return toItem(newCampaign, categoryNames, sellerNames)
}

// Phase 2: PATCH /api/admin/campaigns/:id/
export async function updateCampaign(id: string, input: CampaignInput): Promise<CampaignItem> {
  requireCurrentAdmin()
  const campaigns = readCampaigns()
  const index = campaigns.findIndex((item) => item.id === id)
  if (index === -1) {
    throw new ApiError('این کمپین پیدا نشد.')
  }

  const { categories, sellers, categoryNames, sellerNames } = buildTargetLookups()
  const validated = validateCampaignInput(input, { categories, sellers }, campaigns[index])

  const updated: Campaign = {
    ...campaigns[index],
    title: validated.title,
    percent: validated.percent,
    category_id: validated.category_id,
    seller_id: validated.seller_id,
    starts_at: validated.starts_at,
    ends_at: validated.ends_at,
  }

  const nextCampaigns = [...campaigns]
  nextCampaigns[index] = updated
  const { history } = prepareAdminEvent({
    action: `ویرایش کمپین «${updated.title}»`,
    reason: validated.reason,
  })
  writeStorageBatch({
    [storageKey]: nextCampaigns,
    ...history,
  })

  return toItem(updated, categoryNames, sellerNames)
}
