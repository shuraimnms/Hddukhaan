import StaticPage from '@/components/store/StaticPage';
export const metadata = { title: 'Image credits' };
export default function Page() { return <StaticPage title="Image credits" intro="Product and category artwork in this demo." sections={[['3D product artwork', 'Product illustrations are based on Microsoft Fluent Emoji 3D (MIT License, Copyright (c) Microsoft Corporation), packaged by LobeHub. Real product photos can be uploaded from the admin panel for a live store.'], ['Brands', 'All brand names in this demo are fictional sample brands.']]} />; }
