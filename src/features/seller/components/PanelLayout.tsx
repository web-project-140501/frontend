import { Menu } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button } from '@/shared/ui/Button'
import { Sidebar, type SidebarItem } from '@/shared/ui/Sidebar'
import styles from './PanelLayout.module.css'

type PanelLayoutProps = {
  title: string
  menuLabel: string
  items: SidebarItem[]
  children: ReactNode
}

export function PanelLayout({ title, menuLabel, items, children }: PanelLayoutProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <div className={styles.layout}>
      <div className={styles.mobileBar}>
        <Button
          variant="secondary"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
          className={styles.menuButton}
        >
          <Menu size={18} aria-hidden="true" />
          {menuLabel}
        </Button>
      </div>

      <div className={styles.body}>
        <Sidebar
          label={menuLabel}
          header={<p className={styles.panelTitle}>{title}</p>}
          items={items}
          open={isMenuOpen}
          onOpenChange={setIsMenuOpen}
          className={styles.sidebar}
        />
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  )
}
