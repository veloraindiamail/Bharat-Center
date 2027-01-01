import {jsPDF} from 'jspdf';
import type {MockParentOrder} from '../data/mockPreviewData';

function safeText(value: unknown, fallback = '—'): string {
  const s = typeof value === 'string' ? value.trim() : value != null ? String(value).trim() : '';
  return s || fallback;
}

/**
 * Generates and downloads a clean, executive PDF payment receipt for any Bharat Center order.
 * Uses plain ASCII currency prefix ("Rs.") so standard PDF fonts render cleanly across all viewers.
 */
export function downloadOrderReceiptPdf(order: MockParentOrder): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;

  // Deep Navy Header Band
  doc.setFillColor(13, 37, 84); // #0D2554
  doc.rect(0, 0, pageWidth, 40, 'F');

  // Subtle Tricolour Accent Stripe below header
  doc.setFillColor(245, 147, 30); // Saffron
  doc.rect(0, 40, pageWidth / 3, 2, 'F');
  doc.setFillColor(255, 255, 255); // White
  doc.rect(pageWidth / 3, 40, pageWidth / 3, 2, 'F');
  doc.setFillColor(22, 138, 62); // Green
  doc.rect((pageWidth / 3) * 2, 40, pageWidth / 3, 2, 'F');

  // Brand Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('Bharat Center', margin, 19);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text('Online Documentation & Service Assistance · services.bharatcenter.com', margin, 27);

  // Right-side Receipt Heading
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('PAYMENT RECEIPT', pageWidth - margin, 19, {align: 'right'});

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(safeText(order.receiptRef, `RCPT-${order.id}`), pageWidth - margin, 27, {
    align: 'right',
  });

  // Order & Payment Metadata Card
  let y = 54;
  doc.setFillColor(248, 251, 255);
  doc.setDrawColor(220, 230, 243);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, 42, 3, 3, 'FD');

  const col1X = margin + 6;
  const col2X = margin + contentWidth / 2 + 4;
  const drawField = (label: string, value: string, x: number, rowY: number, isBold = false) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(100, 116, 139);
    doc.text(label, x, rowY);

    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    const maxW = contentWidth / 2 - 12;
    const clipped = doc.splitTextToSize(value, maxW)[0] ?? value;
    doc.text(clipped, x, rowY + 5);
  };

  drawField('ORDER ID', safeText(order.id), col1X, y + 8, true);
  drawField(
    'PAYMENT ID',
    safeText(order.razorpayPaymentId || order.paymentReference),
    col2X,
    y + 8,
    true
  );

  drawField('DATE & TIME', safeText(order.createdAt), col1X, y + 21);
  drawField('CUSTOMER MOBILE', safeText(order.applicantMobile || order.children[0]?.applicantMobile), col2X, y + 21);

  drawField('CUSTOMER NAME', safeText(order.customerName), col1X, y + 33);

  // Payment Status Pill (inline colored label)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(100, 116, 139);
  doc.text('PAYMENT STATUS', col2X, y + 33);

  const isPaid = order.paymentStatus === 'Paid' || order.paymentStatus === 'Verified Paid';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  if (isPaid) {
    doc.setTextColor(21, 128, 61);
  } else {
    doc.setTextColor(180, 83, 9);
  }
  doc.text(safeText(order.paymentStatus, 'Paid'), col2X, y + 38);

  // Services Table Header
  y += 54;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(13, 37, 84);
  doc.text('Services Included', margin, y);

  y += 4;
  doc.setFillColor(238, 245, 255);
  doc.rect(margin, y, contentWidth, 9, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text('#', margin + 4, y + 6);
  doc.text('SERVICE NAME', margin + 12, y + 6);
  doc.text('SERVICE ID', margin + contentWidth - 62, y + 6);
  doc.text('AMOUNT', pageWidth - margin - 4, y + 6, {align: 'right'});

  y += 9;

  // Service Rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const items = order.children.length > 0 ? order.children : [];

  items.forEach((child, idx) => {
    const title = safeText(child.serviceTitle?.en || child.serviceTitle?.hi, 'Digital Service');
    const wrappedTitle = doc.splitTextToSize(title, contentWidth - 82);
    const rowHeight = Math.max(11, wrappedTitle.length * 5 + 5);

    if (idx % 2 === 1) {
      doc.setFillColor(252, 253, 255);
      doc.rect(margin, y, contentWidth, rowHeight, 'F');
    }

    doc.setDrawColor(232, 239, 248);
    doc.setLineWidth(0.25);
    doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight);

    doc.setTextColor(100, 116, 139);
    doc.text(String(idx + 1), margin + 4, y + 7);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text(wrappedTitle, margin + 12, y + 7);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(safeText(child.id), margin + contentWidth - 62, y + 7);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text(`Rs. ${Number(child.feeSnapshotInr ?? 0).toLocaleString('en-IN')}`, pageWidth - margin - 4, y + 7, {
      align: 'right',
    });

    y += rowHeight;
  });

  // Total Paid Summary Box
  y += 6;
  doc.setFillColor(13, 37, 84);
  doc.roundedRect(margin, y, contentWidth, 14, 2.5, 2.5, 'F');

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('TOTAL AMOUNT PAID', margin + 6, y + 9);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(
    `Rs. ${Number(order.totalSnapshotInr ?? 0).toLocaleString('en-IN')}`,
    pageWidth - margin - 6,
    y + 9.2,
    {align: 'right'}
  );

  // Payment Mode Footnote
  y += 22;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Payment Mode: ${safeText(order.paymentProvider, 'Online Payment')}`, margin, y);

  if (order.razorpayOrderId) {
    doc.text(`Gateway Order ID: ${order.razorpayOrderId}`, margin, y + 5.5);
  }

  // Bottom Disclaimer Footer
  const footerY = doc.internal.pageSize.getHeight() - 18;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'This is a computer-generated payment receipt from Bharat Center and does not require a physical signature.',
    pageWidth / 2,
    footerY,
    {align: 'center'}
  );
  doc.text(
    'For assistance, please visit services.bharatcenter.com/support and quote your Order ID.',
    pageWidth / 2,
    footerY + 4.5,
    {align: 'center'}
  );

  doc.save(`BharatCenter-Receipt-${safeText(order.id, 'Order')}.pdf`);
}
