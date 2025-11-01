import { Drawer } from '@mantine/core'

export default function DetailsDrawer({ opened, onClose, title, children, size = 'md' }) {
  return (
    <Drawer opened={opened} onClose={onClose} title={title} size={size} position="right">
      {children}
    </Drawer>
  )
}
