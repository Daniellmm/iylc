import ProductPage2 from '../../../components/iylc/shop/ProductPage2';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductPage2 slug={slug} />;
}
