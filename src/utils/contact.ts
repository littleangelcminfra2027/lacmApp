import { Linking, Platform } from 'react-native';

function open(url: string): void {
  Linking.openURL(url).catch(error => {
    // Happens on devices with no dialer (tablets) or simulators; nothing to show.
    console.warn(`Could not open ${url}`, error);
  });
}

/** Opens the phone dialer with the number filled in. */
export function callPhone(phone: string): void {
  open(`tel:${phone.replace(/\s/g, '')}`);
}

/** Opens a WhatsApp chat. wa.me works with or without the app installed. */
export function openWhatsApp(phone: string): void {
  open(`https://wa.me/${phone.replace(/\D/g, '')}`);
}

/** Opens the phone's maps app searching for an address. */
export function openMap(address: string): void {
  const query = encodeURIComponent(address);
  open(
    Platform.OS === 'ios' ? `https://maps.apple.com/?q=${query}` : `geo:0,0?q=${query}`,
  );
}
