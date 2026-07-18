import ProfileMenu from './ProfileMenu'

// Wraps every protected page so the hover-triggered profile nav is always
// available in the top-right corner, without every page having to remember
// to render it itself.
export default function AppLayout({ children }) {
  return (
    <>
      <ProfileMenu />
      {children}
    </>
  )
}
