export function whatsappLink(url: string, message = "Hello Sabbir, I saw your portfolio.") {
  return `${url}?text=${encodeURIComponent(message)}`;
}
