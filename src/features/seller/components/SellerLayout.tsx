import {
  LayoutDashboard,
  MessageCircleQuestion,
  Package,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import type { SidebarItem } from '@/shared/ui/Sidebar'
import { PanelLayout } from './PanelLayout'

type SellerLayoutProps = {
  children: ReactNode
}

export function SellerLayout({ children }: SellerLayoutProps) {
  const { pathname } = useLocation()

  const items: SidebarItem[] = [
    {
      id: 'dashboard',
      label: 'نمای کلی',
      href: '/seller',
      icon: <LayoutDashboard size={18} />,
      active: pathname === '/seller',
    },
    {
      id: 'products',
      label: 'کالاها',
      href: '/seller/products',
      icon: <Package size={18} />,
      active: pathname.startsWith('/seller/products'),
    },
    {
      id: 'orders',
      label: 'سفارش‌ها',
      href: '/seller/orders',
      icon: <ShoppingBag size={18} />,
      active: pathname.startsWith('/seller/orders'),
    },
    {
      id: 'returns',
      label: 'مرجوعی‌ها',
      href: '/seller/returns',
      icon: <RotateCcw size={18} />,
      active: pathname.startsWith('/seller/returns'),
    },
    {
      id: 'questions',
      label: 'پرسش‌ها',
      href: '/seller/questions',
      icon: <MessageCircleQuestion size={18} />,
      active: pathname.startsWith('/seller/questions'),
    },
  ]

  return (
    <PanelLayout title="پنل فروشنده" menuLabel="منوی پنل فروشنده" items={items}>
      {children}
    </PanelLayout>
  )
}
