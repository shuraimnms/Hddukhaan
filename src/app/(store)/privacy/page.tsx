import StaticPage from '@/components/store/StaticPage';
export const metadata = { title: 'Privacy' };
export default function Page() { return <StaticPage title="Privacy (demo)" intro="How this demo handles data." sections={[['Stored in your browser', 'Cart, wishlist, accounts, addresses and orders in this demo are saved only in your browser (local storage). Nothing is sent to a server.'], ['No payment data', 'The demo never asks for card numbers or UPI PINs.'], ['Reset', 'The store admin can reset all demo data from the admin panel.']]} />; }
