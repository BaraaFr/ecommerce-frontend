import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { money } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

export default function OrderConfirmation({ order, onContinueShopping }: any) {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
      <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#26313A]">
        Order confirmed
      </h1>
      <p className="mt-2 text-[#5B6570]">
        Order{" "}
        <span className="font-mono font-medium text-[#26313A]">
          {order.orderNumber}
        </span>{" "}
        has been placed.
      </p>

      <div className="mt-8 rounded-xl border border-[#E3DED2] bg-white p-5 text-left">
        <h2 className="mb-4 font-semibold text-[#26313A]">Order Summary</h2>
        {order.items.map((item: any) => (
          <div
            key={item.id}
            className="flex items-start justify-between py-2 text-sm"
          >
            <div>
              <p className="font-medium text-[#26313A]">{item.productTitle}</p>
              <p className="text-[#9A9284]">
                {item.variantName} · Qty {item.quantity}
              </p>
            </div>
            <p className="font-medium text-[#26313A]">
              {money(Number(item.subtotal))}
            </p>
          </div>
        ))}
        <Separator className="my-3" />
        <div className="flex justify-between text-base font-semibold text-[#26313A]">
          <span>Total</span>
          <span>{money(Number(order.total))}</span>
        </div>
      </div>

      <Button
        className="mt-8 bg-[#F0A93C] text-[#26313A] hover:bg-[#E09B2E]"
        onClick={onContinueShopping}
      >
        Continue shopping
      </Button>
    </div>
  );
}
