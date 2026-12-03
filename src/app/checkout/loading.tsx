import { OrderingLoading } from "@/components/checkout/ordering-ui";

export default function Loading() {
  return <div className="container-page py-12"><OrderingLoading message="Preparing the demo checkout…" /></div>;
}