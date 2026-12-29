import {
  ArrowLeft,
  Copy,
  CreditCard,
  House,
  LayoutDashboard,
  Menu,
  Package,
  Pencil,
  Settings,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  Zap,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Alert } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { ButtonGroup } from '@/shared/ui/ButtonGroup'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import { Carousel } from '@/shared/ui/Carousel'
import { Chart } from '@/shared/ui/Chart'
import { Checkbox } from '@/shared/ui/Checkbox'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { DatePicker } from '@/shared/ui/DatePicker'
import { Dialog } from '@/shared/ui/Dialog'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { FileInput } from '@/shared/ui/FileInput'
import { Input } from '@/shared/ui/Input'
import { Pagination } from '@/shared/ui/Pagination'
import { Progress } from '@/shared/ui/Progress'
import { QuantityInput } from '@/shared/ui/QuantityInput'
import { RadioGroup } from '@/shared/ui/RadioGroup'
import { RangeSlider } from '@/shared/ui/RangeSlider'
import { Rating } from '@/shared/ui/Rating'
import { Select } from '@/shared/ui/Select'
import { Sidebar } from '@/shared/ui/Sidebar'
import { Skeleton } from '@/shared/ui/Skeleton'
import { Slider } from '@/shared/ui/Slider'
import { Spinner } from '@/shared/ui/Spinner'
import { Switch } from '@/shared/ui/Switch'
import { Table } from '@/shared/ui/Table'
import { Textarea } from '@/shared/ui/Textarea'
import { Timeline, type TimelineItem } from '@/shared/ui/Timeline'
import { Toman } from '@/shared/ui/Toman'
import { Tooltip } from '@/shared/ui/Tooltip'
import { useToast } from '@/shared/ui/useToast'
import styles from './ComponentShowcase.module.css'
import { Price } from './Price'
import { ProductCard } from './ProductCard'
import { useProducts } from '@/features/products/api/useProducts'

function Sample({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section aria-label={name} className={styles.sample}>
      <h2 className={styles.name}>{name}</h2>
      {children}
    </section>
  )
}

function ToastDemoButtons() {
  const { toast } = useToast()

  return (
    <div className={styles.row}>
      <Button
        onClick={() => toast({ description: 'به علاقه‌مندی‌ها اضافه شد.', variant: 'success' })}
      >
        اعلان موفق
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast({ description: 'کد تخفیف تا پایان هفته معتبر است.' })}
      >
        اعلان اطلاعاتی
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast({ description: 'تنها ۲ عدد باقی مانده است.', variant: 'warning' })}
      >
        اعلان هشدار
      </Button>
      <Button
        variant="danger"
        onClick={() => toast({ description: 'ذخیره نشد. دوباره تلاش کنید.', variant: 'danger' })}
      >
        اعلان خطا
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast({ description: 'تا وقتی آن را نبندید می‌ماند.', durationMs: 0 })}
      >
        اعلان ماندگار
      </Button>
    </div>
  )
}

// Temporary: shows every shared component with sample content, to design them together.
const orderSteps: TimelineItem[] = [
  {
    id: 'placed',
    icon: ShoppingBag,
    title: 'ثبت سفارش',
    date: '۵ دی ۱۴۰۵',
    description: 'سفارش شما با کد ۱۰۰۴۲ ثبت شد.',
    status: 'done',
  },
  {
    id: 'paid',
    icon: CreditCard,
    title: 'پرداخت موفق',
    date: '۵ دی ۱۴۰۵',
    status: 'done',
  },
  {
    id: 'preparing',
    icon: Package,
    title: 'در حال آماده‌سازی',
    date: '۶ دی ۱۴۰۵',
    description: 'فروشنده در حال بسته‌بندی کالا است.',
    status: 'current',
  },
  {
    id: 'shipped',
    icon: Truck,
    title: 'تحویل به پست',
    status: 'upcoming',
  },
  {
    id: 'delivered',
    icon: House,
    title: 'تحویل به مشتری',
    status: 'upcoming',
  },
]

export function ComponentShowcase() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false)
  const [showAlert, setShowAlert] = useState(true)
  const [shippingMethod, setShippingMethod] = useState('standard')
  const [deliveryTime, setDeliveryTime] = useState('')
  const [quantity, setQuantity] = useState(2)
  const [page, setPage] = useState(4)
  const [smallPage, setSmallPage] = useState(1)
  const [rating, setRating] = useState(3)
  const [inStockOnly, setInStockOnly] = useState(true)
  const [isTimelineNumbered, setIsTimelineNumbered] = useState(true)
  const [wantsNews, setWantsNews] = useState(true)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['mobile'])
  const [priceRange, setPriceRange] = useState<[number, number]>([500000, 3000000])
  const [maxPrice, setMaxPrice] = useState(2500000)
  const [discountPercent, setDiscountPercent] = useState(20)
  const [activeSidebarItem, setActiveSidebarItem] = useState('orders')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [deliveryDate, setDeliveryDate] = useState('2026-12-27')
  const [shipDate, setShipDate] = useState('')
  const products = useProducts({ page_size: 4 })

  return (
    <div className={styles.showcase}>
      <Sample name="Button">
        <div className={styles.row}>
          <Button>ذخیره</Button>
          <Button variant="secondary">انصراف</Button>
          <Button variant="danger">حذف</Button>
          <Button disabled>غیرفعال</Button>
        </div>
        {/* The arrow says that the button goes to another step or page. */}
        <div className={styles.row}>
          <Button>
            <ArrowLeft size={16} aria-hidden="true" />
            ورود
          </Button>
          <Button variant="secondary">
            <ArrowLeft size={16} aria-hidden="true" />
            ادامهٔ خرید
          </Button>
        </div>
      </Sample>

      <Sample name="ButtonGroup">
        <div className={styles.row}>
          <ButtonGroup label="کارهای کالا">
            <Button>
              <Pencil size={16} aria-hidden="true" />
              ویرایش
            </Button>
            <Button>
              <Copy size={16} aria-hidden="true" />
              کپی
            </Button>
            <Button variant="danger">
              <Trash2 size={16} aria-hidden="true" />
              حذف
            </Button>
          </ButtonGroup>
          <ButtonGroup label="کارهای کالا، فقط آیکون">
            <Tooltip text="ویرایش">
              <Button aria-label="ویرایش">
                <Pencil size={16} aria-hidden="true" />
              </Button>
            </Tooltip>
            <Tooltip text="کپی">
              <Button aria-label="کپی">
                <Copy size={16} aria-hidden="true" />
              </Button>
            </Tooltip>
            <Tooltip text="حذف">
              <Button aria-label="حذف" variant="danger">
                <Trash2 size={16} aria-hidden="true" />
              </Button>
            </Tooltip>
          </ButtonGroup>
          <ButtonGroup label="خروجی گزارش">
            <Button>اکسل</Button>
            <Button>چاپ</Button>
            <Button disabled>ارسال</Button>
          </ButtonGroup>
        </div>
      </Sample>

      <Sample name="Tooltip">
        <div className={styles.row}>
          <Tooltip text="ویرایش کالا">
            <Button variant="secondary" aria-label="ویرایش کالا">
              <Pencil size={16} aria-hidden="true" />
            </Button>
          </Tooltip>
          <Tooltip text="کالا از فروشگاه برداشته می‌شود، ولی سفارش‌های قبلی آن می‌مانند.">
            <Button variant="danger">حذف کالا</Button>
          </Tooltip>
        </div>
      </Sample>

      <Sample name="ButtonLink">
        <div className={styles.row}>
          <ButtonLink to="/cart">رفتن به سبد خرید</ButtonLink>
          <ButtonLink to="/" variant="secondary">
            بازگشت به خانه
          </ButtonLink>
        </div>
      </Sample>

      <Sample name="Badge">
        <div className={styles.row}>
          <Badge>ناموجود</Badge>
          <Badge variant="accent">۲۰٪ تخفیف</Badge>
          <Badge variant="success">تحویل شد</Badge>
          <Badge variant="warning">در انتظار</Badge>
          <Badge variant="danger">رد شد</Badge>
        </div>
      </Sample>

      <Sample name="Rating">
        <div className={styles.fields}>
          <Card>
            <div className={styles.row}>
              <Rating value={4.5} count={24} />
              <Rating value={0} label="امتیاز بدون نظر" />
            </div>
          </Card>
          <Card>
            <div className={styles.fields}>
              <Rating
                label={`امتیاز شما (${rating.toLocaleString('fa-IR')} از ۵)`}
                value={rating}
                onChange={setRating}
              />
              <Rating label="امتیاز (غیرفعال)" value={4} onChange={() => {}} disabled />
            </div>
          </Card>
        </div>
      </Sample>

      <Sample name="Alert">
        <Alert title="ارسال رایگان">
          برای سفارش‌های بالای <Toman amount={1000000} />، ارسال عادی رایگان است.
        </Alert>
        <Alert variant="success" title="سفارش ثبت شد">
          کد پیگیری شما ۱۰۰۴۲ است و از بخش سفارش‌ها قابل مشاهده خواهد بود.
        </Alert>
        <Alert variant="warning" title="موجودی محدود">
          تنها ۲ عدد از این کالا در انبار باقی مانده است.
        </Alert>
        {showAlert ? (
          <Alert variant="danger" title="پرداخت ناموفق" onDismiss={() => setShowAlert(false)}>
            تراکنش انجام نشد. اگر مبلغی کسر شده، تا ۷۲ ساعت آینده برگردانده می‌شود.
          </Alert>
        ) : (
          <div className={styles.row}>
            <Button variant="secondary" onClick={() => setShowAlert(true)}>
              نمایش دوبارهٔ پیام خطا
            </Button>
          </div>
        )}
      </Sample>

      <Sample name="Price">
        <div className={styles.row}>
          <Price amount={390000} originalAmount={null} />
          <Price amount={390000} originalAmount={490000} />
        </div>
      </Sample>

      <Sample name="Input">
        <div className={styles.fields}>
          <Input label="نام" placeholder="نام خود را بنویسید" />
          <Input label="ایمیل" defaultValue="ali@" error="ایمیل را کامل بنویسید." />
        </div>
      </Sample>

      <Sample name="Select">
        <div className={styles.fields}>
          <Select label="مرتب‌سازی">
            <option>تازه‌ترین</option>
            <option>ارزان‌ترین</option>
            <option>گران‌ترین</option>
          </Select>
          <Select label="دسته‌بندی" error="یک دسته را انتخاب کنید.">
            <option>انتخاب کنید</option>
            <option>موبایل</option>
            <option>پوشاک</option>
          </Select>
        </div>
      </Sample>

      <Sample name="Textarea">
        <div className={styles.fields}>
          <Textarea label="توضیحات" placeholder="توضیح کوتاهی بنویسید" />
          <Textarea label="دلیل" error="دلیل را بنویسید." />
        </div>
      </Sample>

      <Sample name="DatePicker">
        <div className={styles.fields}>
          <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <DatePicker
              label="تاریخ تحویل"
              value={deliveryDate}
              min="2026-12-20"
              max="2027-01-20"
              onChange={setDeliveryDate}
            />
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
              مقدار ISO:{' '}
              <span dir="ltr" style={{ display: 'inline-block' }}>
                {deliveryDate || '—'}
              </span>
            </p>
          </div>
          <DatePicker label="تاریخ (غیرفعال)" value="2026-12-27" disabled onChange={() => {}} />
          <DatePicker
            label="تاریخ ارسال"
            value={shipDate}
            onChange={setShipDate}
            error={shipDate ? undefined : 'انتخاب تاریخ ارسال الزامی است.'}
          />
        </div>
      </Sample>

      <Sample name="FileInput">
        <div className={styles.fields}>
          <FileInput
            label="تصویر کالا"
            accept="image/*"
            maxSizeBytes={2 * 1024 * 1024}
            hint="فرمت مجاز: تصویر، حداکثر حجم ۲ مگابایت"
            onFilesChange={() => {}}
          />
          <FileInput
            label="تصاویر گالری"
            accept="image/*"
            multiple
            maxFiles={3}
            hint="حداکثر ۳ تصویر"
            onFilesChange={() => {}}
          />
          <FileInput label="مدرک (غیرفعال)" disabled onFilesChange={() => {}} />
          <FileInput
            label="تصویر رسید"
            error="بارگذاری تصویر رسید الزامی است."
            onFilesChange={() => {}}
          />
        </div>
      </Sample>

      <Sample name="RadioGroup">
        <RadioGroup
          variant="cards"
          label="روش ارسال"
          value={shippingMethod}
          onChange={setShippingMethod}
          options={[
            {
              value: 'standard',
              label: 'ارسال عادی',
              description: '۳ تا ۵ روز کاری',
              icon: Truck,
              extra: <Toman amount={45000} />,
            },
            {
              value: 'express',
              label: 'ارسال سریع',
              description: '۱ تا ۲ روز کاری',
              icon: Zap,
              extra: <Toman amount={95000} />,
            },
            {
              value: 'pickup',
              label: 'تحویل حضوری',
              description: 'در حال حاضر در دسترس نیست',
              icon: Store,
              extra: 'رایگان',
              disabled: true,
            },
          ]}
        />
        <RadioGroup
          label="بازهٔ زمانی تحویل"
          value={deliveryTime}
          onChange={setDeliveryTime}
          error={deliveryTime ? undefined : 'یک بازهٔ زمانی را انتخاب کنید.'}
          options={[
            { value: 'morning', label: 'صبح', description: '۹ تا ۱۳' },
            { value: 'evening', label: 'عصر', description: '۱۴ تا ۱۹' },
            { value: 'night', label: 'شب', description: '۱۹ تا ۲۲', disabled: true },
          ]}
        />
      </Sample>

      <Sample name="Switch">
        <div className={styles.fields}>
          <Card>
            <Switch
              label="خبر تخفیف‌ها"
              description="تخفیف‌های تازه را به من خبر بده."
              checked={wantsNews}
              onChange={(event) => setWantsNews(event.target.checked)}
            />
            <Switch label="خبر موجود شدن کالا" />
            <Switch label="گزینهٔ غیرفعال" disabled />
          </Card>
        </div>
      </Sample>

      <Sample name="Checkbox">
        <div className={styles.fields}>
          <Card>
            <div className={styles.fields}>
              <Checkbox
                label="فقط کالاهای موجود"
                description="کالاهای ناموجود در لیست نمایش داده نشوند."
                checked={inStockOnly}
                onChange={(event) => setInStockOnly(event.target.checked)}
              />
              <Checkbox label="گزینهٔ غیرفعال" disabled defaultChecked />
              <Checkbox
                label="قوانین و مقررات را می‌پذیرم"
                checked={termsAccepted}
                onChange={(event) => setTermsAccepted(event.target.checked)}
                error={termsAccepted ? undefined : 'برای ادامه، پذیرش قوانین الزامی است.'}
              />
            </div>
          </Card>
          <Card>
            <Checkbox
              label="انتخاب همهٔ دسته‌ها"
              checked={selectedCategories.length === 2}
              indeterminate={selectedCategories.length === 1}
              onChange={() =>
                setSelectedCategories((current) =>
                  current.length === 2 ? [] : ['mobile', 'audio'],
                )
              }
            >
              <Checkbox
                label="موبایل"
                checked={selectedCategories.includes('mobile')}
                onChange={(event) =>
                  setSelectedCategories((current) =>
                    event.target.checked
                      ? [...current, 'mobile']
                      : current.filter((item) => item !== 'mobile'),
                  )
                }
              />
              <Checkbox
                label="صوتی و هدفون"
                checked={selectedCategories.includes('audio')}
                onChange={(event) =>
                  setSelectedCategories((current) =>
                    event.target.checked
                      ? [...current, 'audio']
                      : current.filter((item) => item !== 'audio'),
                  )
                }
              />
            </Checkbox>
          </Card>
        </div>
      </Sample>

      <Sample name="QuantityInput">
        <div className={styles.fields}>
          <QuantityInput
            label={`تعداد (انتخاب‌شده: ${quantity.toLocaleString('fa-IR')} از ۵)`}
            value={quantity}
            min={1}
            max={5}
            onChange={setQuantity}
          />
          <QuantityInput label="تعداد (غیرفعال)" value={1} onChange={() => {}} disabled />
          <QuantityInput
            label="تعداد (خطا)"
            value={6}
            max={5}
            onChange={() => {}}
            error="حداکثر موجودی ۵ عدد است."
          />
        </div>
      </Sample>

      <Sample name="Slider">
        <Card>
          <div className={styles.fields}>
            <Slider
              label="حداکثر قیمت"
              value={maxPrice}
              min={100000}
              max={5000000}
              step={100000}
              formatValue={(value) => `${value.toLocaleString('fa-IR')} تومان`}
              onChange={setMaxPrice}
            />
            <RangeSlider
              label="بازهٔ قیمت"
              value={priceRange}
              min={100000}
              max={5000000}
              step={100000}
              formatValue={(value) => `${value.toLocaleString('fa-IR')} تومان`}
              onChange={setPriceRange}
            />
            <Slider
              label="درصد تخفیف"
              value={discountPercent}
              min={0}
              max={100}
              step={10}
              formatValue={(value) => `${value.toLocaleString('fa-IR')}٪`}
              onChange={setDiscountPercent}
            />
            <Slider label="بازهٔ ارسال (غیرفعال)" value={40} disabled onChange={() => {}} />
            <Slider
              label="حد بودجه"
              value={10}
              onChange={() => {}}
              error="حداقل مبلغ باید بیشتر از ۲۰ باشد."
            />
          </div>
        </Card>
      </Sample>

      <Sample name="Card">
        <div className={styles.fields}>
          <Card as="section" aria-labelledby="sample-card-info">
            <h3 id="sample-card-info">خلاصهٔ سفارش</h3>
            <p>
              ارسال عادی برای سفارش‌های بالای <Toman amount={1000000} /> رایگان است.
            </p>
            <div className={styles.row} style={{ marginBlockStart: 'var(--space-4)' }}>
              <Button variant="secondary">مشاهدهٔ جزئیات</Button>
            </div>
          </Card>
          <Card as="article">
            <h3>آدرس پیش‌فرض</h3>
            <p>تهران، خیابان ولیعصر، پلاک ۱۲۰، واحد ۴</p>
          </Card>
        </div>
      </Sample>

      <Sample name="Table">
        <Table label="سفارش‌های نمونه" headers={['شماره', 'تاریخ', 'مبلغ', 'وضعیت']}>
          <tr>
            <td>۱۰۰۱</td>
            <td>۵ دی</td>
            <td>
              <Toman amount={390000} />
            </td>
            <td>
              <Badge variant="success">تحویل شد</Badge>
            </td>
          </tr>
          <tr>
            <td>۱۰۰۲</td>
            <td>۶ دی</td>
            <td>
              <Toman amount={4250000} />
            </td>
            <td>
              <Badge variant="warning">در انتظار</Badge>
            </td>
          </tr>
        </Table>
      </Sample>

      <Sample name="Pagination">
        <Pagination page={page} totalPages={12} onPageChange={setPage} />
        <Pagination
          label="صفحه‌بندی نمونهٔ کوچک"
          page={smallPage}
          totalPages={3}
          onPageChange={setSmallPage}
        />
      </Sample>

      <Sample name="Timeline">
        <div className={styles.fields}>
          <Card>
            <Timeline
              label="وضعیت سفارش"
              items={orderSteps.map((step) => ({ ...step, icon: undefined }))}
            />
          </Card>
          <Card>
            <Timeline label="وضعیت سفارش با آیکون" items={orderSteps} />
          </Card>
          <Card>
            <Switch
              label="شماره‌گذاری"
              checked={isTimelineNumbered}
              onChange={(event) => setIsTimelineNumbered(event.target.checked)}
            />
            <Timeline
              label="وضعیت درخواست مرجوعی"
              numbered={isTimelineNumbered}
              items={[
                {
                  id: 'request',
                  title: 'ثبت درخواست مرجوعی',
                  date: '۳ دی ۱۴۰۵',
                  status: 'done',
                },
                {
                  id: 'rejected',
                  title: 'درخواست رد شد',
                  date: '۴ دی ۱۴۰۵',
                  description: 'بسته‌بندی اصلی کالا باز شده بود.',
                  status: 'error',
                },
              ]}
            />
          </Card>
        </div>
      </Sample>

      <Sample name="ProductCard">
        <ul className={styles.products}>
          {products.data?.results.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </Sample>

      <Sample name="ConfirmDialog">
        <div className={styles.row}>
          <Button variant="danger" onClick={() => setIsDialogOpen(true)}>
            باز کردن پنجرهٔ تأیید
          </Button>
        </div>
        {isDialogOpen && (
          <ConfirmDialog
            title="حذف کالا"
            description="این کالا حذف می‌شود و دیگر برنمی‌گردد."
            confirmLabel="حذف"
            onConfirm={() => setIsDialogOpen(false)}
            onCancel={() => setIsDialogOpen(false)}
          >
            <Textarea name="reason" label="دلیل" required />
          </ConfirmDialog>
        )}
      </Sample>

      <Sample name="Dialog">
        <div className={styles.row}>
          <Button variant="secondary" onClick={() => setIsDetailsDialogOpen(true)}>
            باز کردن پنجرهٔ جزئیات
          </Button>
          <Button onClick={() => setIsFormDialogOpen(true)}>باز کردن پنجرهٔ فرم</Button>
        </div>
        {isDetailsDialogOpen && (
          <Dialog
            title="شرایط ارسال و بازگشت کالا"
            description="پیش از ثبت سفارش این موارد را بررسی کنید."
            onClose={() => setIsDetailsDialogOpen(false)}
            footer={<Button onClick={() => setIsDetailsDialogOpen(false)}>متوجه شدم</Button>}
          >
            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              <p>سفارش‌ها پس از تأیید پرداخت در بازهٔ ۱ تا ۵ روز کاری ارسال می‌شوند.</p>
              <p>تا ۷ روز پس از تحویل می‌توانید درخواست مرجوعی خود را ثبت کنید.</p>
              <p>کالا باید در بسته‌بندی اصلی و بدون آسیب‌دیدگی فیزیکی تحویل داده شود.</p>
              <p>
                هزینهٔ ارسال برای سفارش‌های بالای <Toman amount={1000000} /> رایگان است.
              </p>
              <p>در صورت بروز هرگونه مشکل می‌توانید از بخش پشتیبانی تیکت ثبت کنید.</p>
            </div>
          </Dialog>
        )}
        {isFormDialogOpen && (
          <Dialog
            title="افزودن یادداشت سفارش"
            size="sm"
            onClose={() => setIsFormDialogOpen(false)}
            footer={
              <>
                <Button variant="secondary" onClick={() => setIsFormDialogOpen(false)}>
                  انصراف
                </Button>
                <Button onClick={() => setIsFormDialogOpen(false)}>ذخیره</Button>
              </>
            }
          >
            <Textarea label="یادداشت برای پیک" placeholder="مثلاً: زنگ واحد ۴ را بزنید" />
          </Dialog>
        )}
      </Sample>

      <Sample name="Toast">
        <ToastDemoButtons />
      </Sample>

      <Sample name="Spinner">
        <Spinner />
      </Sample>

      <Sample name="Skeleton">
        <div className={styles.fields} style={{ alignItems: 'stretch' }}>
          <Card aria-busy="true">
            <span className="visually-hidden">در حال بارگذاری اطلاعات فروشنده...</span>
            <div className={styles.row} style={{ marginBlockEnd: 'var(--space-4)' }}>
              <Skeleton variant="circle" width="3rem" height="3rem" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <Skeleton lines={2} />
              </div>
            </div>
            <Skeleton variant="rect" height="7rem" />
          </Card>
          <Card aria-busy="true">
            <span className="visually-hidden">در حال بارگذاری متن...</span>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 'var(--space-4)',
                blockSize: '100%',
              }}
            >
              <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
                <Skeleton width="45%" height="1.25rem" />
                <Skeleton lines={4} />
              </div>
              <Skeleton width="8rem" height="2.75rem" />
            </div>
          </Card>
        </div>
      </Sample>

      <Sample name="Progress">
        <Card>
          <div className={styles.fields}>
            <Progress label="تکمیل اطلاعات فروشگاه" value={65} showValue />
            <Progress label="بارگذاری تصاویر" value={100} variant="success" showValue />
            <Progress label="موجودی انبار" value={25} variant="warning" showValue />
            <Progress label="درصد خطای ارسال" value={12} variant="danger" showValue />
            <Progress label="شروع نشده" value={0} showValue />
            <Progress label="در حال آماده‌سازی سفارش..." />
          </div>
        </Card>
      </Sample>

      <Sample name="EmptyState">
        <EmptyState title="کالایی پیدا نشد" description="عبارت دیگری را جستجو کنید.">
          <Button variant="secondary">پاک کردن فیلترها</Button>
        </EmptyState>
      </Sample>

      <Sample name="ErrorState">
        <ErrorState onRetry={() => {}} />
      </Sample>

      <Sample name="Chart">
        <div className={styles.fields}>
          <Card>
            <Chart
              title="فروش هفتگی"
              type="bar"
              unit="هزار تومان"
              data={[
                { label: 'شنبه', value: 420 },
                { label: 'یکشنبه', value: 680 },
                { label: 'دوشنبه', value: 510 },
                { label: 'سه‌شنبه', value: 890 },
                { label: 'چهارشنبه', value: 740 },
                { label: 'پنج‌شنبه', value: 960 },
                { label: 'جمعه', value: 610 },
              ]}
            />
          </Card>
          <Card>
            <Chart
              title="تعداد سفارش‌های ماهانه"
              type="line"
              unit="سفارش"
              data={[
                { label: 'مهر', value: 38 },
                { label: 'آبان', value: 52 },
                { label: 'آذر', value: 64 },
                { label: 'دی', value: 58 },
                { label: 'بهمن', value: 79 },
                { label: 'اسفند', value: 94 },
              ]}
            />
          </Card>
          <Card>
            <Chart title="گزارش بدون داده" data={[]} />
          </Card>
        </div>
      </Sample>

      <Sample name="Carousel">
        <Carousel label="پیشنهادهای ویژه">
          {[
            {
              title: 'تخفیف هدفون‌های بی‌سیم',
              description: 'تا ۲۰٪ تخفیف روی مدل‌های منتخب این هفته.',
              image: '/product-images/cmf-buds/1.webp',
            },
            {
              title: 'ارسال رایگان سفارش‌های بالای ۱ میلیون',
              description: 'بدون نیاز به کد تخفیف برای ارسال عادی.',
              image: '/product-images/xiaomi-powerbank/1.webp',
            },
            {
              title: 'مجموعه جدید ماگ و سفال',
              description: 'محصولات دست‌ساز با بسته‌بندی مطمئن.',
              image: '/product-images/lucky-mug/1.webp',
            },
            {
              title: 'کفش‌های راحت روزمره',
              description: 'مناسب استفادهٔ طولانی با ضمانت تعویض سایز.',
              image: '/product-images/humtto-shoes/1.webp',
            },
          ].map((slide) => (
            <Card key={slide.title}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-4)',
                  paddingInline: 'var(--space-8)',
                }}
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  style={{ width: '5rem', height: '5rem', objectFit: 'contain', flexShrink: 0 }}
                />
                <div style={{ display: 'grid', gap: 'var(--space-1)', minWidth: 0 }}>
                  <h3>{slide.title}</h3>
                  <p style={{ color: 'var(--color-text-muted)' }}>{slide.description}</p>
                </div>
              </div>
            </Card>
          ))}
        </Carousel>
      </Sample>

      <Sample name="Sidebar">
        <div
          style={{
            display: 'flex',
            minBlockSize: '18rem',
            overflow: 'hidden',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-card)',
            background: 'var(--color-surface)',
          }}
        >
          <Sidebar
            title="پنل فروشنده"
            open={isSidebarOpen}
            onOpenChange={setIsSidebarOpen}
            items={[
              {
                id: 'dashboard',
                label: 'پیشخوان',
                icon: <LayoutDashboard size={18} />,
                active: activeSidebarItem === 'dashboard',
                onSelect: () => setActiveSidebarItem('dashboard'),
              },
              {
                id: 'orders',
                label: 'سفارش‌ها',
                icon: <ShoppingBag size={18} />,
                badge: 5,
                active: activeSidebarItem === 'orders',
                onSelect: () => setActiveSidebarItem('orders'),
              },
              {
                id: 'products',
                label: 'کالاها',
                icon: <Package size={18} />,
                badge: 24,
                active: activeSidebarItem === 'products',
                onSelect: () => setActiveSidebarItem('products'),
              },
              {
                id: 'settings',
                label: 'تنظیمات',
                icon: <Settings size={18} />,
                disabled: true,
              },
            ]}
            footer={
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                فروشگاه نمونه
              </p>
            }
          />
          <div style={{ flex: 1, minWidth: 0, padding: 'var(--space-4)' }}>
            <div className={styles.row} style={{ marginBlockEnd: 'var(--space-3)' }}>
              <Button variant="secondary" onClick={() => setIsSidebarOpen(true)}>
                <Menu size={18} aria-hidden="true" />
                <span>باز کردن منوی موبایل</span>
              </Button>
            </div>
            <p>
              بخش فعال:{' '}
              <strong>
                {activeSidebarItem === 'dashboard'
                  ? 'پیشخوان'
                  : activeSidebarItem === 'orders'
                    ? 'سفارش‌ها'
                    : 'کالاها'}
              </strong>
            </p>
          </div>
        </div>
      </Sample>
    </div>
  )
}
