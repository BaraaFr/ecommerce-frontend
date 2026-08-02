import { Badge } from "@/components/ui/badge";
import { money } from "@/lib/utils";
import { ImageOff, Minus, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function CartRow({
  item,
  onQuantityChange,
  onRemove,
  busy,
}: any) {
  const router = useRouter();
  const variant = item.variant;
  const product = variant?.product;
  const lineTotal = Number(variant?.price ?? 0) * item.quantity;
  const atMaxStock = item.quantity >= (variant?.stock ?? 0);

  const attributeEntries = Object.entries(variant?.attributes ?? {});

  return (
    <div className="flex gap-4 border-b border-[#E3DED2] py-5 last:border-b-0">
      <div
        onClick={() => router.push(`/products/${product?.id}`)}
        className="relative h-24 w-24 flex-shrink-0 cursor-pointer overflow-hidden rounded-lg border border-[#E3DED2] bg-[#FFFCF7]"
      >
        {product?.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.title}
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ImageOff className="h-5 w-5 text-[#B8B0A0]" />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p
              onClick={() => router.push(`/products/${product?.id}`)}
              className="cursor-pointer truncate font-medium text-[#26313A]"
            >
              {product?.title}
            </p>
            {attributeEntries.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1.5">
                {attributeEntries.map(([key, value]) => (
                  <span
                    key={key}
                    className="rounded bg-[#F6F4EE] px-1.5 py-0.5 text-xs text-[#5B6570]"
                  >
                    <span className="capitalize text-[#9A9284]">{key}:</span>{" "}
                    {String(value)}
                  </span>
                ))}
              </div>
            )}
            {!product?.isActive && (
              <Badge className="mt-1 bg-[#E3DED2] text-[#5B6570] hover:bg-[#E3DED2]">
                No longer available
              </Badge>
            )}
          </div>
          <button
            onClick={() => onRemove(item.id)}
            disabled={busy}
            aria-label="Remove item"
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-[#9A9284] transition-colors hover:bg-[#F6F4EE] hover:text-red-600 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-auto flex items-center justify-between">
          {/* Quantity stepper */}
          <div className="flex items-center rounded-md border border-[#E3DED2]">
            <button
              onClick={() => onQuantityChange(item.id, "subtraction")}
              disabled={item.quantity <= 1}
              className="flex h-8 w-8 items-center justify-center text-[#5B6570] transition-colors hover:bg-[#F6F4EE] disabled:opacity-40"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center text-sm font-medium text-[#26313A]">
              {item.quantity}
            </span>
            <button
              onClick={() => onQuantityChange(item.id, "addition")}
              disabled={atMaxStock}
              className="flex h-8 w-8 items-center justify-center text-[#5B6570] transition-colors hover:bg-[#F6F4EE] disabled:opacity-40"
              aria-label="Increase quantity"
              title={atMaxStock ? "No more stock available" : undefined}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="text-right">
            <p className="font-semibold text-[#26313A]">{money(lineTotal)}</p>
            <p className="text-xs text-[#9A9284]">
              {money(Number(variant?.price ?? 0))} each
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
