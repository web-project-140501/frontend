import { Outlet, ScrollRestoration } from 'react-router'
import { ToastProvider } from '@/shared/ui/Toast'
import styles from './AppLayout.module.css'
import { Footer } from './Footer'
import { Header } from './Header'

export function AppLayout() {
  return (
    <ToastProvider>
      <div className={styles.layout}>
        <a href="#main" className={styles.skipLink}>
          رفتن به محتوای اصلی
        </a>
        <Header />
        <main id="main" tabIndex={-1} className={styles.main}>
          <Outlet />
        </main>
        <Footer />
        <ScrollRestoration />
      </div>
    </ToastProvider>
  )
}
