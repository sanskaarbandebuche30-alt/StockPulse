import jsPDF from "jspdf";

export function generateInvoicePDF(invoice) {
  const doc = new jsPDF();

  doc.setFontSize(20);
  doc.setTextColor(79, 70, 229);
  doc.text("StockPulse", 14, 20);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text("Smart Inventory & Billing Suite", 14, 26);

  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(`Invoice #: ${invoice.id}`, 140, 20);
  doc.text(`Date: ${invoice.date}`, 140, 26);

  doc.line(14, 32, 196, 32);

  doc.setFontSize(11);
  doc.text(`Billed To: ${invoice.customerName}`, 14, 42);
  doc.text(`Phone: ${invoice.phone || "N/A"}`, 14, 48);
  doc.text(`Payment Mode: ${invoice.paymentMode}`, 140, 42);

  let y = 62;
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y - 6, 182, 8, "F");
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text("Item", 16, y);
  doc.text("Qty", 115, y);
  doc.text("Price", 138, y);
  doc.text("GST%", 160, y);
  doc.text("Amount", 178, y);

  y += 10;
  invoice.items.forEach((item) => {
    const lineTotal = item.qty * item.price;
    doc.text(item.name.slice(0, 42), 16, y);
    doc.text(String(item.qty), 115, y);
    doc.text(`Rs. ${item.price}`, 138, y);
    doc.text(`${item.gst}%`, 160, y);
    doc.text(`Rs. ${lineTotal}`, 178, y);
    y += 8;
  });

  doc.line(14, y, 196, y);
  y += 10;

  doc.text(`Subtotal: Rs. ${invoice.subtotal.toFixed(2)}`, 140, y);
  y += 7;
  doc.text(`GST Total: Rs. ${invoice.gstAmount.toFixed(2)}`, 140, y);
  y += 7;
  doc.text(`Discount: -Rs. ${Number(invoice.discount || 0).toFixed(2)}`, 140, y);
  y += 9;

  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(`Grand Total: Rs. ${invoice.total.toFixed(2)}`, 132, y);

  doc.save(`${invoice.id}.pdf`);
}

export function generatePurchaseOrderPDF(product, orderQty = 20) {
  const doc = new jsPDF();

  doc.setFontSize(20);
  doc.setTextColor(217, 119, 6);
  doc.text("PURCHASE ORDER", 14, 22);

  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`PO Date: ${new Date().toISOString().split("T")[0]}`, 14, 30);
  doc.text(`Supplier: ${product.supplier}`, 14, 36);

  doc.line(14, 42, 196, 42);

  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(`Product: ${product.name}`, 14, 54);
  doc.text(`SKU: ${product.sku}`, 14, 62);
  doc.text(`Current Stock: ${product.stock} (Min Required: ${product.minStock})`, 14, 70);
  doc.text(`Requested Order Qty: ${orderQty} units`, 14, 78);
  doc.text(`Est. Unit Cost: Rs. ${product.buyingPrice}`, 14, 86);
  doc.text(`Est. Total Cost: Rs. ${product.buyingPrice * orderQty}`, 14, 94);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text("Generated automatically by StockPulse Low-Stock Alert System.", 14, 115);

  doc.save(`PO-${product.sku}.pdf`);
}