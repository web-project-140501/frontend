import type { ProductSummary } from './ProductCard'

type ProductSection = {
  id: string
  title: string
  products: ProductSummary[]
}

export const sampleSections: ProductSection[] = [
  {
    id: 'suggested',
    title: 'پیشنهاد بلوما',
    products: [
      {
        id: '1',
        title: 'هدفون بی‌سیم',
        seller: 'فروشگاه آوا',
        image: '/product-placeholder.svg',
        price: 2450000,
        stock: 5,
      },
      {
        id: '2',
        title: 'کوله‌پشتی روزمره با جای لپ‌تاپ و جیب ضدآب',
        seller: 'چرم نوین',
        image: '/product-placeholder.svg',
        price: 1280000,
        originalPrice: 1600000,
        stock: 3,
      },
      {
        id: '3',
        title: 'چراغ مطالعه',
        seller: 'خانه روشن',
        image: '/product-placeholder.svg',
        price: 690000,
        stock: 0,
      },
      {
        id: '4',
        title: 'ماگ سرامیکی',
        seller: 'خانه روشن',
        image: '/product-placeholder.svg',
        price: 185000,
        stock: 12,
      },
    ],
  },
  {
    id: 'new',
    title: 'کالاهای تازه',
    products: [
      {
        id: '5',
        title: 'ساعت هوشمند',
        seller: 'دیجی آوا',
        image: '/product-placeholder.svg',
        price: 3900000,
        stock: 7,
      },
      {
        id: '6',
        title: 'کفش پیاده‌روی سبک',
        seller: 'گام نو',
        image: '/product-placeholder.svg',
        price: 1750000,
        stock: 4,
      },
      {
        id: '7',
        title: 'قهوه‌ساز دستی',
        seller: 'کافه خانه',
        image: '/product-placeholder.svg',
        price: 980000,
        stock: 9,
      },
      {
        id: '8',
        title: 'پتوی بافت نرم دونفره برای فصل سرما',
        seller: 'خانه روشن',
        image: '/product-placeholder.svg',
        price: 1420000,
        stock: 2,
      },
    ],
  },
  {
    id: 'discounted',
    title: 'تخفیف‌دارها',
    products: [
      {
        id: '9',
        title: 'اسپیکر قابل حمل',
        seller: 'فروشگاه آوا',
        image: '/product-placeholder.svg',
        price: 1190000,
        originalPrice: 1700000,
        stock: 6,
      },
      {
        id: '10',
        title: 'کیف پول چرمی',
        seller: 'چرم نوین',
        image: '/product-placeholder.svg',
        price: 540000,
        originalPrice: 720000,
        stock: 8,
      },
      {
        id: '11',
        title: 'ست دفتر و خودکار',
        seller: 'کاغذ رنگی',
        image: '/product-placeholder.svg',
        price: 210000,
        originalPrice: 280000,
        stock: 15,
      },
      {
        id: '12',
        title: 'گلدان سفالی',
        seller: 'خانه روشن',
        image: '/product-placeholder.svg',
        price: 255000,
        originalPrice: 300000,
        stock: 0,
      },
    ],
  },
]
