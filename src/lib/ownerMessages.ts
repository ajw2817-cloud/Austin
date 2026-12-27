import { packageName } from '@/data/catalog';
import { money } from './pricing';
import { bookingPrice, type BookingRequest } from './owner';
import { absoluteSchedule, validSchedule } from '@/lib/ownerTime';

const digits = (phone: string) => phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
const firstName = (b: BookingRequest) => b.customer_name.trim().split(/\s+/)[0] || 'there';
const pkg = (b: BookingRequest) => b.package_id ? packageName(b.package_id) : 'your detail';
const car = (b: BookingRequest) => `${b.vehicle_year} ${b.vehicle_make} ${b.vehicle_model}`.trim();

export const telLink = (b: BookingRequest) => `tel:+1${digits(b.phone)}`;
export const smsLink = (b: BookingRequest, body: string) => `sms:+1${digits(b.phone)}?&body=${encodeURIComponent(body)}`;

export function formatSchedule(iso: string): string {
  return absoluteSchedule(iso);
}

export const quoteMessage = (b: BookingRequest) =>
  `Hi ${firstName(b)}, this is TWOFOLD Precision Auto Detailing. Thank you for your request (${b.reference}). Your price for ${pkg(b)} on the ${car(b)} is ${money(bookingPrice(b))} before tax. Reply YES to approve and we will lock in your time.`;

export const confirmMessage = (b: BookingRequest) =>
  !validSchedule(b.scheduled_at) ? 'Appointment time needs owner review. No confirmation draft is available.' :
  `Hi ${firstName(b)}, you are confirmed with TWOFOLD for ${b.scheduled_at ? formatSchedule(b.scheduled_at) : 'your appointment'} at ${b.address_line}, ${b.city}. ${pkg(b)}, ${money(bookingPrice(b))} before tax. Please remove personal belongings and have your keys ready. Two sets of eyes, one standard.`;

export const reminderMessage = (b: BookingRequest) =>
  !validSchedule(b.scheduled_at) ? 'Appointment time needs owner review. No reminder draft is available.' :
  `Hi ${firstName(b)}, a friendly reminder from TWOFOLD: we will see you ${b.scheduled_at ? formatSchedule(b.scheduled_at) : 'soon'} for your ${car(b)}. Reply here if anything changes.`;

export const reviewMessage = (b: BookingRequest, url: string) =>
  `Hi ${firstName(b)}, thank you for trusting TWOFOLD with your ${car(b)}. How did your detail feel? Reply with any feedback or questions about caring for your vehicle. If you would like to share your experience publicly, an honest review is always appreciated: ${url} Both are completely optional. Thank you, Austin & Jayden.`;
