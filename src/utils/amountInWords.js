const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve',
  'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function belowHundred(n) {
  return n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`;
}

function belowThousand(n) {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  return [h ? `${ONES[h]} Hundred` : '', rest ? belowHundred(rest) : ''].filter(Boolean).join(' ');
}

/** Indian numbering: crore, lakh, thousand. */
function integerWords(n) {
  if (n === 0) return 'Zero';
  const parts = [
    [Math.floor(n / 10000000), 'Crore'],
    [Math.floor((n % 10000000) / 100000), 'Lakh'],
    [Math.floor((n % 100000) / 1000), 'Thousand'],
  ];
  const words = parts.filter(([v]) => v).map(([v, unit]) => `${integerWords(v)} ${unit}`);
  const tail = n % 1000;
  if (tail) words.push(belowThousand(tail));
  return words.join(' ');
}

/** 152220.5 → "Rupees One Lakh Fifty Two Thousand Two Hundred Twenty and Fifty Paise Only" */
export function amountInWords(value, currency = 'INR') {
  const amount = Math.round((Number(value) || 0) * 100) / 100;
  const whole = Math.floor(amount);
  const fraction = Math.round((amount - whole) * 100);
  const [major, minor] = currency === 'INR' ? ['Rupees', 'Paise'] : [currency, 'Cents'];
  return `${major} ${integerWords(whole)}${fraction ? ` and ${belowHundred(fraction)} ${minor}` : ''} Only`;
}
