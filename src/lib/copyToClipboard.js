import toast from 'react-hot-toast';

export async function copyToClipboard(text) {
  try {
    // Undefined on insecure origins, which throws here and shows the fallback.
    await navigator.clipboard.writeText(text);
    toast.success('Link copied to clipboard');
  } catch {
    toast.error(`Could not copy the link: ${text}`);
  }
}
