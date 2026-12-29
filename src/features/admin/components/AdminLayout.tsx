import {
  Flag,
  FolderTree,
  History,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Store,
  TicketPercent,
  Users,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { PanelLayout } from '@/features/seller/components/PanelLayout'
import type { SidebarItem } from '@/shared/ui/Sidebar'

type AdminLayoutProps = {
  children: ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const { pathname } = useLocation()

  const items: SidebarItem[] = [
    {
      id: 'dashboard',
      label: 'نمای کلی',
      href: '/admin',
      icon: <LayoutDashboard size={18} />,
      active: pathname === '/admin',
    },
    {
      id: 'applications',
      label: 'درخواست‌های فروشندگی',
      href: '/admin/applications',
      icon: <Store size={18} />,
      active: pathname.startsWith('/admin/applications'),
    },
    {
      id: 'users',
      label: 'کاربران',
      href: '/admin/users',
      icon: <Users size={18} />,
      active: pathname.startsWith('/admin/users'),
    },
    {
      id: 'categories',
      label: 'دسته‌ها',
      href: '/admin/categories',
      icon: <FolderTree size={18} />,
      active: pathname.startsWith('/admin/categories'),
    },
    {
      id: 'reports',
      label: 'گزارش کالاها',
      href: '/admin/reports',
      icon: <Flag size={18} />,
      active: pathname.startsWith('/admin/reports'),
    },
    {
      id: 'discounts',
      label: 'کدهای تخفیف',
      href: '/admin/discounts',
      icon: <TicketPercent size={18} />,
      active: pathname.startsWith('/admin/discounts'),
    },
    {
      id: 'campaigns',
      label: 'کمپین‌ها',
      href: '/admin/campaigns',
      icon: <Megaphone size={18} />,
      active: pathname.startsWith('/admin/campaigns'),
    },
    {
      id: 'tickets',
      label: 'تیکت‌ها',
      href: '/admin/tickets',
      icon: <MessageSquare size={18} />,
      active: pathname.startsWith('/admin/tickets'),
    },
    {
      id: 'history',
      label: 'تاریخچهٔ تغییرها',
      href: '/admin/history',
      icon: <History size={18} />,
      active: pathname.startsWith('/admin/history'),
    },
  ]

  return (
    <PanelLayout title="پنل مدیر" menuLabel="منوی پنل مدیر" items={items}>
      {children}
    </PanelLayout>
  )
}
