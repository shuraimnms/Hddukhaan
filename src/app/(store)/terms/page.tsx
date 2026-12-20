import StaticPage from '@/components/store/StaticPage';
export const metadata = { title: 'Terms' };
export default function Page() { return <StaticPage title="Terms of use (demo)" intro="These sample terms show how a live store would present its policies." sections={[['Demo only', 'No real orders are fulfilled and no payments are processed. Online payments are simulated.'], ['Pricing', 'Prices and offers shown are sample data for demonstration.'], ['Accounts', 'Demo accounts are stored in your browser only and can be cleared at any time.']]} />; }
