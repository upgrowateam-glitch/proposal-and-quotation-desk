import { toJpeg, toPng } from "html-to-image";
import { jsPDF } from "jspdf";

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9_-]+/g, "_").replace(/^_+|_+$/g, "");
}

export async function exportElementAsImage(
  element: HTMLElement,
  filenameBase: string,
  format: "png" | "jpeg" = "png"
): Promise<string> {
  const options = {
    pixelRatio: 2.5,
    backgroundColor: "#ffffff",
    cacheBust: true,
  };

  const dataUrl =
    format === "jpeg"
      ? await toJpeg(element, { ...options, quality: 0.95 })
      : await toPng(element, options);

  const link = document.createElement("a");
  link.download = `${sanitizeFilename(filenameBase)}.${format === "jpeg" ? "jpg" : "png"}`;
  link.href = dataUrl;
  link.click();
  return dataUrl;
}

export async function buildPdfFromElement(
  element: HTMLElement
): Promise<jsPDF> {
  const dataUrl = await toPng(element, {
    pixelRatio: 2.2,
    backgroundColor: "#ffffff",
    cacheBust: true,
  });

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Failed to render quotation image."));
    img.src = dataUrl;
  });

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
  const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
  const margin = 6; // 6mm clean margin
  const printableWidth = pageWidth - margin * 2;
  const imgHeightMm = (img.height * printableWidth) / img.width;

  let heightLeft = imgHeightMm;
  let positionY = margin;

  pdf.addImage(
    dataUrl,
    "PNG",
    margin,
    positionY,
    printableWidth,
    imgHeightMm,
    undefined,
    "FAST"
  );
  heightLeft -= pageHeight - margin * 2;

  while (heightLeft > 2) {
    positionY = heightLeft - imgHeightMm + margin;
    pdf.addPage();
    pdf.addImage(
      dataUrl,
      "PNG",
      margin,
      positionY,
      printableWidth,
      imgHeightMm,
      undefined,
      "FAST"
    );
    heightLeft -= pageHeight - margin * 2;
  }

  return pdf;
}

export async function exportElementAsPdf(
  element: HTMLElement,
  filenameBase: string
): Promise<void> {
  const pdf = await buildPdfFromElement(element);
  pdf.save(`${sanitizeFilename(filenameBase)}.pdf`);
}

export async function generatePdfBase64(element: HTMLElement): Promise<string> {
  const pdf = await buildPdfFromElement(element);
  const dataUri = pdf.output("datauristring");
  return dataUri;
}

export async function generatePngBase64(element: HTMLElement): Promise<string> {
  return toPng(element, {
    pixelRatio: 2,
    backgroundColor: "#ffffff",
    cacheBust: true,
  });
}
