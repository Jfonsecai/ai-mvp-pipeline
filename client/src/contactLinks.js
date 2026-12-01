export function whatsappHref(phone) {
  const digits = phone.replace(/\D/g, '');
  const internationalNumber = digits.startsWith('57') ? digits : digits.length === 10 ? `57${digits}` : digits;
  return `https://wa.me/${internationalNumber}`;
}
