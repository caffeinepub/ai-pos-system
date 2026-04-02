import type { Bill, Product } from "@/backend";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatDate, formatINR } from "@/lib/gst";
import { paiseToRupees } from "@/lib/gst";
import { cn } from "@/lib/utils";
import { MessageCircle, Printer, QrCode, X } from "lucide-react";
import { useRef } from "react";

interface GSTInvoiceProps {
  bill: Bill;
  products: Product[];
  businessSettings: {
    shopName: string;
    address: string;
    gstin: string;
    phone: string;
    logoUrl: string;
  };
  onClose: () => void;
  template?: "a4" | "thermal";
}

export function GSTInvoice({
  bill,
  products,
  businessSettings,
  onClose,
  template = "a4",
}: GSTInvoiceProps) {
  const invoiceRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const getProductName = (productId: bigint) => {
    return (
      products.find((p) => p.barcode === productId)?.name ||
      `Product #${productId}`
    );
  };

  const getProductHSN = (productId: bigint) => {
    return products.find((p) => p.barcode === productId)?.hsnCode || "";
  };

  const invoiceNumber = `INV-${String(bill.id).padStart(6, "0")}`;
  const invoiceDate = formatDate(bill.timestamp);

  const subtotal = bill.items.reduce(
    (sum, item) => sum + paiseToRupees(item.price) * Number(item.quantity),
    0,
  );

  const whatsappText = encodeURIComponent(
    `*${businessSettings.shopName}*\nInvoice: ${invoiceNumber}\nDate: ${invoiceDate}\n${bill.customerName ? `Customer: ${bill.customerName}\n` : ""}Items: ${bill.items.length}\nSubtotal: \u20b9${subtotal.toFixed(2)}\nCGST: \u20b9${paiseToRupees(bill.cgst).toFixed(2)}\nSGST: \u20b9${paiseToRupees(bill.sgst).toFixed(2)}\n*Total: \u20b9${paiseToRupees(bill.total).toFixed(2)}*\n\nThank you for shopping with us!`,
  );

  const whatsappNumber = bill.customerPhone?.replace(/\D/g, "");
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/91${whatsappNumber}?text=${whatsappText}`
    : `https://wa.me/?text=${whatsappText}`;

  return (
    <div className="flex flex-col h-full">
      {/* Actions - not printed */}
      <div className="no-print flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-semibold">GST Invoice</h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            data-ocid="invoice.print.button"
          >
            <Printer className="h-4 w-4 mr-1" /> Print
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(whatsappUrl, "_blank")}
            className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
            data-ocid="invoice.whatsapp.button"
          >
            <MessageCircle className="h-4 w-4 mr-1" /> WhatsApp
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-ocid="invoice.close.button"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Invoice content */}
      <div className="flex-1 overflow-auto p-4">
        <div
          ref={invoiceRef}
          className={cn(
            "invoice-print bg-white text-gray-900 p-6 rounded-lg border border-gray-200 mx-auto",
            template === "thermal"
              ? "max-w-[80mm] text-[11px]"
              : "max-w-[210mm]",
          )}
        >
          {/* Header */}
          <div className="text-center mb-4">
            <h1
              className={cn(
                "font-bold",
                template === "thermal" ? "text-base" : "text-xl",
              )}
            >
              {businessSettings.shopName}
            </h1>
            <p className="text-xs text-gray-600">{businessSettings.address}</p>
            <p className="text-xs text-gray-600">
              Ph: {businessSettings.phone}
            </p>
            <p className="text-xs text-gray-600">
              GSTIN: {businessSettings.gstin}
            </p>
          </div>

          <Separator className="my-3" />

          {/* Invoice details */}
          <div className="flex justify-between mb-3">
            <div>
              <p className="text-xs font-semibold">
                Invoice #: {invoiceNumber}
              </p>
              <p className="text-xs text-gray-600">Date: {invoiceDate}</p>
            </div>
            <div className="text-right">
              {bill.customerName && (
                <p className="text-xs font-semibold">To: {bill.customerName}</p>
              )}
              {bill.customerPhone && (
                <p className="text-xs text-gray-600">
                  Ph: {bill.customerPhone}
                </p>
              )}
            </div>
          </div>

          {/* Items table */}
          <table className="w-full text-xs mb-3">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-1">Item</th>
                {template === "a4" && <th className="text-left py-1">HSN</th>}
                <th className="text-right py-1">Qty</th>
                <th className="text-right py-1">Rate</th>
                {template === "a4" && (
                  <>
                    <th className="text-right py-1">CGST</th>
                    <th className="text-right py-1">SGST</th>
                  </>
                )}
                <th className="text-right py-1">Total</th>
              </tr>
            </thead>
            <tbody>
              {bill.items.map((item, idx) => {
                const itemTotal =
                  paiseToRupees(item.price) * Number(item.quantity);
                const gstRate = Number(item.gstPercent);
                const taxableAmt = itemTotal / (1 + gstRate / 100);
                const cgstAmt = (taxableAmt * gstRate) / 200;
                const sgstAmt = (taxableAmt * gstRate) / 200;

                return (
                  // biome-ignore lint/suspicious/noArrayIndexKey: invoice line items are ordered and stable
                  <tr key={idx} className="border-b border-gray-100">
                    <td className="py-1 pr-2">
                      {getProductName(item.productId)}
                    </td>
                    {template === "a4" && (
                      <td className="py-1 text-gray-500">
                        {getProductHSN(item.productId)}
                      </td>
                    )}
                    <td className="py-1 text-right">{Number(item.quantity)}</td>
                    <td className="py-1 text-right">
                      ₹{paiseToRupees(item.price).toFixed(2)}
                    </td>
                    {template === "a4" && (
                      <>
                        <td className="py-1 text-right">
                          {gstRate / 2}% (₹{cgstAmt.toFixed(2)})
                        </td>
                        <td className="py-1 text-right">
                          {gstRate / 2}% (₹{sgstAmt.toFixed(2)})
                        </td>
                      </>
                    )}
                    <td className="py-1 text-right font-medium">
                      ₹{itemTotal.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Totals */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            {Number(bill.discount) > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-₹{paiseToRupees(bill.discount).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">CGST</span>
              <span>₹{paiseToRupees(bill.cgst).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">SGST</span>
              <span>₹{paiseToRupees(bill.sgst).toFixed(2)}</span>
            </div>
            {bill.roundOff && (
              <div className="flex justify-between text-gray-500">
                <span>Round Off</span>
                <span>
                  ₹
                  {(
                    paiseToRupees(bill.total) -
                    subtotal +
                    paiseToRupees(bill.discount) -
                    paiseToRupees(bill.cgst) -
                    paiseToRupees(bill.sgst)
                  ).toFixed(2)}
                </span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between font-bold text-sm">
              <span>Grand Total</span>
              <span>₹{paiseToRupees(bill.total).toFixed(2)}</span>
            </div>
          </div>

          {/* QR placeholder */}
          {template === "a4" && (
            <div className="mt-4 flex items-center justify-between">
              <div className="text-[10px] text-gray-500">
                <p>Thank you for your purchase!</p>
                <p>Powered by Sharma POS</p>
              </div>
              <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center">
                <QrCode className="h-8 w-8 text-gray-400" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
