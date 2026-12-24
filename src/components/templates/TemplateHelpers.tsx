import React from "react";

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function twoDigits(n: number): string {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? " " + ONES[n % 10] : ""}`;
}

function threeDigits(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h === 0) return twoDigits(rem);
  return `${ONES[h]} Hundred${rem ? " " + twoDigits(rem) : ""}`;
}

export function numberToWords(amount: number): string {
  const whole = Math.floor(Math.max(0, amount));
  if (whole === 0) return "Zero";

  const crore = Math.floor(whole / 10000000);
  const lakh = Math.floor((whole % 10000000) / 100000);
  const thousand = Math.floor((whole % 100000) / 1000);
  const rest = whole % 1000;

  const parts: string[] = [];
  if (crore) parts.push(`${threeDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));

  return parts.join(" ").trim();
}

export function CompanyLogo({
  logoUrl,
  companyName,
  className = "h-14 w-auto object-contain",
}: {
  logoUrl: string;
  companyName: string;
  className?: string;
}) {
  if (!logoUrl) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={logoUrl} alt={`${companyName} logo`} className={className} />
  );
}

export function CompanySignature({
  signatureUrl,
  companyName,
}: {
  signatureUrl: string;
  companyName: string;
}) {
  if (!signatureUrl) {
    return <div className="h-10" />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={signatureUrl}
      alt={`${companyName} signature`}
      className="h-12 w-auto object-contain mx-auto"
    />
  );
}
