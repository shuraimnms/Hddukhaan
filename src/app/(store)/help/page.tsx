import StaticPage from '@/components/store/StaticPage';
import { FAQS } from '@/lib/format';
export const metadata = { title: 'Help & FAQs' };
export default function Page() { return <StaticPage title="Help & FAQs" intro="Answers to common questions. Logged-in customers can raise a support ticket from their account." sections={FAQS} />; }
