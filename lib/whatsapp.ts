// Enlaces de WhatsApp (wa.me). No necesitan ninguna clave ni librería.

/** Abre WhatsApp para que la persona elija a quién mandarle el mensaje. */
export function shareLink(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

/** Abre un chat con alztest (por ejemplo, para pedir el informe). */
export function chatLink(phoneNumber: string, message: string): string {
  const digitsOnly = phoneNumber.replace(/\D/g, "");
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}`;
}
