import styles from './Footer.module.css'
import { ResetDemoData } from './ResetDemoData'

export function Footer() {
  return (
    <footer className={styles.footer}>
      <p>پروژه درس برنامه‌سازی وب، دانشگاه صنعتی شریف</p>
      <ResetDemoData />
    </footer>
  )
}
