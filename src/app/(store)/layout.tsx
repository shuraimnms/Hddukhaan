import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer';
import MobileNav from '@/components/store/MobileNav';
import CartDrawer from '@/components/store/CartDrawer';
import LocationModal from '@/components/store/LocationModal';
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <MobileNav />
      <CartDrawer />
      <LocationModal />
    </>
  );
}
