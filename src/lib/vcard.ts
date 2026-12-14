import { SITE } from '@/content/site';

export function buildVCardString(): string {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:S;Yogeshkumar;;;',
    'FN:Yogeshkumar S',
    'TITLE:Software Developer',
    'ORG:SRM Institute of Science and Technology, Ramapuram',
    `URL:${SITE.links.portfolio}`,
    `X-SOCIALPROFILE;TYPE=github:${SITE.links.github}`,
    `X-SOCIALPROFILE;TYPE=linkedin:${SITE.links.linkedin}`,
  ];

  if (SITE.email) {
    lines.push(`EMAIL;TYPE=INTERNET:${SITE.email}`);
  }

  lines.push('END:VCARD');
  return lines.join('\r\n');
}

export const STATIC_VCARD_PATH = '/Yogeshkumar_S.vcf';

export function supportsBlobDownload(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const anchor = document.createElement('a');
  const hasDownloadAttr = 'download' in anchor;
  const hasBlobUrl =
    typeof Blob !== 'undefined' &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function';
  const ua = navigator.userAgent || '';
  const isInAppWebView = /FBAN|FBAV|Instagram|LinkedInApp|WhatsApp/i.test(ua);
  return hasDownloadAttr && hasBlobUrl && !isInAppWebView;
}

export function downloadVCard(): void {
  if (!supportsBlobDownload()) {
    window.location.assign(STATIC_VCARD_PATH);
    return;
  }

  try {
    const content = buildVCardString();
    const blob = new Blob([content], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'Yogeshkumar_S.vcf';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    window.location.assign(STATIC_VCARD_PATH);
  }
}
