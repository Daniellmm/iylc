import OrderPage2 from '../../../../components/iylc/shop/OrderPage2';

export default async function Page({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  return <OrderPage2 reference={reference} />;
}
